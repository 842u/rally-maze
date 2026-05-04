import { SerialPort } from 'serialport';
import { encodeFrame } from './encode-frame.js';
import type { Logger } from '../logger.js';
import type { Sink } from './sink.js';
import type { TelemetryFrame } from '../types/telemetry.js';

const RETRY_DELAY_MS = 5_000;

export class SerialSink implements Sink {
  private port: SerialPort | null = null;
  private retryTimer: ReturnType<typeof setTimeout> | null = null;

  constructor(
    private readonly portPath: string,
    private readonly logger: Logger,
  ) {}

  async connect(): Promise<void> {
    this.port = new SerialPort({ path: this.portPath, baudRate: 115200, autoOpen: false });
    this.port.on('error', (error) => {
      this.logger.error(`[serial] ${error.message}`);
      this.port = null;
      this.retryTimer = setTimeout(() => void this.connect(), RETRY_DELAY_MS);
    });
    await new Promise<void>((resolve, reject) => {
      this.port!.open((error) => {
        if (error) reject(error);
        else resolve();
      });
    });
  }

  send(frame: TelemetryFrame): void {
    if (this.port === null) return;
    this.port.write(encodeFrame(frame));
  }

  async disconnect(): Promise<void> {
    if (this.retryTimer !== null) {
      clearTimeout(this.retryTimer);
      this.retryTimer = null;
    }
    if (this.port === null) return;
    await new Promise<void>((resolve) => {
      this.port!.close(() => resolve());
      this.port = null;
    });
  }
}
