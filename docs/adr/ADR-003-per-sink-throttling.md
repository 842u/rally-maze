# ADR-003: Per-Sink Throttling

**Status:** accepted
**Date:** 2026-05-03

## Context

Dirt Rally 2 sends UDP packets at up to ~100Hz. Different sinks have different update rate needs and capacity limits:

- A browser dashboard can render at 60Hz comfortably.
- An MCU receiving data over serial may struggle to process 100 frames/sec reliably, and updating LEDs faster than ~30Hz provides no perceptible benefit.
- Flooding a sink faster than it can consume wastes bandwidth and risks buffer overflows on constrained hardware.

A pass-through approach (every UDP packet goes to every sink immediately) works on paper but creates unnecessary coupling between the game's broadcast rate and the capabilities of each sink.

## Decision

The Hub will apply **per-sink throttling**. Each sink declares a maximum update rate (`hz`) in its configuration. The Hub maintains the latest `TelemetryFrame` and emits to each sink at its declared cadence, dropping intermediate frames.

Config example:

```json
{
  "sinks": [
    { "type": "serial", "hz": 30 },
    { "type": "websocket", "port": 8080, "hz": 60 }
  ]
}
```

The throttle uses a latest-value buffer: the Hub always sends the most recent frame, never a stale queued one.

## Consequences

- MCU firmware is never overwhelmed regardless of what the game broadcasts.
- Each sink can be tuned independently without changing the Hub core.
- Frames between throttle ticks are dropped, not buffered — this means transient spikes (e.g. a single-frame redline event) could be missed if they fall between ticks. Acceptable for a display dashboard; not acceptable for data logging.
- If data logging is added later it should bypass throttling and receive every frame.
