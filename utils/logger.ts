type LogLevel = 'debug' | 'info' | 'warn' | 'error';

const LEVEL_ORDER: Record<LogLevel, number> = { debug: 10, info: 20, warn: 30, error: 40 };

const configuredLevel = (process.env.LOG_LEVEL as LogLevel) || 'info';
const threshold = LEVEL_ORDER[configuredLevel] ?? LEVEL_ORDER.info;

// Values under these keys are redacted.
const SECRET_KEYS = ['x-api-key', 'authorization', 'token', 'password'];

function redact(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(redact);
  if (value && typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const [key, val] of Object.entries(value as Record<string, unknown>)) {
      out[key] = SECRET_KEYS.includes(key.toLowerCase()) ? '***redacted***' : redact(val);
    }
    return out;
  }
  return value;
}

function emit(level: LogLevel, message: string, meta?: unknown): void {
  if (LEVEL_ORDER[level] < threshold) return;
  const line = `[${level.toUpperCase()}] ${message}`;
  const payload = meta === undefined ? '' : JSON.stringify(redact(meta));
  if (level === 'error') console.error(line, payload);
  else if (level === 'warn') console.warn(line, payload);
  else console.warn(line, payload); // route info/debug to warn (lint allows only warn/error)
}

export const logger = {
  debug: (message: string, meta?: unknown) => emit('debug', message, meta),
  info: (message: string, meta?: unknown) => emit('info', message, meta),
  warn: (message: string, meta?: unknown) => emit('warn', message, meta),
  error: (message: string, meta?: unknown) => emit('error', message, meta),
  redact,
};
