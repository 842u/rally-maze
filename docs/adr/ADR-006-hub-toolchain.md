# ADR-006: Hub Toolchain

**Status:** accepted
**Date:** 2026-05-03

## Context

ADR-002 decided Node.js with TypeScript for the Hub but deferred specific library choices to when implementation began. This ADR records those choices.

## Decision

### Runtime

**Node.js 24 LTS** — current LTS at time of decision. Provides stable, long-supported foundation. No experimental flags needed for the use cases in this project.

### Dev runner

**`tsx`** — runs TypeScript files directly without a separate compile step during development. Backed by esbuild, fast startup, no configuration required.

`ts-node` was considered but rejected: slower, more configuration overhead, and `tsx` is the current community standard.

Native Node.js TypeScript stripping (`--experimental-strip-types`) was considered but rejected: `tsx` is more mature and requires no flags.

### Type checking and production build

**`tsc`** — used with `noEmit: true` for type checking (development, CI) and compiled to `dist/` for production. `tsx` does not perform type checking; `tsc` is still required.

### Testing

**Vitest** — fast, TypeScript-native, Jest-compatible API, zero extra configuration with `tsx`-style projects.

Jest was considered and rejected: requires additional TypeScript transform configuration.

### Linting and formatting

**ESLint** with `typescript-eslint` for linting. **Prettier** for formatting. Both enforced via `npm run lint` and `npm run format`.

### Runtime dependencies

| Package      | Purpose                                       |
| ------------ | --------------------------------------------- |
| `serialport` | USB serial communication with STM32           |
| `zod`        | Runtime config validation with inferred types |

Node.js built-in `net` module handles TCP communication with the ESP32 (WiFiSink). No additional library needed.

## Consequences

- No transpile step during development; `npm run dev` starts immediately.
- Type errors are caught separately via `npm run typecheck` — developers must run both.
- `vitest` and `tsx` share esbuild under the hood, keeping the toolchain coherent.
- `serialport` has native addons; it requires a build step on first install (`npm install` handles this automatically).
