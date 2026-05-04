import type { TelemetryFrame } from './types/telemetry.js';

const PACKET_SIZE = 264;
const RPM_FACTOR = 60 / (2 * Math.PI);

function readField(buffer: Buffer, fieldIndex: number): number {
  return buffer.readFloatLE(fieldIndex * 4);
}

export function parsePacket(buffer: Buffer): TelemetryFrame | null {
  if (buffer.length !== PACKET_SIZE) {
    return null;
  }

  const engineRate = readField(buffer, 37);

  return {
    // Timing
    totalTime: readField(buffer, 0),
    lapTime: readField(buffer, 1),
    distance: readField(buffer, 2),
    percentComplete: readField(buffer, 3),

    // Position
    x: readField(buffer, 4),
    y: readField(buffer, 5),
    z: readField(buffer, 6),

    // Speed
    speed: readField(buffer, 7),

    // World-space velocity
    velocityX: readField(buffer, 8),
    velocityY: readField(buffer, 9),
    velocityZ: readField(buffer, 10),

    // World-space orientation
    worldRightX: readField(buffer, 11),
    worldRightY: readField(buffer, 12),
    worldRightZ: readField(buffer, 13),
    worldForwardX: readField(buffer, 14),
    worldForwardY: readField(buffer, 15),
    worldForwardZ: readField(buffer, 16),

    // Suspension position
    suspensionPositionRearLeft: readField(buffer, 17),
    suspensionPositionRearRight: readField(buffer, 18),
    suspensionPositionFrontLeft: readField(buffer, 19),
    suspensionPositionFrontRight: readField(buffer, 20),

    // Suspension velocity
    suspensionVelocityRearLeft: readField(buffer, 21),
    suspensionVelocityRearRight: readField(buffer, 22),
    suspensionVelocityFrontLeft: readField(buffer, 23),
    suspensionVelocityFrontRight: readField(buffer, 24),

    // Wheel speed
    wheelSpeedRearLeft: readField(buffer, 25),
    wheelSpeedRearRight: readField(buffer, 26),
    wheelSpeedFrontLeft: readField(buffer, 27),
    wheelSpeedFrontRight: readField(buffer, 28),

    // Driver inputs
    throttle: readField(buffer, 29),
    steer: readField(buffer, 30),
    brake: readField(buffer, 31),
    clutch: readField(buffer, 32),
    gear: readField(buffer, 33),

    // G-forces
    gforceLateral: readField(buffer, 34),
    gforceLongitudinal: readField(buffer, 35),

    // Race / Rallycross (index 36)
    lap: readField(buffer, 36),

    // Engine
    engineRate,
    rpm: engineRate * RPM_FACTOR,

    // Race / Rallycross (index 39)
    carPosition: readField(buffer, 39),

    // Stage / Sector (indices 48–50)
    sector: readField(buffer, 48),
    sector1Time: readField(buffer, 49),
    sector2Time: readField(buffer, 50),

    // Brake temperatures (indices 51–54)
    brakeTemperatureRearLeft: readField(buffer, 51),
    brakeTemperatureRearRight: readField(buffer, 52),
    brakeTemperatureFrontLeft: readField(buffer, 53),
    brakeTemperatureFrontRight: readField(buffer, 54),

    // Race / Rallycross (indices 60, 62)
    totalLaps: readField(buffer, 60),
    lastLapTime: readField(buffer, 62),

    // Identification (indices 61, 63–65)
    trackId: readField(buffer, 61),
    vehicleId: readField(buffer, 63),
    carId: readField(buffer, 64),
    maxGearNumber: readField(buffer, 65),
  };
}
