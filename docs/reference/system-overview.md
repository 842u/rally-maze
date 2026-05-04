# System Overview

End-to-end dataflow and component map for the rally-maze sim racing dashboard.

## Overview

rally-maze connects Dirt Rally 2's UDP telemetry stream to physical hardware displays (MCU-driven LEDs, shift lights) and future software dashboards (browser). A central Hub process on the PC owns all ingestion and fan-out logic. Display targets are pluggable Sinks.

## Dataflow

```
┌─────────────────┐
│   Dirt Rally 2  │  UDP packets @ up to 100Hz
│  (game process) │  default port: 20777
└────────┬────────┘
         │ UDP
         ▼
┌─────────────────────────────────────────────────────┐
│                    Hub (Node.js/TS)                  │
│                                                      │
│  1. UDP socket receives raw packet                   │
│  2. Parser decodes binary payload → TelemetryFrame   │
│  3. Fan-out loop emits to each active Sink           │
│     (respecting per-sink Hz throttle)                │
└──────┬─────────────────┬──────────────────┬─────────┘
       │                 │                  │
  SerialSink         WiFiSink            WSSink
  (USB cable)      (TCP/WiFi)         (WebSocket)
       │                 │                  │
  binary frame      binary frame         JSON
       │                 │                  │
  MCU (wired)      MCU (wireless)      browser
```

## Components

### Hub (`hub/`)

The Hub is the only process that touches the UDP socket. It parses the game's binary packet format once and distributes a typed `TelemetryFrame` to registered sinks.

**Responsibilities:**

- Open UDP socket on configured port
- Parse raw bytes into `TelemetryFrame`
- Instantiate sinks from `config.json`
- Throttle and fan-out frames to each sink

### TelemetryFrame

A typed TypeScript object representing one snapshot of vehicle telemetry. All sinks receive this same object; none re-parse UDP bytes.

Fields include (non-exhaustive): RPM, gear, speed, throttle, brake, steering, suspension travel, wheel slip, lap time, split times.

### Sinks

Each sink implements:

```typescript
interface Sink {
  send(telemetry: TelemetryFrame): void;
}
```

| Sink         | Transport  | Encoding      | Target            |
| ------------ | ---------- | ------------- | ----------------- |
| `SerialSink` | USB serial | custom binary | MCU via cable     |
| `WiFiSink`   | TCP socket | custom binary | MCU via WiFi      |
| `WSSink`     | WebSocket  | JSON          | browser dashboard |

### Firmware (`firmware/`)

MCU firmware. Receives binary frames from the Hub, drives LEDs and other outputs. Shares the binary protocol definition with the Hub.

### Web (`web/`)

Future browser-based dashboard. Connects to `WSSink` via WebSocket and renders telemetry as gauges, graphs, and overlays.

## Configuration

The Hub is configured via `config.json` at startup:

```json
{
  "udp": {
    "port": 20777
  },
  "sinks": [
    { "type": "serial", "hz": 30 },
    { "type": "wifi", "hz": 30 },
    { "type": "websocket", "port": 8080, "hz": 60 }
  ]
}
```

| Field          | Description                                                   |
| -------------- | ------------------------------------------------------------- |
| `udp.port`     | UDP port Dirt Rally 2 broadcasts to (configure in-game)       |
| `sinks[].type` | Sink implementation: `serial`, `wifi`, `websocket`            |
| `sinks[].hz`   | Max update rate for this sink; Hub drops frames between ticks |

## Related ADRs

- [ADR-001](../adr/ADR-001-hub-and-sink-architecture.md) — Hub-and-sink pattern
- [ADR-002](../adr/ADR-002-nodejs-typescript-hub.md) — Node.js/TypeScript for the Hub
- [ADR-003](../adr/ADR-003-per-sink-throttling.md) — Per-sink throttling
- [ADR-004](../adr/ADR-004-monorepo-structure.md) — Monorepo structure
- [ADR-007](../adr/ADR-007-binary-frame-sync-header.md) — Binary frame sync header
- [ADR-008](../adr/ADR-008-stm32-firmware-mvp.md) — STM32 firmware MVP scope
- [binary-frame-protocol.md](binary-frame-protocol.md) — wire format field index reference
