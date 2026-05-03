# ADR-004: Monorepo Structure

**Status:** accepted
**Date:** 2026-05-03

## Context

The system consists of multiple components written in different languages: the Hub (Node.js/TypeScript), MCU firmware (C/C++), and a future browser dashboard (TypeScript/HTML). These components share a critical contract: the binary frame format used by SerialSink/WiFiSink on the Hub side and parsed by firmware on the MCU side. If this contract drifts between repositories, the MCU silently receives garbage data.

## Decision

All components will live in a **single monorepo**:

```
rally-maze/
  hub/          — Node.js/TypeScript hub (UDP ingestion, sink fan-out)
  firmware/     — MCU firmware
  web/          — future browser dashboard
  docs/         — architecture decisions and reference documentation
```

The binary protocol definition (field IDs, data types, frame layout) will be defined once in a shared location (e.g. `protocol/`) and referenced by both `hub/` and `firmware/`.

## Consequences

- Protocol changes require a single PR that updates both Hub and firmware simultaneously — no version skew.
- Issues, history, and pull requests are unified across the whole system.
- A developer cloning the repo gets everything needed to work on any layer.
- The firmware toolchain (CMake, arm-none-eabi-gcc, idf.py for ESP-IDF) and the Hub toolchain (Node.js, npm) are different; contributors working on only one layer still clone the whole repo. Acceptable given the small team size.
- npm workspaces can be used if `hub/` and `web/` share TypeScript types (e.g. the `TelemetryFrame` schema).
