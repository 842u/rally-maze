# Binary Frame Protocol

Wire format for binary telemetry frames sent from the Hub to MCU firmware.

## Overview

The Hub encodes a subset of `TelemetryFrame` fields into a compact binary format and sends it to firmware via SerialSink (USB CDC) or WiFiSink (TCP). The firmware parses this frame to drive physical outputs.

The authoritative field list and encoding logic live in `hub/src/sinks/encode-frame.ts`. This document is the human-readable reference for firmware authors.

## Frame structure

| Offset (bytes) | Size (bytes) | Content                        |
| -------------- | ------------ | ------------------------------ |
| 0              | 4            | Sync header: `0x524D5A46` (LE) |
| 4              | 212          | Payload: 53 × float32 (LE)     |
| **Total**      | **216**      |                                |

All values are little-endian. The sync header is the ASCII string `RMZF` interpreted as a uint32.

## Sync header

Before parsing a payload, firmware must locate the 4-byte magic `0x52 0x4D 0x5A 0x46`. If sync is lost (e.g. after reconnect or buffer misalignment), firmware scans forward byte-by-byte until the magic is found, then reads the next 212 bytes as a complete payload.

See [ADR-007](../adr/ADR-007-binary-frame-sync-header.md) for the rationale.

## Payload field index

Each field is a `float32` at byte offset `4 + index × 4` within the frame (i.e. after the sync header). These indices are mirrored as `#define` constants in `firmware/stm32/Core/Inc/protocol.h`.

| Index | Field                          | Unit / notes                             |
| ----- | ------------------------------ | ---------------------------------------- |
| 0     | `totalTime`                    | seconds                                  |
| 1     | `lapTime`                      | seconds                                  |
| 2     | `distance`                     | meters driven this lap                   |
| 3     | `percentComplete`              | 0.0–1.0                                  |
| 4     | `x`                            | meters (world position)                  |
| 5     | `y`                            | meters (world position)                  |
| 6     | `z`                            | meters (world position)                  |
| 7     | `speed`                        | m/s                                      |
| 8     | `velocityX`                    | m/s                                      |
| 9     | `velocityY`                    | m/s                                      |
| 10    | `velocityZ`                    | m/s                                      |
| 11    | `worldRightX`                  | orientation vector component             |
| 12    | `worldRightY`                  | orientation vector component             |
| 13    | `worldRightZ`                  | orientation vector component             |
| 14    | `worldForwardX`                | orientation vector component             |
| 15    | `worldForwardY`                | orientation vector component             |
| 16    | `worldForwardZ`                | orientation vector component             |
| 17    | `suspensionPositionRearLeft`   | normalized                               |
| 18    | `suspensionPositionRearRight`  | normalized                               |
| 19    | `suspensionPositionFrontLeft`  | normalized                               |
| 20    | `suspensionPositionFrontRight` | normalized                               |
| 21    | `suspensionVelocityRearLeft`   | normalized                               |
| 22    | `suspensionVelocityRearRight`  | normalized                               |
| 23    | `suspensionVelocityFrontLeft`  | normalized                               |
| 24    | `suspensionVelocityFrontRight` | normalized                               |
| 25    | `wheelSpeedRearLeft`           | m/s                                      |
| 26    | `wheelSpeedRearRight`          | m/s                                      |
| 27    | `wheelSpeedFrontLeft`          | m/s                                      |
| 28    | `wheelSpeedFrontRight`         | m/s                                      |
| 29    | `throttle`                     | 0.0–1.0 (pedal input, not rate limit)    |
| 30    | `steer`                        | -1.0–1.0                                 |
| 31    | `brake`                        | 0.0–1.0                                  |
| 32    | `clutch`                       | 0.0–1.0                                  |
| 33    | `gear`                         | -1 = reverse, 0 = neutral, 1–N = forward |
| 34    | `gforceLateral`                | g                                        |
| 35    | `gforceLongitudinal`           | g                                        |
| 36    | `engineRate`                   | rad/s (raw from DR2 packet)              |
| 37    | `rpm`                          | RPM, computed as `engineRate × 60 / 2π`  |
| 38    | `brakeTemperatureRearLeft`     | °C                                       |
| 39    | `brakeTemperatureRearRight`    | °C                                       |
| 40    | `brakeTemperatureFrontLeft`    | °C                                       |
| 41    | `brakeTemperatureFrontRight`   | °C                                       |
| 42    | `lap`                          | current lap number                       |
| 43    | `carPosition`                  | race position                            |
| 44    | `totalLaps`                    | total laps in event                      |
| 45    | `lastLapTime`                  | seconds                                  |
| 46    | `sector`                       | 0, 1, or 2                               |
| 47    | `sector1Time`                  | seconds                                  |
| 48    | `sector2Time`                  | seconds                                  |
| 49    | `trackId`                      | DR2 track identifier                     |
| 50    | `vehicleId`                    | DR2 vehicle identifier                   |
| 51    | `carId`                        | DR2 car identifier                       |
| 52    | `maxGearNumber`                | highest gear available                   |

## Common fields for firmware

Fields most likely to drive physical outputs:

| Field      | Index | Notes                                              |
| ---------- | ----- | -------------------------------------------------- |
| `rpm`      | 37    | Use for shift lights. Computed from `engineRate`.  |
| `gear`     | 33    | -1 = R, 0 = N, 1–N = forward gears.                |
| `speed`    | 7     | m/s — multiply by 3.6 for km/h.                    |
| `throttle` | 29    | Pedal input, not the Hub's rate-limiting throttle. |
| `brake`    | 31    | Pedal input.                                       |

## Related

- `hub/src/sinks/encode-frame.ts` — authoritative field list and encoder implementation
- `firmware/stm32/Core/Inc/protocol.h` — C `#define` constants for field indices
- [ADR-007](../adr/ADR-007-binary-frame-sync-header.md) — why the sync header exists
- [ADR-008](../adr/ADR-008-stm32-firmware-mvp.md) — STM32 firmware MVP scope
- [telemetry-frame.md](telemetry-frame.md) — full `TelemetryFrame` schema (all 50 fields, pre-encoding)
