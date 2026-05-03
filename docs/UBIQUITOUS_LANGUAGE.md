# Ubiquitous Language

## Data & Protocol

| Term               | Definition                                                                                     | Aliases to avoid             |
| ------------------ | ---------------------------------------------------------------------------------------------- | ---------------------------- |
| **Telemetry**      | The stream of vehicle state data broadcast by the game over UDP                                | Game data, sensor data       |
| **TelemetryFrame** | A single parsed snapshot of telemetry, typed and structured, produced once per UDP packet      | Packet, message, data frame  |
| **UDP Packet**     | The raw binary payload sent by the game on each tick — the unparsed wire format                | Telemetry frame, game packet |
| **Binary Frame**   | The compact binary encoding used when the Hub sends a TelemetryFrame to an MCU over serial/TCP | Binary packet, MCU message   |
| **Field**          | A single named value within a TelemetryFrame (e.g. Speed, Gear, EngineRate)                    | Channel                      |

## Game Domain

| Term        | Definition                                                                                           | Aliases to avoid              |
| ----------- | ---------------------------------------------------------------------------------------------------- | ----------------------------- |
| **Stage**   | A single timed competitive run in rally mode; the primary game mode for this project                 | Race, lap, event              |
| **Sector**  | A timed subsection of a Stage or rallycross lap; split times are captured at Sector boundaries       | Split, checkpoint             |
| **Lap**     | One circuit in rallycross mode; analogous to a Stage but repeating and tracked separately            | Stage (in rallycross context) |
| **Channel** | Codemasters' term for a named telemetry value in their Custom UDP XML format — use **Field** instead | —                             |

## System Components

| Term          | Definition                                                                                     | Aliases to avoid             |
| ------------- | ---------------------------------------------------------------------------------------------- | ---------------------------- |
| **Hub**       | The PC-side process that owns the UDP socket, parses telemetry, and fans out to all Sinks      | Server, backend, relay       |
| **Sink**      | A pluggable output target that receives a TelemetryFrame and delivers it via its own transport | Output, consumer, plugin     |
| **Firmware**  | The MCU-side program that receives Binary Frames from the Hub and drives physical outputs      | Embedded code, MCU software  |
| **Dashboard** | The complete system — hardware and software — that displays telemetry to the driver            | Project, app, display system |

## Sink Types

| Term           | Definition                                                                | Aliases to avoid       |
| -------------- | ------------------------------------------------------------------------- | ---------------------- |
| **SerialSink** | A Sink that delivers Binary Frames to an MCU over a USB serial connection | USB sink, cable sink   |
| **WiFiSink**   | A Sink that delivers Binary Frames to an MCU over a TCP/WiFi connection   | Network sink           |
| **WSSink**     | A Sink that delivers TelemetryFrames as JSON to a browser over WebSocket  | Browser sink, web sink |

## Hardware Platforms

| Term      | Definition                                                              | Aliases to avoid       |
| --------- | ----------------------------------------------------------------------- | ---------------------- |
| **STM32** | The wired MCU platform connected to the Hub via USB serial (SerialSink) | Nucleo, STM, wired MCU |
| **ESP32** | The WiFi MCU platform connected to the Hub over TCP (WiFiSink)          | ESP, wireless MCU      |

## Hub Internals

| Term                    | Definition                                                                                                       | Aliases to avoid            |
| ----------------------- | ---------------------------------------------------------------------------------------------------------------- | --------------------------- |
| **Fan-out**             | The Hub's act of delivering the current TelemetryFrame to every registered Sink on each throttle tick            | Broadcast, dispatch, push   |
| **Throttle**            | The per-Sink rate limit (in Hz) that controls how often the Hub delivers a TelemetryFrame to that Sink           | Rate limit, frame rate, fps |
| **Latest-Value Buffer** | The throttling strategy where only the most recent TelemetryFrame is kept; intermediate frames are discarded     | Queue, ring buffer          |
| **Idle**                | The Hub state when no UDP Packets have been received for 10 seconds; triggers a warning log and resumes silently | Timeout, disconnected       |

## Relationships

- A **Hub** contains one or more **Sinks**
- A **Hub** produces exactly one **TelemetryFrame** per **UDP Packet** received
- The **Hub** stores the latest **TelemetryFrame** in a **Latest-Value Buffer**
- The **Hub** performs **Fan-out** on each **Throttle** tick, not on each **UDP Packet**
- Each **Sink** declares its own **Throttle** (Hz); the **Hub** runs one timer per **Sink**
- Each **Sink** receives the same **TelemetryFrame** and serializes it independently
- A **SerialSink** and **WiFiSink** encode the **TelemetryFrame** as a **Binary Frame**
- A **WSSink** encodes the **TelemetryFrame** as JSON
- **Firmware** consumes **Binary Frames** and has no knowledge of **TelemetryFrame** or the Hub internals
- The **STM32** platform runs **Firmware** that receives **Binary Frames** from the **SerialSink**
- The **ESP32** platform runs **Firmware** that receives **Binary Frames** from the **WiFiSink**
- A **TelemetryFrame** contains one or more **Fields**; each **Field** maps to a position in the **UDP Packet**
- A **Stage** is divided into **Sectors**; a **Lap** (rallycross) follows the same structure

## Example dialogue

> **Dev:** "The game is sending **UDP Packets** at 100Hz — do we forward every one to the MCU?"

> **Domain expert:** "No. The **Hub** parses each **UDP Packet** into a **TelemetryFrame** and stores it in the **Latest-Value Buffer**. **Fan-out** happens on each **Sink**'s **Throttle** tick — the **SerialSink** fires at 30Hz and the **WSSink** at 60Hz, independently."

> **Dev:** "So if two **UDP Packets** arrive between ticks, one is silently dropped?"

> **Domain expert:** "Exactly. The **Latest-Value Buffer** keeps only the most recent **TelemetryFrame**. You always get fresh data, never stale queued data. Transient single-frame events can be missed — that's acceptable for a display **Dashboard**, not for data logging."

> **Dev:** "What if the game isn't running yet?"

> **Domain expert:** "The **Hub** enters **Idle** state after 10 seconds with no **UDP Packets** and logs a warning. When packets resume, it logs that telemetry resumed and continues normally — no restart required."

> **Dev:** "Which **Fields** does the **SerialSink** include in the **Binary Frame**?"

> **Domain expert:** "The **SerialSink** gets the whole **TelemetryFrame** — it decides what goes into the **Binary Frame** based on what the **Firmware** needs. For shift lights you only need RPM and gear, not suspension or **Sector** times."

> **Dev:** "If I add a new display target, do I touch the **Hub** core?"

> **Domain expert:** "No — you implement a new **Sink** and add it to config. The **Hub** wires it up at startup and runs its own **Throttle** timer for it."

## Flagged ambiguities

- **"throttle"** is overloaded: in the Hub internals it means the per-Sink rate limit; in the game domain it means the driver's throttle pedal input (a **Field** in the **TelemetryFrame**). Always qualify: **Throttle** (rate limit) vs `throttle` field (pedal input). In code, prefer `hz` / `rateLimit` for the former to avoid confusion.

- **"frame"** appears in both **TelemetryFrame** (Hub-internal typed object) and **Binary Frame** (wire encoding sent to MCU). These are distinct: a **TelemetryFrame** is never sent over the wire — it is always re-encoded by the Sink into a **Binary Frame** or JSON before transmission.
- **"dashboard"** can mean the full project (rally-maze) or specifically the browser-based visual display. Prefer **Dashboard** for the whole system and **web dashboard** when referring to the browser Sink target only.
- **"packet"** was used loosely for both the raw UDP payload and the Binary Frame sent to the MCU. Use **UDP Packet** for the game's wire format and **Binary Frame** for the Hub-to-MCU encoding exclusively.
- **"channel"** is Codemasters' term for a telemetry value in their Custom UDP XML format. In our codebase use **Field** instead — "channel" has no meaning outside the game's config files.
- **"lap"** means different things in each game mode: in rally it loosely refers to a **Stage**; in rallycross it is a distinct timed circuit. Qualify with the mode when ambiguous (e.g. "rallycross lap").
