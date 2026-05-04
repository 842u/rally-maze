# Tech Stack

Software and hardware platforms used across the rally-maze dashboard system.

## Overview

The system spans three layers: a PC-side Hub process, MCU firmware running on two hardware platforms, and a future browser dashboard. Each layer uses the toolchain best suited to its constraints.

## Hub (PC)

| Concern          | Choice                       |
| ---------------- | ---------------------------- |
| Runtime          | Node.js 24 LTS               |
| Language         | TypeScript                   |
| Dev runner       | `tsx`                        |
| Type check/build | `tsc`                        |
| Testing          | Vitest                       |
| Linting          | ESLint + `typescript-eslint` |
| Formatting       | Prettier                     |
| IDE              | VSCode                       |

Runtime dependencies: `serialport` (USB serial), `zod` (config validation). TCP communication uses Node's built-in `net` module.

See [ADR-006](../adr/ADR-006-hub-toolchain.md) for the rationale behind these choices and [hub-internals.md](hub-internals.md) for Hub's internal design.

## MCU Firmware

Two hardware platforms are used. Each maps to a distinct sink type in the Hub.

| Platform | Board                      | Sink       | Language | RTOS / HAL | IDE / Toolchain            |
| -------- | -------------------------- | ---------- | -------- | ---------- | -------------------------- |
| STM32    | Nucleo64 L476RG            | SerialSink | C        | STM32 HAL  | VSCode + STM32CubeIDE ext. |
| ESP32    | ESP32-S3-WROOM-1-N16R8     | WiFiSink   | C        | FreeRTOS   | VSCode + ESP-IDF ext.      |

**STM32** is used for the wired USB serial connection to the Hub. Firmware is written in C using STM32 HAL drivers, developed with the official STM32CubeIDE VSCode extension. The Nucleo64 L476RG is the development board.

**ESP32** is used for the WiFi TCP connection to the Hub. Firmware is written in C on top of FreeRTOS (provided by ESP-IDF), developed with the ESP-IDF VSCode extension. The ESP32-S3-WROOM-1-N16R8 is the development module.

PlatformIO was considered and rejected — see [ADR-005](../adr/ADR-005-firmware-toolchain.md).

Both firmware targets receive Binary Frames over their respective transports. See [binary-frame-protocol.md](binary-frame-protocol.md) for the wire format.

## Physical Outputs

Hardware peripherals (LEDs, shift lights, displays) driven by the MCU firmware. The STM32 MVP uses the built-in LD2 LED (PA5) on the Nucleo64 board as the first output. External hardware (LED bars, shift light arrays) is a subsequent step.

## Web Dashboard

The browser dashboard (`web/`) is planned but not yet implemented. Tech stack decisions for the frontend are deferred.

## Related

- [System Overview](system-overview.md) — end-to-end dataflow and component map
- [ADR-001](../adr/ADR-001-hub-and-sink-architecture.md) — Hub-and-sink pattern
- [ADR-002](../adr/ADR-002-nodejs-typescript-hub.md) — Node.js/TypeScript for the Hub
- [ADR-004](../adr/ADR-004-monorepo-structure.md) — Monorepo structure
- [ADR-006](../adr/ADR-006-hub-toolchain.md) — Hub toolchain specifics
