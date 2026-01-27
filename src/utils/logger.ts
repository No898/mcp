/**
 * Structured logger for the Freelo MCP server.
 * Uses console.error because MCP uses stdout for protocol messages.
 */

type LogLevel = "debug" | "info" | "warn" | "error";

function log(
  level: LogLevel,
  msg: string,
  meta?: Record<string, unknown>
): void {
  const entry = {
    level,
    msg,
    ts: new Date().toISOString(),
    ...meta,
  };
  console.error(JSON.stringify(entry));
}

export const logger = {
  debug: (msg: string, meta?: Record<string, unknown>): void =>
    log("debug", msg, meta),
  info: (msg: string, meta?: Record<string, unknown>): void =>
    log("info", msg, meta),
  warn: (msg: string, meta?: Record<string, unknown>): void =>
    log("warn", msg, meta),
  error: (msg: string, meta?: Record<string, unknown>): void =>
    log("error", msg, meta),
};
