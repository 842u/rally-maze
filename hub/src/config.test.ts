import { describe, it, expect, vi, beforeEach } from 'vitest';
import { loadConfig } from './config.js';

vi.mock('node:fs', () => ({
  readFileSync: vi.fn(),
}));

import { readFileSync } from 'node:fs';
const mockReadFileSync = vi.mocked(readFileSync);

function stubConfig(value: unknown): void {
  mockReadFileSync.mockReturnValue(JSON.stringify(value) as never);
}

const validConfig = {
  udp: { port: 20777 },
  sinks: [
    { type: 'serial', port: 'COM3', hz: 30 },
    { type: 'wifi', host: '192.168.1.50', port: 6789, hz: 30 },
  ],
};

beforeEach(() => {
  vi.restoreAllMocks();
  vi.spyOn(process, 'exit').mockImplementation(() => undefined as never);
  vi.spyOn(console, 'error').mockImplementation(() => undefined);
});

describe('loadConfig', () => {
  describe('valid config', () => {
    it('returns the parsed config for a valid file', () => {
      stubConfig(validConfig);
      const config = loadConfig();
      expect(config.udp.port).toBe(20777);
    });

    it('parses a serial sink correctly', () => {
      stubConfig(validConfig);
      const config = loadConfig();
      const sink = config.sinks[0];
      expect(sink.type).toBe('serial');
      if (sink.type === 'serial') {
        expect(sink.port).toBe('COM3');
        expect(sink.hz).toBe(30);
      }
    });

    it('parses a wifi sink correctly', () => {
      stubConfig(validConfig);
      const config = loadConfig();
      const sink = config.sinks[1];
      expect(sink.type).toBe('wifi');
      if (sink.type === 'wifi') {
        expect(sink.host).toBe('192.168.1.50');
        expect(sink.port).toBe(6789);
        expect(sink.hz).toBe(30);
      }
    });

    it('accepts a config with no sinks', () => {
      stubConfig({ udp: { port: 20777 }, sinks: [] });
      const config = loadConfig();
      expect(config.sinks).toHaveLength(0);
    });
  });

  describe('file read failure', () => {
    it('exits with an error message when the file cannot be read', () => {
      mockReadFileSync.mockImplementation(() => {
        throw new Error('ENOENT');
      });
      loadConfig();
      expect(process.exit).toHaveBeenCalledWith(1);
      expect(console.error).toHaveBeenCalledWith(expect.stringContaining('Failed to read'));
    });
  });

  describe('validation failures', () => {
    it('exits when udp.port is missing', () => {
      stubConfig({ sinks: [] });
      loadConfig();
      expect(process.exit).toHaveBeenCalledWith(1);
    });

    it('exits when udp.port is not a number', () => {
      stubConfig({ udp: { port: 'abc' }, sinks: [] });
      loadConfig();
      expect(process.exit).toHaveBeenCalledWith(1);
    });

    it('exits when a sink has an unknown type', () => {
      stubConfig({ udp: { port: 20777 }, sinks: [{ type: 'bluetooth', hz: 30 }] });
      loadConfig();
      expect(process.exit).toHaveBeenCalledWith(1);
    });

    it('exits when a serial sink is missing port', () => {
      stubConfig({ udp: { port: 20777 }, sinks: [{ type: 'serial', hz: 30 }] });
      loadConfig();
      expect(process.exit).toHaveBeenCalledWith(1);
    });

    it('exits when a wifi sink is missing host', () => {
      stubConfig({ udp: { port: 20777 }, sinks: [{ type: 'wifi', port: 6789, hz: 30 }] });
      loadConfig();
      expect(process.exit).toHaveBeenCalledWith(1);
    });

    it('prints each validation issue to stderr', () => {
      stubConfig({ udp: { port: 'bad' }, sinks: [] });
      loadConfig();
      expect(console.error).toHaveBeenCalledWith(expect.stringContaining('Invalid configuration'));
      expect(console.error).toHaveBeenCalledWith(expect.stringContaining('udp.port'));
    });
  });
});
