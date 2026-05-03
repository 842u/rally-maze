# ADR-001: Hub-and-Sink Architecture

**Status:** accepted
**Date:** 2026-05-03

## Context

Dirt Rally 2 exposes telemetry via UDP packets sent at up to ~100Hz. The goal is to consume that data and display it on multiple targets: physical hardware (MCU with LEDs, shift lights, etc.), a future browser-based dashboard, and potentially other displays. Each target has different transport mechanisms (USB serial, WiFi/TCP, WebSocket), different data encodings (binary, JSON), and different update rate requirements.

A naive approach of writing one consumer per target leads to duplicated UDP parsing, no shared telemetry model, and tight coupling between the game protocol and each display.

## Decision

We will use a **hub-and-sink architecture**:

1. A central **Hub** process runs on the PC and owns the UDP socket.
2. The Hub parses each incoming UDP packet **once** into a typed `TelemetryFrame` object.
3. The Hub fans out the `TelemetryFrame` to one or more **Sinks**.
4. Each Sink is responsible for serializing the frame into its own transport format and delivering it.

```
DR2 (UDP @100Hz)
  → Hub (Node.js/TS)
    → parse once → TelemetryFrame (typed object)
      → fan-out (per-sink throttling)
        → SerialSink  → binary frame → MCU via USB
        → WiFiSink    → binary frame → MCU via TCP
        → WSSink      → JSON         → browser
```

The `Sink` interface is the primary extension point:

```typescript
interface Sink {
  send(telemetry: TelemetryFrame): void;
}
```

## Consequences

- UDP parsing logic lives in exactly one place; changes to the game's packet format require one fix.
- Adding a new display target requires implementing `Sink` only — no changes to the Hub core.
- Each Sink owns its serialization format, so binary-constrained targets (MCU) and text-friendly targets (browser) coexist without compromise.
- The Hub becomes a single point of failure; if it crashes, all sinks lose data. Acceptable for a local sim dashboard.
- Binary frame format shared between Hub (SerialSink/WiFiSink) and MCU firmware must be kept in sync — mitigated by the monorepo (see ADR-004).
