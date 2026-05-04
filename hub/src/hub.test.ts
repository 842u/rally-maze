import { EventEmitter } from 'node:events';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { Hub } from './hub.js';
import type { Logger } from './logger.js';
import type { Sink } from './sinks/sink.js';
import type { TelemetryFrame } from './types/telemetry.js';

// --- dgram mock ---

const mockSocket = new EventEmitter() as EventEmitter & {
  bind: ReturnType<typeof vi.fn>;
  close: ReturnType<typeof vi.fn>;
};
mockSocket.bind = vi.fn((_port: number, callback: () => void) => callback());
mockSocket.close = vi.fn((callback: () => void) => callback());

vi.mock('node:dgram', () => ({
  default: { createSocket: vi.fn(() => mockSocket) },
}));

// --- helpers ---

function makeFakeSink(): Sink {
  return {
    connect: vi.fn().mockResolvedValue(undefined),
    send: vi.fn(),
    disconnect: vi.fn().mockResolvedValue(undefined),
  };
}

function makeFakeLogger(): Logger {
  return {
    info: vi.fn(),
    warn: vi.fn(),
    error: vi.fn(),
  };
}

const PACKET_SIZE = 264;

function makeValidPacket(speed = 0): Buffer {
  const packet = Buffer.alloc(PACKET_SIZE);
  packet.writeFloatLE(speed, 7 * 4);
  return packet;
}

function emitPacket(packet: Buffer): void {
  mockSocket.emit('message', packet);
}

// --- tests ---

describe('Hub', () => {
  let logger: Logger;
  let activeHub: Hub | null = null;

  beforeEach(() => {
    vi.useFakeTimers();
    vi.spyOn(process, 'exit').mockImplementation(() => undefined as never);
    logger = makeFakeLogger();
    mockSocket.bind.mockClear();
    mockSocket.close.mockClear();
    mockSocket.removeAllListeners();
    activeHub = null;
  });

  afterEach(async () => {
    if (activeHub !== null) {
      await activeHub.stop();
      activeHub = null;
    }
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  async function startHub(hub: Hub): Promise<Hub> {
    activeHub = hub;
    await hub.start();
    return hub;
  }

  describe('startup', () => {
    it('connects all sinks on start', async () => {
      const sink = makeFakeSink();
      const hub = new Hub(20777, [{ sink, hz: 30 }], logger);
      await startHub(hub);
      expect(sink.connect).toHaveBeenCalledOnce();
    });

    it('logs the listening message after binding', async () => {
      const hub = new Hub(20777, [], logger);
      await startHub(hub);
      expect(logger.info).toHaveBeenCalledWith('[hub] Listening for DR2 telemetry on UDP :20777');
    });
  });

  describe('packet handling', () => {
    it('updates latestFrame when a valid packet arrives', async () => {
      const sink = makeFakeSink();
      const hub = new Hub(20777, [{ sink, hz: 30 }], logger);
      await startHub(hub);

      emitPacket(makeValidPacket(27.5));

      vi.advanceTimersByTime(1000 / 30 + 1);
      expect(sink.send).toHaveBeenCalledWith(
        expect.objectContaining({ speed: expect.closeTo(27.5, 1) }),
      );
    });

    it('discards malformed packets', async () => {
      const sink = makeFakeSink();
      const hub = new Hub(20777, [{ sink, hz: 30 }], logger);
      await startHub(hub);

      emitPacket(Buffer.alloc(100));

      vi.advanceTimersByTime(1000 / 30 + 1);
      expect(sink.send).not.toHaveBeenCalled();
    });
  });

  describe('throttle fan-out', () => {
    it('calls sink.send on each interval tick with the latest frame', async () => {
      const sink = makeFakeSink();
      const hub = new Hub(20777, [{ sink, hz: 10 }], logger);
      await startHub(hub);

      emitPacket(makeValidPacket());
      vi.advanceTimersByTime(350);

      expect(sink.send).toHaveBeenCalledTimes(3);
    });

    it('does not call sink.send before a frame has been received', async () => {
      const sink = makeFakeSink();
      const hub = new Hub(20777, [{ sink, hz: 30 }], logger);
      await startHub(hub);

      vi.advanceTimersByTime(500);
      expect(sink.send).not.toHaveBeenCalled();
    });

    it('always sends the latest frame, not a stale one', async () => {
      const sink = makeFakeSink();
      const hub = new Hub(20777, [{ sink, hz: 10 }], logger);
      await startHub(hub);

      emitPacket(makeValidPacket(10));
      emitPacket(makeValidPacket(20));
      emitPacket(makeValidPacket(30));

      vi.advanceTimersByTime(101);

      const lastCall = vi.mocked(sink.send).mock.calls.at(-1)![0] as TelemetryFrame;
      expect(lastCall.speed).toBeCloseTo(30, 1);
    });
  });

  describe('idle detection', () => {
    it('logs an idle warning after 10 seconds without a packet', async () => {
      const hub = new Hub(20777, [], logger);
      await startHub(hub);

      vi.advanceTimersByTime(10_000);
      expect(logger.warn).toHaveBeenCalledWith(
        expect.stringContaining('No telemetry received for 10s'),
      );
    });

    it('does not log idle warning before 10 seconds', async () => {
      const hub = new Hub(20777, [], logger);
      await startHub(hub);

      vi.advanceTimersByTime(9_999);
      expect(logger.warn).not.toHaveBeenCalled();
    });

    it('resets the idle timer when a packet arrives', async () => {
      const hub = new Hub(20777, [], logger);
      await startHub(hub);

      vi.advanceTimersByTime(9_000);
      emitPacket(makeValidPacket());
      vi.advanceTimersByTime(9_000);

      expect(logger.warn).not.toHaveBeenCalled();
    });

    it('logs telemetry resumed when packets arrive after idle', async () => {
      const hub = new Hub(20777, [], logger);
      await startHub(hub);

      vi.advanceTimersByTime(10_000);
      emitPacket(makeValidPacket());

      expect(logger.info).toHaveBeenCalledWith('[hub] Telemetry resumed');
    });
  });

  describe('shutdown', () => {
    it('stops all intervals on stop', async () => {
      const sink = makeFakeSink();
      const hub = new Hub(20777, [{ sink, hz: 30 }], logger);
      await startHub(hub);

      emitPacket(makeValidPacket());
      activeHub = null;
      await hub.stop();

      const callCountAtStop = vi.mocked(sink.send).mock.calls.length;
      vi.advanceTimersByTime(1000);
      expect(vi.mocked(sink.send).mock.calls.length).toBe(callCountAtStop);
    });

    it('calls disconnect on all sinks', async () => {
      const sinkA = makeFakeSink();
      const sinkB = makeFakeSink();
      const hub = new Hub(20777, [{ sink: sinkA, hz: 30 }, { sink: sinkB, hz: 30 }], logger);
      await startHub(hub);
      activeHub = null;
      await hub.stop();

      expect(sinkA.disconnect).toHaveBeenCalledOnce();
      expect(sinkB.disconnect).toHaveBeenCalledOnce();
    });

    it('exits the process after stopping', async () => {
      const hub = new Hub(20777, [], logger);
      await startHub(hub);
      activeHub = null;
      await hub.stop();

      expect(process.exit).toHaveBeenCalledWith(0);
    });
  });
});
