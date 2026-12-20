/**
 * Small structured JSON logger.
 * Logs metadata only. Never pass passwords, tokens, cookies or full bodies.
 */

const LEVEL_WEIGHT = { debug: 10, info: 20, warn: 30, error: 40, silent: 100 };

export function createLogger(level = 'info') {
  const threshold = LEVEL_WEIGHT[level] ?? LEVEL_WEIGHT.info;

  function write(levelName, message, meta) {
    if (LEVEL_WEIGHT[levelName] < threshold) return;
    const record = {
      time: new Date().toISOString(),
      level: levelName,
      message,
      ...(meta && typeof meta === 'object' ? meta : {}),
    };
    const line = `${JSON.stringify(record)}\n`;
    if (levelName === 'error') {
      process.stderr.write(line);
    } else {
      process.stdout.write(line);
    }
  }

  return {
    debug: (message, meta) => write('debug', message, meta),
    info: (message, meta) => write('info', message, meta),
    warn: (message, meta) => write('warn', message, meta),
    error: (message, meta) => write('error', message, meta),
  };
}
