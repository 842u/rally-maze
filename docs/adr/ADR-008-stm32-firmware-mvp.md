# ADR-008: STM32 Firmware MVP Scope

**Status:** accepted
**Date:** 2026-05-04

## Context

The Hub is complete and sends binary frames to MCU firmware via SerialSink (STM32/USB) and WiFiSink (ESP32/TCP). Both firmware targets need to be implemented. A decision is needed on which to build first and what the MVP scope covers.

Hardware available: STM32 Nucleo64 L476RG and ESP32-S3-WROOM-1-N16R8.

## Decision

**STM32 Nucleo64 L476RG is the first firmware target.** The following choices define the MVP:

### Platform
- **STM32 first, ESP32 second.** Both boards are available, but one must be validated first. STM32 via USB serial is chosen because USB CDC is a simpler integration point than WiFi (no network config, no TCP server setup on the MCU) and eliminates wireless variables during initial pipeline validation.

### Development environment
- VSCode with the STM32CubeIDE extension, in a dedicated VSCode profile. Consistent with ADR-005 (native vendor tooling).

### Repository contents
- The CubeMX-generated project (HAL drivers, CMSIS headers, startup files, linker scripts, Core scaffolding) is committed in full alongside application code. Builds must be reproducible without CubeMX installed.
- The `.ioc` file is the source of truth for regenerating the CubeMX project. Regeneration commits use the message `chore: regenerate cubemx`.

### First physical output
- Built-in LED LD2 (PA5) on the Nucleo64 board. No external hardware required. The LED lights when RPM is at or above the configured threshold, proving the full pipeline end-to-end (Hub → USB serial → MCU → parse → react).

### Configuration
- All thresholds and tunable constants (RPM shift threshold, frame timeout) are `#define` constants in `Core/Inc/config.h`. Runtime-configurable settings are out of scope for this MVP.

### Frame timeout
- If no valid frame is received for 2 seconds (checked via `HAL_GetTick()` delta in the main loop), all outputs are zeroed. This prevents outputs from freezing in an active state when the game is paused, the Hub is restarted, or USB is unplugged.

### Protocol field mapping
- `Core/Inc/protocol.h` contains `#define` constants mapping field names to their indices in the binary payload (e.g. `FRAME_FIELD_RPM 37`). This file is hand-maintained and references `hub/src/sinks/encode-frame.ts` as the authoritative field ordering. Code generation for this file is out of scope for this MVP.

## Consequences

- The full pipeline can be validated on a single board with no external wiring before any hardware peripherals are built.
- ESP32 firmware is deferred but unblocked — the binary protocol and transport layer are already defined and the WiFiSink is tested.
- Committing all CubeMX output means regeneration diffs are noisy. The `chore: regenerate cubemx` convention isolates these changes.
- `protocol.h` can drift from `encode-frame.ts` if the field list changes without updating both files. This is an acceptable risk for MVP; codegen is the long-term fix.
- External LEDs, displays, and other hardware peripherals are explicitly out of scope. They will be added once the pipeline is proven.
