# Hub Internals

Internal design of the Hub process: file layout, interfaces, config schema, and runtime behaviours.

## File layout

```
hub/
├── package.json
├── tsconfig.json
├── config.json            # user configuration (not committed — see config schema below)
├── config.example.json    # committed example
└── src/
    ├── index.ts           # entry point: load config, wire components, start
    ├── config.ts          # Zod schema + loadConfig()
    ├── logger.ts          # Logger interface + ConsoleLogger
    ├── parser.ts          # parsePacket(buf): TelemetryFrame | null
    ├── hub.ts             # Hub class: UDP socket, latestFrame, intervals, shutdown
    ├── sinks/
    │   ├── sink.ts        # Sink interface
    │   ├── serial.ts      # SerialSink
    │   ├── wifi.ts        # WiFiSink
    │   └── encode-frame.ts # Binary Frame encoder (authoritative field list)
    └── types/
        └── telemetry.ts   # TelemetryFrame type
```

## Config schema

`config.json` is loaded at startup and validated with Zod. Hub exits immediately with a clear error message if validation fails.

```json
{
  "udp": {
    "port": 20777
  },
  "sinks": [
    { "type": "serial", "port": "COM3", "hz": 30 },
    { "type": "wifi", "host": "192.168.1.50", "port": 6789, "hz": 30 }
  ]
}
```

Each sink entry has a `type` discriminator, type-specific connection parameters, and a `hz` limit. The `hz` field controls the Hub's emit interval for that sink (see Throttling).

## Logger interface

All components accept a `Logger` in their constructor. The default implementation wraps `console`. Swapping the implementation (e.g. for structured logging) requires no changes to Hub or sink code.

```typescript
interface Logger {
  info(msg: string): void;
  warn(msg: string): void;
  error(msg: string): void;
}
```

`ConsoleLogger` is the only implementation for MVP. Each component prefixes its log messages with its name, e.g. `[hub]`, `[serial]`, `[wifi]`.

## Sink interface

```typescript
interface Sink {
  send(frame: TelemetryFrame): void;
  connect(): Promise<void>;
  disconnect(): Promise<void>;
}
```

- `connect()` — called at startup; establishes the serial or TCP connection.
- `send()` — called by the Hub on each throttle tick; synchronous, fire-and-forget.
- `disconnect()` — called during graceful shutdown.

## Packet parser

```typescript
function parsePacket(buf: Buffer): TelemetryFrame | null;
```

- Returns `null` and logs a debug message if `buf.length !== 264`.
- Otherwise reads all 66 `float32` fields using `buffer.readFloatLE(offset)` and returns a fully populated `TelemetryFrame`.
- Pure function — no side effects.

See [dr2-packet-structure.md](dr2-packet-structure.md) for the byte layout and [telemetry-frame.md](telemetry-frame.md) for the full field reference.

## UDP handling

Hub binds to the configured UDP port on startup and logs:

```
[hub] Listening for DR2 telemetry on UDP :<port>
```

**Idle warning:** if no packet is received for 10 seconds, Hub logs:

```
[hub] No telemetry received for 10s — is DR2 running with UDP output enabled?
```

The idle timer resets each time a packet arrives. When packets resume after an idle period, Hub logs:

```
[hub] Telemetry resumed
```

## Fan-out

On each incoming UDP packet the Hub:

1. Calls `parsePacket(buf)` — discards if `null`.
2. Stores the result as `latestFrame`.

Fan-out to sinks is **not** triggered per packet. It is driven by per-sink `setInterval` timers (see Throttling).

## Throttling

Hub runs one `setInterval` per sink with interval `Math.round(1000 / hz)` ms. On each tick:

- If `latestFrame` is non-null, call `sink.send(latestFrame)`.
- Otherwise do nothing.

This is the latest-value buffer pattern described in [ADR-003](../adr/ADR-003-per-sink-throttling.md). Intermediate frames are dropped; the sink always receives the freshest available frame.

`setInterval` jitter (typically ±2ms at 30–60Hz) is acceptable for a display dashboard.

## Sink error handling

Each sink catches its own errors internally. When the connection drops:

1. The sink logs the error.
2. The sink marks itself disconnected and drops incoming `send()` calls silently.
3. The sink retries the connection every 5 seconds in the background.

The Hub is unaware of individual sink failures and continues running. Other sinks are unaffected.

## Wire format

Both SerialSink and WiFiSink use the same binary wire format: a 4-byte sync header (`0x524D5A46`, ASCII `RMZF`) followed by 53 × `float32` little-endian values, for a total of 216 bytes per frame.

The sync header allows firmware to re-synchronize after a reconnect or partial read without needing to tear down the connection. See [ADR-007](../adr/ADR-007-binary-frame-sync-header.md) for the rationale.

The authoritative field list and byte layout are documented in [binary-frame-protocol.md](binary-frame-protocol.md). The encoder lives in `hub/src/sinks/encode-frame.ts`. Any change to the field set or order must be coordinated across Hub and firmware simultaneously (the monorepo structure supports this — see [ADR-004](../adr/ADR-004-monorepo-structure.md)).

## Transport details

| Sink       | Transport     | Hub role   | MCU role   | Library             |
| ---------- | ------------- | ---------- | ---------- | ------------------- |
| SerialSink | USB serial    | —          | —          | `serialport`        |
| WiFiSink   | TCP over WiFi | TCP client | TCP server | Node built-in `net` |

Hub connects **to** the ESP32 (Hub = client, ESP32 = server). This avoids requiring the MCU firmware to know the PC's IP address.

## Graceful shutdown

Hub registers `process.on('SIGINT')` and `process.on('SIGTERM')` handlers that:

1. Stop all `setInterval` timers.
2. Call `sink.disconnect()` on all sinks (in parallel).
3. Close the UDP socket.
4. Exit with code 0.

## Related

- [ADR-001](../adr/ADR-001-hub-and-sink-architecture.md) — Hub-and-sink pattern
- [ADR-002](../adr/ADR-002-nodejs-typescript-hub.md) — Node.js/TypeScript choice
- [ADR-003](../adr/ADR-003-per-sink-throttling.md) — per-sink throttling
- [ADR-006](../adr/ADR-006-hub-toolchain.md) — specific toolchain choices
- [ADR-007](../adr/ADR-007-binary-frame-sync-header.md) — binary frame sync header
- [binary-frame-protocol.md](binary-frame-protocol.md) — wire format field index reference
- [telemetry-frame.md](telemetry-frame.md) — TelemetryFrame field reference
- [dr2-packet-structure.md](dr2-packet-structure.md) — UDP packet byte layout
