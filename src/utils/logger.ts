/**
 * Structured logger for the Freelo MCP server.
 * Uses console.error because MCP uses stdout for protocol messages.
 */

import { randomUUID } from "node:crypto";
import type { Request, Response, NextFunction } from "express";

type LogLevel = "debug" | "info" | "warn" | "error";

function log(
  level: LogLevel,
  msg: string,
  meta?: Record<string, unknown>,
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

export function requestLoggingMiddleware(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  const requestId = randomUUID();
  const start = Date.now();
  res.on("finish", () => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const auth = (req as any).auth as
      | { extra?: { sub?: string } }
      | undefined;
    logger.info("HTTP request", {
      requestId,
      method: req.method,
      path: req.path,
      status: res.statusCode,
      latency: Date.now() - start,
      userId: auth?.extra?.sub,
    });
  });
  next();
}
