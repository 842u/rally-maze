import net from 'node:net';
import { encodeFrame } from './encode-frame.js';
import type { Logger } from '../logger.js';
import type { Sink } from './sink.js';
import type { TelemetryFrame } from '../types/telemetry.js';

const RETRY_DELAY_MS = 5_000;

export class WiFiSink implements Sink {
  private socket: net.Socket | null = null;
  private retryTimer: ReturnType<typeof setTimeout> | null = null;

  constructor(
    private readonly host: string,
    private readonly tcpPort: number,
    private readonly logger: Logger,
  ) {}

  async connect(): Promise<void> {
    await new Promise<void>((resolve) => {
      this.socket = net.createConnection({ host: this.host, port: this.tcpPort }, resolve);
      this.socket.on('error', (error) => {
        this.logger.error(`[wifi] ${error.message}`);
        this.socket = null;
        this.retryTimer = setTimeout(() => void this.connect(), RETRY_DELAY_MS);
      });
    });
  }

  send(frame: TelemetryFrame): void {
    if (this.socket === null) return;
    this.socket.write(encodeFrame(frame));
  }

  async disconnect(): Promise<void> {
    if (this.retryTimer !== null) {
      clearTimeout(this.retryTimer);
      this.retryTimer = null;
    }
    if (this.socket === null) return;
    this.socket.destroy();
    this.socket = null;
  }
}
