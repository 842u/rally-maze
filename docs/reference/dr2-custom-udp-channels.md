# Dirt Rally 2.0 — Custom UDP Channels

All telemetry channels available for use in a custom UDP packet definition. Channels marked **not in standard packet** are only accessible via custom UDP — they are not present in the fixed 66-field `extradata=3` format.

For custom UDP setup see [dr2-udp-setup.md](../guides/dr2-udp-setup.md).

Channels marked ~~unsupported~~ return zero in DR2 (inherited from the DiRT 4 spec).

---

## Timing

| Channel          | Unit    | Notes                                          |
| ---------------- | ------- | ---------------------------------------------- |
| `total_time`     | seconds |                                                |
| `lap_time`       | seconds |                                                |
| `lap_distance`   | meters  | Distance within current lap / stage            |
| `total_distance` | meters  | Cumulative distance since session start        |
| `last_lap_time`  | seconds | Always 0 in DR2 for rally; use `LastLapTimeRX` |

---

## Position

| Channel      | Unit   |
| ------------ | ------ |
| `position_x` | meters |
| `position_y` | meters |
| `position_z` | meters |

---

## Motion

| Channel | Unit | Notes                 |
| ------- | ---- | --------------------- |
| `speed` | m/s  | Scalar magnitude, ≥ 0 |

---

## World-Space Velocity

| Channel      | Unit |
| ------------ | ---- |
| `velocity_x` | m/s  |
| `velocity_y` | m/s  |
| `velocity_z` | m/s  |

---

## World-Space Acceleration — not in standard packet

| Channel          | Unit |
| ---------------- | ---- |
| `acceleration_x` | m/s² |
| `acceleration_y` | m/s² |
| `acceleration_z` | m/s² |

---

## Orientation — direction vectors

| Channel         | Unit        | Notes                                                    |
| --------------- | ----------- | -------------------------------------------------------- |
| `forward_dir_x` | unit vector |                                                          |
| `forward_dir_y` | unit vector |                                                          |
| `forward_dir_z` | unit vector |                                                          |
| `left_dir_x`    | unit vector | Standard packet encodes this negated as `Xr` (right dir) |
| `left_dir_y`    | unit vector | Standard packet encodes this negated as `Yr`             |
| `left_dir_z`    | unit vector | Standard packet encodes this negated as `Zr`             |

---

## Orientation — Euler angles — not in standard packet

| Channel | Unit    |
| ------- | ------- |
| `pitch` | radians |
| `roll`  | radians |
| `yaw`   | radians |

---

## Angular Velocity — not in standard packet

| Channel              | Unit  |
| -------------------- | ----- |
| `angular_velocity_x` | rad/s |
| `angular_velocity_y` | rad/s |
| `angular_velocity_z` | rad/s |
| `pitch_velocity`     | rad/s |
| `roll_velocity`      | rad/s |
| `yaw_velocity`       | rad/s |

---

## Angular Acceleration — not in standard packet

| Channel              | Unit   |
| -------------------- | ------ |
| `pitch_acceleration` | rad/s² |
| `roll_acceleration`  | rad/s² |
| `yaw_acceleration`   | rad/s² |

---

## Car-Local Velocity — not in standard packet

| Channel            | Unit | Notes                                  |
| ------------------ | ---- | -------------------------------------- |
| `local_velocity_x` | m/s  | Velocity in car space, not world space |
| `local_velocity_y` | m/s  |                                        |
| `local_velocity_z` | m/s  |                                        |

---

## Suspension

| Channel                      | Unit | Notes                                      |
| ---------------------------- | ---- | ------------------------------------------ |
| `suspension_position_bl`     | m    | Standard packet scales ×1000 (stores mm)   |
| `suspension_position_br`     | m    |                                            |
| `suspension_position_fl`     | m    |                                            |
| `suspension_position_fr`     | m    |                                            |
| `suspension_velocity_bl`     | m/s  | Standard packet scales ×1000 (stores mm/s) |
| `suspension_velocity_br`     | m/s  |                                            |
| `suspension_velocity_fl`     | m/s  |                                            |
| `suspension_velocity_fr`     | m/s  |                                            |
| `suspension_acceleration_bl` | m/s² | **Not in standard packet**                 |
| `suspension_acceleration_br` | m/s² |                                            |
| `suspension_acceleration_fl` | m/s² |                                            |
| `suspension_acceleration_fr` | m/s² |                                            |

---

## Wheels

| Channel                | Unit |
| ---------------------- | ---- |
| `wheel_patch_speed_bl` | m/s  |
| `wheel_patch_speed_br` | m/s  |
| `wheel_patch_speed_fl` | m/s  |
| `wheel_patch_speed_fr` | m/s  |

---

## Driver Inputs

| Channel          | Range                                    |
| ---------------- | ---------------------------------------- |
| `throttle_input` | 0–1                                      |
| `steering_input` | −1–1                                     |
| `brake_input`    | 0–1                                      |
| `clutch_input`   | 0–1                                      |
| `gear`           | 0 = neutral, 1–N = forward, −1 = reverse |

---

## G-Forces

| Channel               | Unit | Notes                      |
| --------------------- | ---- | -------------------------- |
| `gforce_lateral`      | g    |                            |
| `gforce_longitudinal` | g    |                            |
| `gforce_vertical`     | g    | **Not in standard packet** |

---

## Engine

| Channel       | Unit  | Notes                                     |
| ------------- | ----- | ----------------------------------------- |
| `engine_rate` | rad/s | Convert to RPM: `× 60 / (2π)` ≈ `× 9.549` |
| `max_rpm`     | rad/s | Always 0 in DR2                           |
| `idle_rpm`    | rad/s | Always 0 in DR2                           |
| `max_gears`   | count |                                           |

---

## Brakes

| Channel         | Unit |
| --------------- | ---- |
| `brake_temp_bl` | °C   |
| `brake_temp_br` | °C   |
| `brake_temp_fl` | °C   |
| `brake_temp_fr` | °C   |

---

## Race / Session

| Channel          | Notes                                                      |
| ---------------- | ---------------------------------------------------------- |
| `lap`            | Current lap (0-based)                                      |
| `laps_completed` | Laps completed so far                                      |
| `total_laps`     | Total laps in race; always 1 in rally                      |
| `race_position`  | Current race position; 1 normally, 2 if behind ghost       |
| `race_sector`    | Current sector index                                       |
| `sector_time_1`  | seconds                                                    |
| `sector_time_2`  | seconds                                                    |
| `track_length`   | meters — always 0 in DR2                                   |
| `paused`         | **Not in standard packet** — 1 if game paused, 0 otherwise |

---

## Unused in DR2 (always 0)

| Channel                |
| ---------------------- |
| ~~`abs`~~              |
| ~~`drs`~~              |
| ~~`traction_control`~~ |
| ~~`kers_level`~~       |
| ~~`kers_level_max`~~   |
| ~~`fuel_in_tank`~~     |
| ~~`fuel_capacity`~~    |
| ~~`in_pits`~~          |
| ~~`tyre_pressure_bl`~~ |
| ~~`tyre_pressure_br`~~ |
| ~~`tyre_pressure_fl`~~ |
| ~~`tyre_pressure_fr`~~ |

---

_Source: Codemasters official UDP specification (DiRT 4, June 2017)._
