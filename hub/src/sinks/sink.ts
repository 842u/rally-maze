import type { TelemetryFrame } from '../types/telemetry.js';

export interface Sink {
  connect(): Promise<void>;
  send(frame: TelemetryFrame): void;
  disconnect(): Promise<void>;
}
