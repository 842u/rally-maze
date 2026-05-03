# Dirt Rally 2.0 — Telemetry Field Reference

Field definitions for the 66-field UDP packet. For byte offsets and field order see [dr2-packet-structure.md](dr2-packet-structure.md).

---

## Timing

### TotalTime `seconds`

Time elapsed since the very start of the session, including countdown.

| Mode        | Behaviour                                                                                                  |
| ----------- | ---------------------------------------------------------------------------------------------------------- |
| Rally stage | Starts at the beginning of the countdown                                                                   |
| Rallycross  | Starts at the beginning of the lineup and countdown. Subtract offset when `LapTime > 0` for real race time |

### LapTime `seconds`

| Mode        | Behaviour                                                                     |
| ----------- | ----------------------------------------------------------------------------- |
| Rally stage | Time since "Go"; does not include countdown                                   |
| Rallycross  | Time within the current lap; resets each lap; starts after countdown on lap 1 |

### Distance `meters`

| Mode        | Behaviour                                                      |
| ----------- | -------------------------------------------------------------- |
| Rally stage | Distance travelled since race start; accumulates across stages |
| Rallycross  | Distance since start of current lap; resets each lap           |

### PercentComplete `decimal 0–1`

| Mode        | Behaviour                                     |
| ----------- | --------------------------------------------- |
| Rally stage | Fraction of the stage completed               |
| Rallycross  | Fraction of the current lap completed; resets |

---

## Position

World-space coordinates of the car. Not affected by car orientation.

| Field | Unit   | Axis       |
| ----- | ------ | ---------- |
| X     | meters | Horizontal |
| Y     | meters | Vertical   |
| Z     | meters | Depth      |

---

## Speed `meters per second`

Magnitude of the car's linear velocity (scalar, always ≥ 0).

| Conversion | Formula        |
| ---------- | -------------- |
| km/h       | Speed × 3.6    |
| mph        | Speed × 2.2369 |

---

## World-Space Velocity `meters per second`

Linear velocity components in world space. Negative = first named direction; positive = second.

| Field | Description                        |
| ----- | ---------------------------------- |
| Xv    | Horizontal — left (−) / right (+)  |
| Yv    | Vertical — down (−) / up (+)       |
| Zv    | Depth — backward (−) / forward (+) |

---

## Orientation

### World-Space Right Direction `unit vector −1 to 1`

Which way the car's right side points in world space.

| Field | Description                                                             |
| ----- | ----------------------------------------------------------------------- |
| Xr    | Positive = right side faces world right; negative = faces left          |
| Yr    | Positive = rolling left (right side tilts up); negative = rolling right |
| Zr    | Positive = right side angled toward world front; negative = toward back |

### World-Space Forward Direction `unit vector −1 to 1`

Which way the car's nose points in world space.

| Field | Description                                                                          |
| ----- | ------------------------------------------------------------------------------------ |
| Xd    | Positive = nose angled right/east; negative = left/west                              |
| Yd    | Positive = nose tilted up (uphill); negative = down (downhill)                       |
| Zd    | Positive = facing forward/north; negative = backward. Dominant when driving straight |

---

## Suspension

### Position `millimeters` — divide by 1000 for meters

Vertical displacement of each wheel relative to the car body at rest. Negative = compression (wheel moving up into body); positive = extension (wheel dropping away).

| Field       | Wheel       |
| ----------- | ----------- |
| Susp_pos_bl | Back left   |
| Susp_pos_br | Back right  |
| Susp_pos_fl | Front left  |
| Susp_pos_fr | Front right |

### Velocity `millimeters per second` — divide by 1000 for m/s

Rate of change of suspension displacement. Negative = compressing; positive = rebounding.

| Field       | Wheel       |
| ----------- | ----------- |
| Susp_vel_bl | Back left   |
| Susp_vel_br | Back right  |
| Susp_vel_fl | Front left  |
| Susp_vel_fr | Front right |

---

## Wheel Speed `meters per second`

Contact patch speed of each wheel (rotational, not vehicle velocity).

| Field          | Wheel       |
| -------------- | ----------- |
| Wheel_speed_bl | Back left   |
| Wheel_speed_br | Back right  |
| Wheel_speed_fl | Front left  |
| Wheel_speed_fr | Front right |

Compare driven vs non-driven wheel speeds to detect wheelspin (TCS) or wheel lock (ABS).

---

## Driver Inputs

| Field    | Range                                                  | Description                  |
| -------- | ------------------------------------------------------ | ---------------------------- |
| Throttle | 0 (off) – 1 (full)                                     | Throttle pedal after assists |
| Steer    | −1 (full left) – 1 (full right)                        | Steering after assists       |
| Brake    | 0 (off) – 1 (full)                                     | Brake pedal after assists    |
| Clutch   | 0 (off) – 1 (full)                                     | Clutch pedal after assists   |
| Gear     | 0 = neutral · 1–MaxGearNumber = forward · 10 = reverse | Current gear                 |

---

## G-Forces `g` (1 g = 9.81 m/s²)

| Field      | Description                                                                       |
| ---------- | --------------------------------------------------------------------------------- |
| Gforce_lat | Lateral — sideways load from cornering. High = sliding or sharp turn              |
| Gforce_lon | Longitudinal — forward/backward load. Positive = acceleration; negative = braking |

---

## Engine

### EngineRate `radians per second`

Engine rotation rate. **Source: official Codemasters specification.**

To convert to RPM: `RPM = EngineRate × 60 / (2π)` ≈ `EngineRate × 9.549`

> **Correction note:** Community documentation for DR2 describes this field as "0–1000 where RPM ÷ 100". This is incorrect. The official DiRT 4 / DR2 spec (Codemasters, June 2017) defines `engine_rate` as radians/second, consistent with all other Codemasters titles.

---

## Brake Temperature `degrees Celsius`

| Field          | Wheel       |
| -------------- | ----------- |
| Brakes_temp_bl | Back left   |
| Brakes_temp_br | Back right  |
| Brakes_temp_fl | Front left  |
| Brakes_temp_fr | Front right |

---

## Race / Rallycross Fields

| Field          | Rally stage                                       | Rallycross                                 |
| -------------- | ------------------------------------------------- | ------------------------------------------ |
| Lap_RX         | Always 0                                          | Current lap (0-based: 0 = lap 1)           |
| CarPosition_RX | 1 normally; 2 if behind ghost car                 | Race position                              |
| CurrentLap_RX  | Always 0 — **duplicate of Lap_RX, prefer Lap_RX** | Same as Lap_RX                             |
| TotalLaps_RX   | Always 1                                          | Total laps to complete                     |
| LastLapTimeRX  | Always 0                                          | Time of last completed lap; 0 on first lap |

---

## Stage / Sector Times

| Field        | Rally stage                                                   | Rallycross                                    |
| ------------ | ------------------------------------------------------------- | --------------------------------------------- |
| Sector       | Current stage index (0 = stage 1, 1 = stage 2 …)              | Current sector index (0 = sector 1 …)         |
| Sector1_time | 0 until stage 1 complete, then stage 1 time. No data stage 3+ | 0 until sector 1 complete, then sector 1 time |
| Sector2_time | 0 until stage 2 complete, then stage 2 time. No data stage 3+ | 0 until sector 2 complete, then sector 2 time |

To capture all sector/stage times: store `LapTime` at each `Sector` transition. Split time = `LapTime − previousLapTime`.

---

## Identification

### TrackID `float`

Unique identifier for the current track. Most IDs are unique, with one known exception:

Two Monaco Monte Carlo stages share ID `5175.91`. Disambiguate by starting position:

```
if (TrackID == 5175.91) {
    if (X < 0 && Y < 0 && Z < 0)  →  Gordolon Courte montee   (X: −2007.32, Y: −369.51, Z: −467.29)
    if (X > 0 && Y > 0 && Z > 0)  →  Col de Turini Descente   (X: 1822.25,  Y: 101.97,  Z: 283.94)
}
```

### VehicleID `float`

Vehicle identifier. Note: approximately 24 of 82 cars share the same VehicleID + CarID + MaxGearNumber combination. No reliable way to distinguish these cars from telemetry alone.

### CarID `float`

Car identifier (paired with VehicleID).

### MaxGearNumber `float`

Number of forward gears in the current car (e.g. 5 = 5-speed gearbox).

---

## Unused Fields

These fields are always zero in DR2. They exist because DR2 uses the same packet layout as DiRT 4, where some were populated.

| Field            | Always | Note                               |
| ---------------- | ------ | ---------------------------------- |
| Sli_pro_support  | **1**  | SLI-Pro LED hardware support flag  |
| Kers_level       | 0      |                                    |
| Kers_max_level   | 0      |                                    |
| Drs              | 0      |                                    |
| Traction_control | 0      |                                    |
| Anti_lock_brakes | 0      |                                    |
| Fuel_in_tank     | 0      |                                    |
| Fuel_capacity    | 0      |                                    |
| In_pits          | 0      |                                    |
| Track_size       | 0      |                                    |
| Last_lap_time    | 0      | Use `LastLapTimeRX` for rallycross |
| Max_rpm          | 0      |                                    |
| Idle_rpm         | 0      |                                    |

---

_Source: Codemasters official UDP specification (DiRT 4, June 2017). DR2 uses the same packet format (extradata=3)._
