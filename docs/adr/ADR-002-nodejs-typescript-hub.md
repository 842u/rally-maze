# ADR-002: Node.js/TypeScript for the Hub

**Status:** accepted
**Date:** 2026-05-03

## Context

The Hub (see ADR-001) needs to handle UDP ingestion, binary packet parsing, fan-out to multiple sinks, and transports including USB serial, TCP, and WebSocket. The primary developer has a TypeScript background with no prior Go or Rust experience. Build speed and iteration cycle matter more than raw performance at this stage.

## Decision

We will implement the Hub in **Node.js with TypeScript**.

TypeScript provides strong typing for the `TelemetryFrame` schema and the `Sink` interface, catching protocol mismatches at compile time rather than at runtime on the MCU. Specific library choices will be decided when implementation begins.

## Consequences

- Developer can move fast without learning a new language.
- The event loop model maps naturally to the UDP → fan-out pattern (all I/O bound).
- Node.js single-threaded model is sufficient; telemetry parsing is lightweight and sinks are I/O operations.
- If heavy DSP or real-time constraints emerge later (e.g. lap delta computation, smoothing filters), CPU-bound work can be offloaded to a worker thread.
- Distributing the Hub to non-developer users requires bundling Node.js, which is more friction than a single compiled binary. Acceptable for V1 where the user is also the developer.
