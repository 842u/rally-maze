import { loadConfig } from './config.js';
import { Hub } from './hub.js';
import type { SinkEntry } from './hub.js';
import { ConsoleLogger } from './logger.js';
import { SerialSink } from './sinks/serial.js';
import { WiFiSink } from './sinks/wifi.js';

const logger = new ConsoleLogger();
const config = loadConfig();

const sinkEntries: SinkEntry[] = config.sinks.map((sinkConfig) => {
  if (sinkConfig.type === 'serial') {
    return { sink: new SerialSink(sinkConfig.port, logger), hz: sinkConfig.hz };
  }
  return { sink: new WiFiSink(sinkConfig.host, sinkConfig.port, logger), hz: sinkConfig.hz };
});

const hub = new Hub(config.udp.port, sinkEntries, logger);
await hub.start();
