/**
 * Structured logging (spec §51).
 *
 * One JSON object per line, so the output is grep-able locally and ingestible
 * by any log platform later without a code change.
 */

type Level = 'info' | 'warn' | 'error';

export interface LogFields {
  event: string;
  [key: string]: unknown;
}

function emit(level: Level, fields: LogFields): void {
  const payload = JSON.stringify({
    level,
    ts: new Date().toISOString(),
    ...fields,
  });
  if (level === 'error') console.error(payload);
  else if (level === 'warn') console.warn(payload);
  else console.log(payload);
}

export const log = {
  info: (fields: LogFields) => emit('info', fields),
  warn: (fields: LogFields) => emit('warn', fields),
  error: (fields: LogFields) => emit('error', fields),
};
