/**
 * Environment-aware logger utility.
 * In production builds, console logging is disabled to keep devtools clean and protect internal details.
 */
const isDev =
  process.env.NODE_ENV !== 'production' ||
  (typeof import.meta !== 'undefined' && Boolean(import.meta.env?.DEV));

export const logger = {
  log: (...args: unknown[]) => {
    if (isDev) {
      console.log(...args);
    }
  },
  info: (...args: unknown[]) => {
    if (isDev) {
      console.info(...args);
    }
  },
  warn: (...args: unknown[]) => {
    if (isDev) {
      console.warn(...args);
    }
  },
  error: (...args: unknown[]) => {
    if (isDev) {
      console.error(...args);
    }
  },
};
