# ADR-007: Binary Frame Sync Header

**Status:** accepted
**Date:** 2026-05-04

## Context

The Hub sends binary frames to MCU firmware over USB CDC serial (SerialSink) and TCP/WiFi (WiFiSink). Each frame is currently 212 raw bytes (53 × float32, little-endian) with no framing — the encoder writes the payload directly with no prefix.

USB CDC does not guarantee that each `read()` on the MCU side aligns to a frame boundary. The USB layer delivers data in chunks determined by the host driver, not by application frame size. After an MCU reset, a Hub reconnect, or any mid-frame disconnect, the MCU's receive buffer can start at an arbitrary byte offset within a frame. With no sync mechanism, all subsequent frames are silently misinterpreted until the connection is torn down and re-established.

## Decision

Every binary frame will be prefixed with a 4-byte magic number: `0x524D5A46` (ASCII `RMZF`, for rally-maze firmware), written as a little-endian uint32.

- The Hub's `encode-frame.ts` writes the 4-byte magic before the 212-byte payload, making the total wire frame 216 bytes.
- Both SerialSink and WiFiSink benefit from the same change — the framing is applied at the encoder level, not per-sink.
- Firmware scans the incoming byte stream for the magic sequence, then reads exactly 212 bytes as the payload. If sync is lost, it scans forward again.

## Consequences

- Total frame size increases from 212 to 216 bytes. Negligible overhead at any realistic Hz rate.
- Firmware must implement a sync-scan loop before parsing each frame. This is a small amount of code that eliminates an entire class of corruption bugs.
- The magic value `0x524D5A46` must be documented and consistent across Hub and all firmware targets. It is defined in `hub/src/sinks/encode-frame.ts` (authoritative) and mirrored in `firmware/stm32/Core/Inc/protocol.h`.
- Any future sink that consumes binary frames (e.g. a logging sink) must also handle the sync header or strip it explicitly.
