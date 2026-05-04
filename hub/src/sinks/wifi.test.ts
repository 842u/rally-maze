import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

// --- net.Socket mock ---

const { MockSocket, mockWrite, mockDestroy, getMockSocket } = vi.hoisted(() => {
  const { EventEmitter } = require('node:events') as typeof import('node:events'); // eslint-disable-line @typescript-eslint/no-require-imports
  const mockWrite = vi.fn();
  const mockDestroy = vi.fn();
  let mockSocket: InstanceType<typeof EventEmitter> & {
    write: typeof mockWrite;
    destroy: typeof mockDestroy;
  };

  class MockSocket extends EventEmitter {
    write = mockWrite;
    destroy = mockDestroy;
    constructor() {
      super();
      mockSocket = this as typeof mockSocket;
    }
  }

  return { MockSocket, mockWrite, mockDestroy, getMockSocket: () => mockSocket };
});

vi.mock('node:net', () => ({
  default: {
    createConnection: vi.fn((_options: unknown, connectCallback: () => void) => {
      const socket = new MockSocket();
      Promise.resolve().then(connectCallback);
      return socket;
    }),
  },
}));

import { WiFiSink } from './wifi.js';
import type { Logger } from '../logger.js';
import type { TelemetryFrame } from '../types/telemetry.js';

// --- helpers ---

function makeFakeLogger(): Logger {
  return { info: vi.fn(), warn: vi.fn(), error: vi.fn() };
}

function makeFrame(overrides: Partial<TelemetryFrame> = {}): TelemetryFrame {
  const zero: TelemetryFrame = {
    totalTime: 0, lapTime: 0, distance: 0, percentComplete: 0,
    x: 0, y: 0, z: 0, speed: 0,
    velocityX: 0, velocityY: 0, velocityZ: 0,
    worldRightX: 0, worldRightY: 0, worldRightZ: 0,
    worldForwardX: 0, worldForwardY: 0, worldForwardZ: 0,
    suspensionPositionRearLeft: 0, suspensionPositionRearRight: 0,
    suspensionPositionFrontLeft: 0, suspensionPositionFrontRight: 0,
    suspensionVelocityRearLeft: 0, suspensionVelocityRearRight: 0,
    suspensionVelocityFrontLeft: 0, suspensionVelocityFrontRight: 0,
    wheelSpeedRearLeft: 0, wheelSpeedRearRight: 0,
    wheelSpeedFrontLeft: 0, wheelSpeedFrontRight: 0,
    throttle: 0, steer: 0, brake: 0, clutch: 0, gear: 0,
    gforceLateral: 0, gforceLongitudinal: 0,
    engineRate: 0, rpm: 0,
    brakeTemperatureRearLeft: 0, brakeTemperatureRearRight: 0,
    brakeTemperatureFrontLeft: 0, brakeTemperatureFrontRight: 0,
    lap: 0, carPosition: 0, totalLaps: 0, lastLapTime: 0,
    sector: 0, sector1Time: 0, sector2Time: 0,
    trackId: 0, vehicleId: 0, carId: 0, maxGearNumber: 0,
  };
  return { ...zero, ...overrides };
}

// --- tests ---

describe('WiFiSink', () => {
  let logger: Logger;

  beforeEach(() => {
    vi.useFakeTimers();
    logger = makeFakeLogger();
    mockWrite.mockClear();
    mockDestroy.mockClear();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('destroys the socket on disconnect()', async () => {
    const sink = new WiFiSink('192.168.1.50', 6789, logger);
    await sink.connect();
    await sink.disconnect();
    expect(mockDestroy).toHaveBeenCalledOnce();
  });

  it('does not retry after disconnect() cancels a pending retry', async () => {
    const { default: net } = await import('node:net');
    const sink = new WiFiSink('192.168.1.50', 6789, logger);
    await sink.connect();
    getMockSocket().emit('error', new Error('dropped'));
    await sink.disconnect();
    const callsBefore = vi.mocked(net.createConnection).mock.calls.length;
    vi.advanceTimersByTime(5000);
    expect(vi.mocked(net.createConnection).mock.calls.length).toBe(callsBefore);
  });

  it('retries connect() 5 seconds after a socket error', async () => {
    const { default: net } = await import('node:net');
    const sink = new WiFiSink('192.168.1.50', 6789, logger);
    await sink.connect();
    const callsBefore = vi.mocked(net.createConnection).mock.calls.length;
    getMockSocket().emit('error', new Error('dropped'));
    vi.advanceTimersByTime(5000);
    expect(vi.mocked(net.createConnection).mock.calls.length).toBeGreaterThan(callsBefore);
  });

  it('logs an error message when the socket emits an error', async () => {
    const sink = new WiFiSink('192.168.1.50', 6789, logger);
    await sink.connect();
    getMockSocket().emit('error', new Error('ECONNREFUSED'));
    expect(logger.error).toHaveBeenCalledWith(expect.stringContaining('ECONNREFUSED'));
  });

  it('is a no-op after a socket error', async () => {
    const sink = new WiFiSink('192.168.1.50', 6789, logger);
    await sink.connect();
    getMockSocket().emit('error', new Error('connection reset'));
    mockWrite.mockClear();
    sink.send(makeFrame());
    expect(mockWrite).not.toHaveBeenCalled();
  });

  it('is a no-op when send() is called before connect()', () => {
    const sink = new WiFiSink('192.168.1.50', 6789, logger);
    sink.send(makeFrame());
    expect(mockWrite).not.toHaveBeenCalled();
  });

  it('encodes speed (field index 7) at byte offset 28 as float32 LE', async () => {
    const sink = new WiFiSink('192.168.1.50', 6789, logger);
    await sink.connect();
    sink.send(makeFrame({ speed: 55.5 }));
    const written = mockWrite.mock.calls[0][0] as Buffer;
    expect(written.readFloatLE(7 * 4)).toBeCloseTo(55.5);
  });

  it('writes a Buffer to the socket after connect()', async () => {
    const sink = new WiFiSink('192.168.1.50', 6789, logger);
    await sink.connect();
    sink.send(makeFrame());
    expect(mockWrite).toHaveBeenCalledOnce();
    expect(mockWrite.mock.calls[0][0]).toBeInstanceOf(Buffer);
  });
});
