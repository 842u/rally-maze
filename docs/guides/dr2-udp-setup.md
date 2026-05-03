# Dirt Rally 2.0 — UDP Telemetry Setup

How to configure Dirt Rally 2.0 to broadcast telemetry to the Hub.

## Config file location

```
%USERPROFILE%\Documents\My Games\DiRT Rally 2.0\hardwaresettings\hardware_settings_config.xml
```

Edit this file while the game is not running.

## Minimal setup

Add a `<udp>` tag inside `<motion_platform>`:

```xml
<motion_platform>
  <udp enabled="true" extradata="3" ip="127.0.0.1" port="20777" delay="1" />
</motion_platform>
```

This sends the full 66-field packet to `127.0.0.1:20777` at 100 Hz.

## Attributes

| Attribute   | Description                                                                                   |
| ----------- | --------------------------------------------------------------------------------------------- |
| `enabled`   | `"true"` to enable, `"false"` to disable                                                      |
| `extradata` | Packet format version. Use `"3"` for the full 66-field packet (see below)                     |
| `ip`        | Destination IP address (32-bit numeric or dotted-decimal)                                     |
| `port`      | Destination UDP port                                                                          |
| `delay`     | Interval between packets in 1/100ths of a second. `"1"` = 10 ms = 100 Hz; `"2"` = 50 Hz; etc. |

## extradata modes

| Value | Fields | Notes                                                   |
| ----- | ------ | ------------------------------------------------------- |
| `0`   | 17     | LiveForSpeed-compatible legacy format                   |
| `1`   | 38     | Adds SLI-Pro, race position, KERS/DRS placeholders      |
| `2`   | 52     | Adds brake temps, tyre pressure placeholders, lap/track |
| `3`   | 66     | Full packet — adds `max_rpm`, `idle_rpm`, `max_gears`   |

Use `extradata="3"`. Modes 0–2 are subsets; fields absent from a mode are not transmitted.

## Multiple targets

You can send to more than one destination by adding additional `<udp>` tags:

```xml
<motion_platform>
  <udp enabled="true" extradata="3" ip="127.0.0.1" port="20777" delay="1" />
  <udp enabled="true" extradata="3" ip="192.168.1.50" port="20777" delay="1" />
</motion_platform>
```

## Packet format

The transmitted packet is 264 bytes: 66 × `float32`, little-endian. See:

- [dr2-packet-structure.md](../reference/dr2-packet-structure.md) — field index and byte offsets
- [dr2-telemetry-reference.md](../reference/dr2-telemetry-reference.md) — field definitions and units

## Custom UDP

Custom UDP lets you define exactly which channels you want and in what order, using an XML packet definition file. This is an alternative to the fixed `extradata` modes.

### Config

```xml
<motion_platform>
  <custom_udp enabled="true" filename="my_packet.xml" ip="127.0.0.1" port="20777" delay="1" />
</motion_platform>
```

| Attribute  | Description                                                                    |
| ---------- | ------------------------------------------------------------------------------ |
| `enabled`  | `"true"` to enable                                                             |
| `filename` | XML file in `%USERPROFILE%\Documents\My Games\DiRT Rally 2.0\motionplatforms\` |
| `ip`       | Destination IP                                                                 |
| `port`     | Destination UDP port                                                           |
| `delay`    | Interval in 1/100ths of a second                                               |

Multiple `<custom_udp>` tags are supported, same as `<udp>`.

### Packet definition XML

Place the file in:

```
%USERPROFILE%\Documents\My Games\DiRT Rally 2.0\motionplatforms\my_packet.xml
```

```xml
<custom_udp>
  <float   channel="speed"        scale="1.0"    />
  <float   channel="engine_rate"  scale="1.0"    />
  <float   channel="gear"         scale="1.0"    />
  <uint32  channel="total_time"   scale="1000.0" />
  <fourcc  text="DR2C"                           />
</custom_udp>
```

**Supported types** — all 4 bytes each, up to 100 fields per packet:

| Tag      | Type                                                    |
| -------- | ------------------------------------------------------- |
| `float`  | 32-bit float                                            |
| `uint32` | 32-bit unsigned integer                                 |
| `int32`  | 32-bit signed integer                                   |
| `fourcc` | 4-byte ASCII string literal (no `channel`, uses `text`) |

The `scale` attribute multiplies the channel value before encoding. Use it to change units or cast to integer (e.g. `scale="1000.0"` on a metre value gives millimetres as a `uint32`).

### Available channels

Custom UDP exposes channels not present in the standard 66-field packet, including angular velocity, pitch/roll/yaw, world-space acceleration, and a `paused` flag. See [dr2-custom-udp-channels.md](../reference/dr2-custom-udp-channels.md) for the full list.

---

## Troubleshooting

**No packets arriving**

- Confirm `enabled="true"` and `extradata="3"` in the XML
- Check the Hub is listening on the correct port (default `20777`)
- If the Hub is on a different machine, replace `127.0.0.1` with the Hub machine's IP and ensure no firewall blocks UDP on that port

**Game overwrites the config on launch**

- Edit the file while the game is fully closed
- Some launchers (Steam) rewrite the file on start; edit after the launcher has initialised but before starting a stage

_Source: Codemasters official UDP specification (DiRT 4, June 2017). DR2 uses the same configuration format._
