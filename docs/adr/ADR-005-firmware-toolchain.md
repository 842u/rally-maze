# ADR-005: Native Vendor Extensions Over PlatformIO for Firmware Development

**Status:** accepted
**Date:** 2026-05-03

## Context

The monorepo contains firmware for two MCU platforms: STM32 (SerialSink, wired USB) and ESP32 (WiFiSink, WiFi/TCP). Both are developed in VSCode. A single cross-platform build tool like PlatformIO could unify the build system across both targets, but each platform also has a dedicated official toolchain and VSCode extension (STM32CubeIDE extension, ESP-IDF extension).

## Decision

We will use the native vendor VSCode extensions for each platform:

- **STM32:** STM32CubeIDE VSCode extension (STM32 HAL, CubeMX code generation)
- **ESP32:** ESP-IDF VSCode extension (ESP-IDF, FreeRTOS)

PlatformIO will not be used.

## Consequences

- Each firmware package uses its own build system — there is no unified build command across both targets. Acceptable because the two targets are already separate packages in the monorepo and share no source code.
- Full native tooling is available on both platforms: CubeMX code generation for STM32, up-to-date ESP-IDF for ESP32.
- Developers working on both firmware targets need both extensions installed in VSCode.
- If a third MCU platform is added in the future, it will follow the same pattern — native toolchain first, PlatformIO only if unification becomes a real need.
