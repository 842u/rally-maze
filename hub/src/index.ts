import { loadConfig } from './config.js';
import { Hub } from './hub.js';
import { ConsoleLogger } from './logger.js';

const logger = new ConsoleLogger();
const config = loadConfig();
const hub = new Hub(config.udp.port, [], logger);

await hub.start();
