import { readFileSync } from 'node:fs';
import { z } from 'zod';

const SerialSinkConfigSchema = z.object({
  type: z.literal('serial'),
  port: z.string(),
  hz: z.number().positive(),
});

const WiFiSinkConfigSchema = z.object({
  type: z.literal('wifi'),
  host: z.string(),
  port: z.number().int().positive(),
  hz: z.number().positive(),
});

const ConfigSchema = z.object({
  udp: z.object({
    port: z.number().int().positive(),
  }),
  sinks: z.array(z.discriminatedUnion('type', [SerialSinkConfigSchema, WiFiSinkConfigSchema])),
});

export type Config = z.infer<typeof ConfigSchema>;
export type SerialSinkConfig = z.infer<typeof SerialSinkConfigSchema>;
export type WiFiSinkConfig = z.infer<typeof WiFiSinkConfigSchema>;

export function loadConfig(configPath: string = 'config.json'): Config {
  let raw: unknown;

  try {
    raw = JSON.parse(readFileSync(configPath, 'utf-8'));
  } catch {
    console.error(`[config] Failed to read ${configPath} — does the file exist?`);
    process.exit(1);
  }

  const result = ConfigSchema.safeParse(raw);

  if (!result.success) {
    console.error('[config] Invalid configuration:');
    for (const issue of result.error.issues) {
      console.error(`  ${issue.path.join('.')}: ${issue.message}`);
    }
    process.exit(1);
  }

  return result.data;
}
