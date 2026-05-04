export type TelemetryFrame = {
  // Timing
  totalTime: number;
  lapTime: number;
  distance: number;
  percentComplete: number;

  // Position
  x: number;
  y: number;
  z: number;

  // Speed
  speed: number;

  // World-space velocity
  velocityX: number;
  velocityY: number;
  velocityZ: number;

  // World-space orientation
  worldRightX: number;
  worldRightY: number;
  worldRightZ: number;
  worldForwardX: number;
  worldForwardY: number;
  worldForwardZ: number;

  // Suspension position (mm)
  suspensionPositionRearLeft: number;
  suspensionPositionRearRight: number;
  suspensionPositionFrontLeft: number;
  suspensionPositionFrontRight: number;

  // Suspension velocity (mm/s)
  suspensionVelocityRearLeft: number;
  suspensionVelocityRearRight: number;
  suspensionVelocityFrontLeft: number;
  suspensionVelocityFrontRight: number;

  // Wheel speed (m/s)
  wheelSpeedRearLeft: number;
  wheelSpeedRearRight: number;
  wheelSpeedFrontLeft: number;
  wheelSpeedFrontRight: number;

  // Driver inputs
  throttle: number;
  steer: number;
  brake: number;
  clutch: number;
  gear: number;

  // G-forces
  gforceLateral: number;
  gforceLongitudinal: number;

  // Engine
  engineRate: number;
  rpm: number;

  // Brake temperatures (°C)
  brakeTemperatureRearLeft: number;
  brakeTemperatureRearRight: number;
  brakeTemperatureFrontLeft: number;
  brakeTemperatureFrontRight: number;

  // Race / Rallycross
  lap: number;
  carPosition: number;
  totalLaps: number;
  lastLapTime: number;

  // Stage / Sector
  sector: number;
  sector1Time: number;
  sector2Time: number;

  // Identification
  trackId: number;
  vehicleId: number;
  carId: number;
  maxGearNumber: number;
};
