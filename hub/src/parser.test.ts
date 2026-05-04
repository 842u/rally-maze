import { describe, it, expect } from 'vitest';
import { parsePacket } from './parser.js';

const PACKET_SIZE = 264;

function makePacket(values: Record<number, number> = {}): Buffer {
  const packet = Buffer.alloc(PACKET_SIZE);
  for (const [fieldIndex, value] of Object.entries(values)) {
    packet.writeFloatLE(value, Number(fieldIndex) * 4);
  }
  return packet;
}

describe('parsePacket', () => {
  describe('length validation', () => {
    it('returns null for an empty buffer', () => {
      expect(parsePacket(Buffer.alloc(0))).toBeNull();
    });

    it('returns null for a buffer that is one byte short', () => {
      expect(parsePacket(Buffer.alloc(PACKET_SIZE - 1))).toBeNull();
    });

    it('returns null for a buffer that is one byte long', () => {
      expect(parsePacket(Buffer.alloc(PACKET_SIZE + 1))).toBeNull();
    });

    it('returns a frame for a buffer of exactly 264 bytes', () => {
      expect(parsePacket(Buffer.alloc(PACKET_SIZE))).not.toBeNull();
    });
  });

  describe('field mapping', () => {
    it('reads timing fields from the correct byte offsets', () => {
      const packet = makePacket({ 0: 12.5, 1: 8.25, 2: 340.0, 3: 0.75 });
      const frame = parsePacket(packet)!;
      expect(frame.totalTime).toBeCloseTo(12.5);
      expect(frame.lapTime).toBeCloseTo(8.25);
      expect(frame.distance).toBeCloseTo(340.0);
      expect(frame.percentComplete).toBeCloseTo(0.75);
    });

    it('reads position fields', () => {
      const packet = makePacket({ 4: 100.0, 5: 50.0, 6: -200.0 });
      const frame = parsePacket(packet)!;
      expect(frame.x).toBeCloseTo(100.0);
      expect(frame.y).toBeCloseTo(50.0);
      expect(frame.z).toBeCloseTo(-200.0);
    });

    it('reads speed', () => {
      const packet = makePacket({ 7: 27.78 });
      const frame = parsePacket(packet)!;
      expect(frame.speed).toBeCloseTo(27.78);
    });

    it('reads driver inputs', () => {
      const packet = makePacket({ 29: 1.0, 30: -0.5, 31: 0.0, 32: 0.0, 33: 3.0 });
      const frame = parsePacket(packet)!;
      expect(frame.throttle).toBeCloseTo(1.0);
      expect(frame.steer).toBeCloseTo(-0.5);
      expect(frame.brake).toBeCloseTo(0.0);
      expect(frame.clutch).toBeCloseTo(0.0);
      expect(frame.gear).toBeCloseTo(3.0);
    });

    it('reads g-forces', () => {
      const packet = makePacket({ 34: 1.2, 35: -0.8 });
      const frame = parsePacket(packet)!;
      expect(frame.gforceLateral).toBeCloseTo(1.2);
      expect(frame.gforceLongitudinal).toBeCloseTo(-0.8);
    });

    it('reads brake temperatures', () => {
      const packet = makePacket({ 51: 210.0, 52: 215.0, 53: 195.0, 54: 198.0 });
      const frame = parsePacket(packet)!;
      expect(frame.brakeTemperatureRearLeft).toBeCloseTo(210.0);
      expect(frame.brakeTemperatureRearRight).toBeCloseTo(215.0);
      expect(frame.brakeTemperatureFrontLeft).toBeCloseTo(195.0);
      expect(frame.brakeTemperatureFrontRight).toBeCloseTo(198.0);
    });

    it('reads identification fields', () => {
      const packet = makePacket({ 61: 7.0, 63: 12.0, 64: 3.0, 65: 6.0 });
      const frame = parsePacket(packet)!;
      expect(frame.trackId).toBeCloseTo(7.0);
      expect(frame.vehicleId).toBeCloseTo(12.0);
      expect(frame.carId).toBeCloseTo(3.0);
      expect(frame.maxGearNumber).toBeCloseTo(6.0);
    });
  });

  describe('rpm derivation', () => {
    it('derives rpm from engineRate as engineRate × 60 / (2π)', () => {
      const engineRate = 628.318; // ~6000 RPM
      const packet = makePacket({ 37: engineRate });
      const frame = parsePacket(packet)!;
      expect(frame.engineRate).toBeCloseTo(engineRate, 2);
      expect(frame.rpm).toBeCloseTo(engineRate * (60 / (2 * Math.PI)), 0);
    });

    it('produces zero rpm when engineRate is zero', () => {
      const frame = parsePacket(Buffer.alloc(PACKET_SIZE))!;
      expect(frame.rpm).toBe(0);
    });
  });

  describe('ignored fields', () => {
    it('does not expose sli_pro_support (index 38)', () => {
      const frame = parsePacket(Buffer.alloc(PACKET_SIZE))!;
      expect(frame).not.toHaveProperty('sli_pro_support');
      expect(frame).not.toHaveProperty('sliProSupport');
    });

    it('uses lastLapTimeRX (index 62) not last_lap_time (index 56) for lastLapTime', () => {
      // Write 99.9 at index 56 (the always-zero last_lap_time) and 42.5 at index 62 (LastLapTimeRX)
      const packet = makePacket({ 56: 99.9, 62: 42.5 });
      const frame = parsePacket(packet)!;
      expect(frame.lastLapTime).toBeCloseTo(42.5);
    });

    it('uses lap_rx (index 36) not currentLap_rx (index 59) for lap', () => {
      const packet = makePacket({ 36: 2.0, 59: 99.0 });
      const frame = parsePacket(packet)!;
      expect(frame.lap).toBeCloseTo(2.0);
    });
  });
});
