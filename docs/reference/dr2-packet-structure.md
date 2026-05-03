# Dirt Rally 2.0 — UDP Packet Structure

Dirt Rally 2.0 broadcasts telemetry as a UDP datagram at up to 100 Hz (configurable via in-game delay setting). Configure the target IP and port in:

```
%USERPROFILE%\Documents\My Games\DiRT Rally 2.0\hardwaresettings\hardware_settings_config.xml
```

```xml
<udp enabled="true" extradata="3" ip="127.0.0.1" port="20777" delay="1" />
```

## Encoding

| Property   | Value                      |
| ---------- | -------------------------- |
| Size       | 264 bytes                  |
| Fields     | 66 × `float32`             |
| Byte order | Little-endian              |
| Port       | 20777 (default)            |
| Rate       | Up to 100 Hz (`delay="1"`) |

Each field occupies exactly 4 bytes. Field at index `n` starts at byte offset `n × 4`.

## Field Index

| Index | Byte offset | Field            | Category          |
| ----- | ----------- | ---------------- | ----------------- |
| 0     | 0           | TotalTime        | Timing            |
| 1     | 4           | LapTime          | Timing            |
| 2     | 8           | Distance         | Timing            |
| 3     | 12          | PercentComplete  | Timing            |
| 4     | 16          | X                | Position          |
| 5     | 20          | Y                | Position          |
| 6     | 24          | Z                | Position          |
| 7     | 28          | Speed            | Motion            |
| 8     | 32          | Xv               | Velocity          |
| 9     | 36          | Yv               | Velocity          |
| 10    | 40          | Zv               | Velocity          |
| 11    | 44          | Xr               | Orientation       |
| 12    | 48          | Yr               | Orientation       |
| 13    | 52          | Zr               | Orientation       |
| 14    | 56          | Xd               | Orientation       |
| 15    | 60          | Yd               | Orientation       |
| 16    | 64          | Zd               | Orientation       |
| 17    | 68          | Susp_pos_bl      | Suspension        |
| 18    | 72          | Susp_pos_br      | Suspension        |
| 19    | 76          | Susp_pos_fl      | Suspension        |
| 20    | 80          | Susp_pos_fr      | Suspension        |
| 21    | 84          | Susp_vel_bl      | Suspension        |
| 22    | 88          | Susp_vel_br      | Suspension        |
| 23    | 92          | Susp_vel_fl      | Suspension        |
| 24    | 96          | Susp_vel_fr      | Suspension        |
| 25    | 100         | Wheel_speed_bl   | Wheels            |
| 26    | 104         | Wheel_speed_br   | Wheels            |
| 27    | 108         | Wheel_speed_fl   | Wheels            |
| 28    | 112         | Wheel_speed_fr   | Wheels            |
| 29    | 116         | Throttle         | Driver inputs     |
| 30    | 120         | Steer            | Driver inputs     |
| 31    | 124         | Brake            | Driver inputs     |
| 32    | 128         | Clutch           | Driver inputs     |
| 33    | 132         | Gear             | Driver inputs     |
| 34    | 136         | Gforce_lat       | G-forces          |
| 35    | 140         | Gforce_lon       | G-forces          |
| 36    | 144         | Lap_RX           | Race / RX         |
| 37    | 148         | EngineRate       | Engine            |
| 38    | 152         | Sli_pro_support  | Unused (always 1) |
| 39    | 156         | CarPosition_RX   | Race / RX         |
| 40    | 160         | Kers_level       | Unused (always 0) |
| 41    | 164         | Kers_max_level   | Unused (always 0) |
| 42    | 168         | Drs              | Unused (always 0) |
| 43    | 172         | Traction_control | Unused (always 0) |
| 44    | 176         | Anti_lock_brakes | Unused (always 0) |
| 45    | 180         | Fuel_in_tank     | Unused (always 0) |
| 46    | 184         | Fuel_capacity    | Unused (always 0) |
| 47    | 188         | In_pits          | Unused (always 0) |
| 48    | 192         | Sector           | Stage / sectors   |
| 49    | 196         | Sector1_time     | Stage / sectors   |
| 50    | 200         | Sector2_time     | Stage / sectors   |
| 51    | 204         | Brakes_temp_bl   | Brakes            |
| 52    | 208         | Brakes_temp_br   | Brakes            |
| 53    | 212         | Brakes_temp_fl   | Brakes            |
| 54    | 216         | Brakes_temp_fr   | Brakes            |
| 55    | 220         | Track_size       | Unused (always 0) |
| 56    | 224         | Last_lap_time    | Unused (always 0) |
| 57    | 228         | Max_rpm          | Unused (always 0) |
| 58    | 232         | Idle_rpm         | Unused (always 0) |
| 59    | 236         | CurrentLap_RX    | Race / RX         |
| 60    | 240         | TotalLaps_RX     | Race / RX         |
| 61    | 244         | TrackID          | Identification    |
| 62    | 248         | LastLapTimeRX    | Race / RX         |
| 63    | 252         | VehicleID        | Identification    |
| 64    | 256         | CarID            | Identification    |
| 65    | 260         | MaxGearNumber    | Identification    |

> **Note:** `CurrentLap_RX` (index 59) is identical to `Lap_RX` (index 36). Prefer `Lap_RX`.

## Related

- [dr2-telemetry-reference.md](dr2-telemetry-reference.md) — field definitions, units, and behaviour
