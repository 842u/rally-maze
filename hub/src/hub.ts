import dgram from 'node:dgram';
import type { Logger } from './logger.js';
import { parsePacket } from './parser.js';
import type { Sink } from './sinks/sink.js';
import type { TelemetryFrame } from './types/telemetry.js';

const IDLE_TIMEOUT_MS = 10_000;

export type SinkEntry = {
  sink: Sink;
  hz: number;
};

export class Hub {
  private socket: dgram.Socket | null = null;
  private latestFrame: TelemetryFrame | null = null;
  private intervals: ReturnType<typeof setInterval>[] = [];
  private idleTimer: ReturnType<typeof setTimeout> | null = null;
  private wasIdle = false;
  private readonly stopHandler = (): void => {
    void this.stop();
  };

  constructor(
    private readonly udpPort: number,
    private readonly sinkEntries: SinkEntry[],
    private readonly logger: Logger,
  ) {}

  async start(): Promise<void> {
    await Promise.all(this.sinkEntries.map(({ sink }) => sink.connect()));

    this.socket = dgram.createSocket('udp4');

    this.socket.on('message', (message) => {
      const frame = parsePacket(message);
      if (frame === null) return;

      this.latestFrame = frame;
      this.resetIdleTimer();

      if (this.wasIdle) {
        this.logger.info('[hub] Telemetry resumed');
        this.wasIdle = false;
      }
    });

    await new Promise<void>((resolve) => {
      this.socket!.bind(this.udpPort, () => {
        this.logger.info(`[hub] Listening for DR2 telemetry on UDP :${this.udpPort}`);
        resolve();
      });
    });

    this.resetIdleTimer();

    for (const { sink, hz } of this.sinkEntries) {
      const interval = setInterval(() => {
        if (this.latestFrame !== null) {
          sink.send(this.latestFrame);
        }
      }, Math.round(1000 / hz));
      this.intervals.push(interval);
    }

    process.on('SIGINT', this.stopHandler);
    process.on('SIGTERM', this.stopHandler);
  }

  async stop(): Promise<void> {
    process.off('SIGINT', this.stopHandler);
    process.off('SIGTERM', this.stopHandler);

    for (const interval of this.intervals) {
      clearInterval(interval);
    }
    this.intervals = [];

    if (this.idleTimer !== null) {
      clearTimeout(this.idleTimer);
      this.idleTimer = null;
    }

    await Promise.all(this.sinkEntries.map(({ sink }) => sink.disconnect()));

    await new Promise<void>((resolve) => {
      if (this.socket !== null) {
        this.socket.close(resolve);
        this.socket = null;
      } else {
        resolve();
      }
    });

    process.exit(0);
  }

  private resetIdleTimer(): void {
    if (this.idleTimer !== null) {
      clearTimeout(this.idleTimer);
    }
    this.idleTimer = setTimeout(() => {
      this.logger.warn(
        '[hub] No telemetry received for 10s — is DR2 running with UDP output enabled?',
      );
      this.wasIdle = true;
    }, IDLE_TIMEOUT_MS);
  }
}
