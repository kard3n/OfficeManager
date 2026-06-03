// Lightweight logger wrapper used across the frontend.
// Control verbosity via `VITE_LOG_LEVEL` (error | warn | info | debug).
// If not set, defaults to `error` in production and `debug` in dev.
const envLevel = (import.meta.env.VITE_LOG_LEVEL as string | undefined) ?? 'error';

const levelPriority: Record<string, number> = {
  error: 0,
  warn: 1,
  info: 2,
  debug: 3,
};

const currentLevel = levelPriority[envLevel] ?? 0;

const logger = {
  error: (...args: unknown[]) => {
    if (currentLevel >= levelPriority.error) console.error(...args);
  },
  warn: (...args: unknown[]) => {
    if (currentLevel >= levelPriority.warn) console.warn(...args);
  },
  info: (...args: unknown[]) => {
    if (currentLevel >= levelPriority.info) console.info(...args);
  },
  debug: (...args: unknown[]) => {
    if (currentLevel >= levelPriority.debug) console.debug(...args);
  },
};

export default logger;
