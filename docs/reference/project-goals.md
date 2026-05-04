# Project Goals

What rally-maze is, who it's for, and what "done" looks like.

## What it is

rally-maze is an open-source telemetry dashboard system for Dirt Rally 2. It reads the game's UDP telemetry stream and drives physical hardware displays — MCU-controlled LEDs, shift lights, and similar outputs — giving drivers real-time feedback during a stage.

## Who it's for

Two audiences:

**Sim racers** who want to build their own physical dashboard. rally-maze provides the Hub software and firmware so you can wire up hardware and have it working without writing the telemetry plumbing yourself.

**Developers** who want to extend the system — add new display targets, support new hardware platforms, or build tooling on top of the telemetry stream. The hub-and-sink architecture makes this a well-defined extension point.

## Scope

The project targets Dirt Rally 2 exclusively. The architecture is designed to allow other games later, but multi-game support is not a current goal.

## MVP

The milestone for a first open-source release:

- **Hub** ✓ — running on PC, parsing DR2 UDP telemetry, fanning out to sinks
- **SerialSink + STM32 firmware** — wired USB connection from Hub to MCU (in progress)
- **WiFiSink + ESP32 firmware** — wireless TCP connection from Hub to MCU

The browser-based web dashboard is planned but not part of the MVP.

STM32 firmware is the active focus. The initial target is a STM32 Nucleo64 L476RG driving the built-in LD2 LED as a shift light, proving the full pipeline end-to-end before adding external hardware. See [ADR-008](../adr/ADR-008-stm32-firmware-mvp.md) for the full scope definition.

## Related

- [System Overview](system-overview.md) — architecture and dataflow
- [Tech Stack](tech-stack.md) — software and hardware platforms
- [ADR-008](../adr/ADR-008-stm32-firmware-mvp.md) — STM32 firmware MVP scope
