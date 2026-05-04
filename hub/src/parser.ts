import type { TelemetryFrame } from './types/telemetry.js';

const PACKET_SIZE = 264;
const RPM_FACTOR = 60 / (2 * Math.PI);

function f(buf: Buffer, index: number): number {
  return buf.readFloatLE(index * 4);
}

export function parsePacket(buf: Buffer): TelemetryFrame | null {
  if (buf.length !== PACKET_SIZE) {
    return null;
  }

  const engineRate = f(buf, 37);

  return {
    // Timing
    totalTime: f(buf, 0),
    lapTime: f(buf, 1),
    distance: f(buf, 2),
    percentComplete: f(buf, 3),

    // Position
    x: f(buf, 4),
    y: f(buf, 5),
    z: f(buf, 6),

    // Speed
    speed: f(buf, 7),

    // World-space velocity
    velocityX: f(buf, 8),
    velocityY: f(buf, 9),
    velocityZ: f(buf, 10),

    // World-space orientation
    worldRightX: f(buf, 11),
    worldRightY: f(buf, 12),
    worldRightZ: f(buf, 13),
    worldForwardX: f(buf, 14),
    worldForwardY: f(buf, 15),
    worldForwardZ: f(buf, 16),

    // Suspension position
    suspensionPositionRearLeft: f(buf, 17),
    suspensionPositionRearRight: f(buf, 18),
    suspensionPositionFrontLeft: f(buf, 19),
    suspensionPositionFrontRight: f(buf, 20),

    // Suspension velocity
    suspensionVelocityRearLeft: f(buf, 21),
    suspensionVelocityRearRight: f(buf, 22),
    suspensionVelocityFrontLeft: f(buf, 23),
    suspensionVelocityFrontRight: f(buf, 24),

    // Wheel speed
    wheelSpeedRearLeft: f(buf, 25),
    wheelSpeedRearRight: f(buf, 26),
    wheelSpeedFrontLeft: f(buf, 27),
    wheelSpeedFrontRight: f(buf, 28),

    // Driver inputs
    throttle: f(buf, 29),
    steer: f(buf, 30),
    brake: f(buf, 31),
    clutch: f(buf, 32),
    gear: f(buf, 33),

    // G-forces
    gforceLateral: f(buf, 34),
    gforceLongitudinal: f(buf, 35),

    // Race / Rallycross (index 36)
    lap: f(buf, 36),

    // Engine
    engineRate,
    rpm: engineRate * RPM_FACTOR,

    // Race / Rallycross (index 39)
    carPosition: f(buf, 39),

    // Stage / Sector (indices 48–50)
    sector: f(buf, 48),
    sector1Time: f(buf, 49),
    sector2Time: f(buf, 50),

    // Brake temperatures (indices 51–54)
    brakeTemperatureRearLeft: f(buf, 51),
    brakeTemperatureRearRight: f(buf, 52),
    brakeTemperatureFrontLeft: f(buf, 53),
    brakeTemperatureFrontRight: f(buf, 54),

    // Race / Rallycross (indices 60, 62)
    totalLaps: f(buf, 60),
    lastLapTime: f(buf, 62),

    // Identification (indices 61, 63–65)
    trackId: f(buf, 61),
    vehicleId: f(buf, 63),
    carId: f(buf, 64),
    maxGearNumber: f(buf, 65),
  };
}
