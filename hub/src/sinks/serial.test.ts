import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

// --- SerialPort mock ---

const { MockSerialPort, mockWrite, mockOpen, mockClose, getMockPort } = vi.hoisted(() => {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { EventEmitter } = require('node:events') as typeof import('node:events');
  const mockWrite = vi.fn();
  const mockOpen = vi.fn((_callback: (err: Error | null) => void) => _callback(null));
  const mockClose = vi.fn((_callback: (err: Error | null) => void) => _callback(null));
  let mockPort: InstanceType<typeof EventEmitter> & {
    write: typeof mockWrite;
    open: typeof mockOpen;
    close: typeof mockClose;
  };

  class MockSerialPort extends EventEmitter {
    write = mockWrite;
    open = mockOpen;
    close = mockClose;
    constructor() {
      super();
      mockPort = this as typeof mockPort;
    }
  }

  return { MockSerialPort, mockWrite, mockOpen, mockClose, getMockPort: () => mockPort };
});

vi.mock('serialport', () => ({ SerialPort: MockSerialPort }));

import { SerialSink } from './serial.js';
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

describe('SerialSink', () => {
  let logger: Logger;

  beforeEach(() => {
    vi.useFakeTimers();
    logger = makeFakeLogger();
    mockWrite.mockClear();
    mockOpen.mockClear();
    mockClose.mockClear();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('writes a Buffer to the port after connect()', async () => {
    const sink = new SerialSink('/dev/ttyUSB0', logger);
    await sink.connect();
    sink.send(makeFrame());
    expect(mockWrite).toHaveBeenCalledOnce();
    expect(mockWrite.mock.calls[0][0]).toBeInstanceOf(Buffer);
  });

  it('encodes speed (field index 7) at byte offset 28 as float32 LE', async () => {
    const sink = new SerialSink('/dev/ttyUSB0', logger);
    await sink.connect();
    sink.send(makeFrame({ speed: 27.5 }));
    const written = mockWrite.mock.calls[0][0] as Buffer;
    expect(written.readFloatLE(7 * 4)).toBeCloseTo(27.5);
  });

  it('closes the port on disconnect()', async () => {
    const sink = new SerialSink('/dev/ttyUSB0', logger);
    await sink.connect();
    await sink.disconnect();
    expect(mockClose).toHaveBeenCalledOnce();
  });

  it('does not retry after disconnect() cancels a pending retry', async () => {
    const sink = new SerialSink('/dev/ttyUSB0', logger);
    await sink.connect();
    getMockPort().emit('error', new Error('dropped'));
    await sink.disconnect();
    const openCallsBeforeTimer = mockOpen.mock.calls.length;
    vi.advanceTimersByTime(5000);
    expect(mockOpen.mock.calls.length).toBe(openCallsBeforeTimer);
  });

  it('retries connect() 5 seconds after a port error', async () => {
    const sink = new SerialSink('/dev/ttyUSB0', logger);
    await sink.connect();
    const openCallsBefore = mockOpen.mock.calls.length;
    getMockPort().emit('error', new Error('disconnected'));
    vi.advanceTimersByTime(5000);
    expect(mockOpen.mock.calls.length).toBeGreaterThan(openCallsBefore);
  });

  it('logs an error message when the port emits an error', async () => {
    const sink = new SerialSink('/dev/ttyUSB0', logger);
    await sink.connect();
    getMockPort().emit('error', new Error('device not found'));
    expect(logger.error).toHaveBeenCalledWith(expect.stringContaining('device not found'));
  });

  it('is a no-op after a port error', async () => {
    const sink = new SerialSink('/dev/ttyUSB0', logger);
    await sink.connect();
    getMockPort().emit('error', new Error('port disconnected'));
    mockWrite.mockClear();
    sink.send(makeFrame());
    expect(mockWrite).not.toHaveBeenCalled();
  });

  it('is a no-op when send() is called before connect()', () => {
    const sink = new SerialSink('/dev/ttyUSB0', logger);
    sink.send(makeFrame());
    expect(mockWrite).not.toHaveBeenCalled();
  });

  it('encodes throttle (field index 29) at byte offset 116 as float32 LE', async () => {
    const sink = new SerialSink('/dev/ttyUSB0', logger);
    await sink.connect();
    sink.send(makeFrame({ throttle: 0.75 }));
    const written = mockWrite.mock.calls[0][0] as Buffer;
    expect(written.readFloatLE(29 * 4)).toBeCloseTo(0.75);
  });
});
