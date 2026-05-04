import type { TelemetryFrame } from '../types/telemetry.js';

const FRAME_FIELDS: (keyof TelemetryFrame)[] = [
  'totalTime', 'lapTime', 'distance', 'percentComplete',
  'x', 'y', 'z', 'speed',
  'velocityX', 'velocityY', 'velocityZ',
  'worldRightX', 'worldRightY', 'worldRightZ',
  'worldForwardX', 'worldForwardY', 'worldForwardZ',
  'suspensionPositionRearLeft', 'suspensionPositionRearRight',
  'suspensionPositionFrontLeft', 'suspensionPositionFrontRight',
  'suspensionVelocityRearLeft', 'suspensionVelocityRearRight',
  'suspensionVelocityFrontLeft', 'suspensionVelocityFrontRight',
  'wheelSpeedRearLeft', 'wheelSpeedRearRight',
  'wheelSpeedFrontLeft', 'wheelSpeedFrontRight',
  'throttle', 'steer', 'brake', 'clutch', 'gear',
  'gforceLateral', 'gforceLongitudinal',
  'engineRate', 'rpm',
  'brakeTemperatureRearLeft', 'brakeTemperatureRearRight',
  'brakeTemperatureFrontLeft', 'brakeTemperatureFrontRight',
  'lap', 'carPosition', 'totalLaps', 'lastLapTime',
  'sector', 'sector1Time', 'sector2Time',
  'trackId', 'vehicleId', 'carId', 'maxGearNumber',
];

export function encodeFrame(frame: TelemetryFrame): Buffer {
  const buffer = Buffer.allocUnsafe(FRAME_FIELDS.length * 4);
  FRAME_FIELDS.forEach((field, index) => {
    buffer.writeFloatLE(frame[field], index * 4);
  });
  return buffer;
}
