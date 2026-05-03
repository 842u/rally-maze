# TelemetryFrame

The typed TypeScript object the Hub produces from each UDP packet. All sinks receive this object; none re-parse raw bytes.

## TypeScript Interface

```typescript
interface TelemetryFrame {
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

  // Suspension position
  suspensionPositionRearLeft: number;
  suspensionPositionRearRight: number;
  suspensionPositionFrontLeft: number;
  suspensionPositionFrontRight: number;

  // Suspension velocity
  suspensionVelocityRearLeft: number;
  suspensionVelocityRearRight: number;
  suspensionVelocityFrontLeft: number;
  suspensionVelocityFrontRight: number;

  // Wheel speed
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

  // Brake temperatures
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
}
```

---

## Field Reference

### Timing

| Field           | Type     | Unit    | Description                                                                               |
| --------------- | -------- | ------- | ----------------------------------------------------------------------------------------- |
| totalTime       | `number` | seconds | Time since start of session including countdown                                           |
| lapTime         | `number` | seconds | Time since "Go" in rally; time within current lap in RX (resets each lap)                 |
| distance        | `number` | meters  | Distance since race start in rally (accumulates); distance since lap start in RX (resets) |
| percentComplete | `number` | 0–1     | Fraction of stage completed in rally; fraction of current lap in RX (resets)              |

### Position

World-space coordinates of the car, unaffected by car orientation.

| Field | Type     | Unit   | Description |
| ----- | -------- | ------ | ----------- |
| x     | `number` | meters | Horizontal  |
| y     | `number` | meters | Vertical    |
| z     | `number` | meters | Depth       |

### Speed

| Field | Type     | Unit | Description                                                                         |
| ----- | -------- | ---- | ----------------------------------------------------------------------------------- |
| speed | `number` | m/s  | Scalar magnitude of velocity (always ≥ 0). Multiply by 3.6 for km/h, 2.2369 for mph |

### World-Space Velocity

Linear velocity components in world space.

| Field     | Type     | Unit | Description                        |
| --------- | -------- | ---- | ---------------------------------- |
| velocityX | `number` | m/s  | Horizontal — left (−) / right (+)  |
| velocityY | `number` | m/s  | Vertical — down (−) / up (+)       |
| velocityZ | `number` | m/s  | Depth — backward (−) / forward (+) |

### World-Space Orientation

Unit vectors (−1 to 1) describing the car's orientation in world space.

| Field         | Type     | Description                                                             |
| ------------- | -------- | ----------------------------------------------------------------------- |
| worldRightX   | `number` | X component of the car's right-facing direction                         |
| worldRightY   | `number` | Y component — positive = rolling left (right side tilts up)             |
| worldRightZ   | `number` | Z component of the car's right-facing direction                         |
| worldForwardX | `number` | X component — positive = nose angled right/east                         |
| worldForwardY | `number` | Y component — positive = nose tilted up (uphill); negative = downhill   |
| worldForwardZ | `number` | Z component — positive = facing forward; dominant when driving straight |

### Suspension Position

Vertical displacement relative to car body at rest. Negative = compressed; positive = extended.

| Field                        | Type     | Unit | Wheel       |
| ---------------------------- | -------- | ---- | ----------- |
| suspensionPositionRearLeft   | `number` | mm   | Rear left   |
| suspensionPositionRearRight  | `number` | mm   | Rear right  |
| suspensionPositionFrontLeft  | `number` | mm   | Front left  |
| suspensionPositionFrontRight | `number` | mm   | Front right |

### Suspension Velocity

Rate of change of suspension displacement. Negative = compressing; positive = rebounding.

| Field                        | Type     | Unit | Wheel       |
| ---------------------------- | -------- | ---- | ----------- |
| suspensionVelocityRearLeft   | `number` | mm/s | Rear left   |
| suspensionVelocityRearRight  | `number` | mm/s | Rear right  |
| suspensionVelocityFrontLeft  | `number` | mm/s | Front left  |
| suspensionVelocityFrontRight | `number` | mm/s | Front right |

### Wheel Speed

Rotational contact patch speed of each wheel (not vehicle speed).

| Field                | Type     | Unit | Wheel       |
| -------------------- | -------- | ---- | ----------- |
| wheelSpeedRearLeft   | `number` | m/s  | Rear left   |
| wheelSpeedRearRight  | `number` | m/s  | Rear right  |
| wheelSpeedFrontLeft  | `number` | m/s  | Front left  |
| wheelSpeedFrontRight | `number` | m/s  | Front right |

Compare driven vs non-driven wheels to detect wheelspin or wheel lock.

### Driver Inputs

Values reflect inputs after any in-game assists are applied.

| Field    | Type     | Range                                                  | Description    |
| -------- | -------- | ------------------------------------------------------ | -------------- |
| throttle | `number` | 0–1                                                    | Throttle pedal |
| steer    | `number` | −1 (full left) to 1 (full right)                       | Steering       |
| brake    | `number` | 0–1                                                    | Brake pedal    |
| clutch   | `number` | 0–1                                                    | Clutch pedal   |
| gear     | `number` | 0 = neutral · 1–maxGearNumber = forward · 10 = reverse | Current gear   |

### G-Forces

| Field              | Type     | Unit | Description                                                         |
| ------------------ | -------- | ---- | ------------------------------------------------------------------- |
| gforceLateral      | `number` | g    | Sideways load — high values indicate cornering or sliding           |
| gforceLongitudinal | `number` | g    | Forward/backward load — positive = acceleration; negative = braking |

### Engine

| Field      | Type     | Unit  | Description                                                   |
| ---------- | -------- | ----- | ------------------------------------------------------------- |
| engineRate | `number` | rad/s | Raw engine rotation rate from the UDP packet                  |
| rpm        | `number` | RPM   | Derived: `engineRate × 9.549` (i.e. `engineRate × 60 / (2π)`) |

`rpm` is derived once by the Hub so sinks do not repeat the conversion.

### Brake Temperatures

| Field                      | Type     | Unit | Wheel       |
| -------------------------- | -------- | ---- | ----------- |
| brakeTemperatureRearLeft   | `number` | °C   | Rear left   |
| brakeTemperatureRearRight  | `number` | °C   | Rear right  |
| brakeTemperatureFrontLeft  | `number` | °C   | Front left  |
| brakeTemperatureFrontRight | `number` | °C   | Front right |

### Race / Rallycross

These fields are meaningful in rallycross mode. In rally stage mode they return fixed values as noted.

| Field       | Type     | Rally value | RX description                             |
| ----------- | -------- | ----------- | ------------------------------------------ |
| lap         | `number` | always 0    | Current lap, 0-based (0 = lap 1)           |
| carPosition | `number` | 1 normally  | Race position                              |
| totalLaps   | `number` | always 1    | Total laps to complete                     |
| lastLapTime | `number` | always 0    | Time of last completed lap; 0 on first lap |

### Stage / Sector

| Field       | Type     | Unit    | Rally description                                | RX description                           |
| ----------- | -------- | ------- | ------------------------------------------------ | ---------------------------------------- |
| sector      | `number` | integer | Current stage index (0 = stage 1, 1 = stage 2 …) | Current sector index (0 = sector 1 …)    |
| sector1Time | `number` | seconds | 0 until stage 1 complete, then stage 1 time      | 0 until sector 1 complete, then its time |
| sector2Time | `number` | seconds | 0 until stage 2 complete, then stage 2 time      | 0 until sector 2 complete, then its time |

To capture all split times: store `lapTime` at each `sector` transition.

### Identification

| Field         | Type     | Description                                                                                                                       |
| ------------- | -------- | --------------------------------------------------------------------------------------------------------------------------------- |
| trackId       | `number` | Unique track identifier. See TrackID note in [dr2-telemetry-reference.md](dr2-telemetry-reference.md) for the one known collision |
| vehicleId     | `number` | Vehicle identifier (not unique across all cars — ~24 of 82 share values)                                                          |
| carId         | `number` | Car identifier, used alongside vehicleId                                                                                          |
| maxGearNumber | `number` | Number of forward gears in the current car                                                                                        |

---

## Excluded UDP Fields

The following fields from the DR2 UDP packet are always zero in DR2 and are **not** included in `TelemetryFrame`: `Sli_pro_support`, `Kers_level`, `Kers_max_level`, `Drs`, `Traction_control`, `Anti_lock_brakes`, `Fuel_in_tank`, `Fuel_capacity`, `In_pits`, `Track_size`, `Last_lap_time`, `Max_rpm`, `Idle_rpm`. The `CurrentLap_RX` field is also excluded — it duplicates `Lap_RX`, exposed here as `lap`.

---

## Related

- [dr2-packet-structure.md](dr2-packet-structure.md) — raw UDP byte layout and field index
- [dr2-telemetry-reference.md](dr2-telemetry-reference.md) — full field definitions and game-mode behaviour
- [System Overview](system-overview.md) — how TelemetryFrame flows through Hub and Sinks
