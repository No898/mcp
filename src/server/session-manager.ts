import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import { logger } from "../utils/logger.js";

export interface Session {
  transport: StreamableHTTPServerTransport;
  server: McpServer;
  createdAt: number;
  lastActivity: number;
}

export class SessionManager {
  private sessions = new Map<string, Session>();
  private cleanupInterval: NodeJS.Timeout | undefined;
  private readonly idleTimeout: number;
  private readonly maxSessions: number;

  constructor(idleTimeout: number, maxSessions: number) {
    this.idleTimeout = idleTimeout;
    this.maxSessions = maxSessions;
  }

  get activeCount(): number {
    return this.sessions.size;
  }

  createSession(
    sessionId: string,
    transport: StreamableHTTPServerTransport,
    server: McpServer
  ): void {
    if (this.sessions.size >= this.maxSessions) {
      throw new Error("Maximum session limit reached");
    }
    const now = Date.now();
    this.sessions.set(sessionId, {
      transport,
      server,
      createdAt: now,
      lastActivity: now,
    });
    logger.info("Session created", {
      sessionId,
      activeSessions: this.sessions.size,
    });
  }

  getSession(sessionId: string): Session | undefined {
    return this.sessions.get(sessionId);
  }

  touchSession(sessionId: string): void {
    const session = this.sessions.get(sessionId);
    if (session) {
      session.lastActivity = Date.now();
    }
  }

  closeSession(sessionId: string): void {
    const session = this.sessions.get(sessionId);
    if (session) {
      this.sessions.delete(sessionId);
      session.transport.close?.();
      session.server.close();
      logger.info("Session closed", {
        sessionId,
        activeSessions: this.sessions.size,
      });
    }
  }

  async closeAll(): Promise<void> {
    const count = this.sessions.size;
    const closePromises: Promise<void>[] = [];
    const sessions = Array.from(this.sessions);
    this.sessions.clear();
    for (const [id, session] of sessions) {
      closePromises.push(
        Promise.resolve()
          .then(() => {
            session.transport.close?.();
            return session.server.close();
          })
          .catch((err) => {
            logger.error("Error closing session", {
              sessionId: id,
              error: (err as Error).message,
            });
          })
      );
    }
    await Promise.all(closePromises);
    logger.info("All sessions closed", { closedCount: count });
  }

  startCleanup(intervalMs: number): void {
    this.cleanupInterval = setInterval(() => {
      const now = Date.now();
      let expired = 0;
      for (const [id, session] of this.sessions) {
        if (now - session.lastActivity > this.idleTimeout) {
          this.sessions.delete(id);
          session.transport.close?.();
          session.server.close();
          expired++;
        }
      }
      if (expired > 0) {
        logger.info("Expired idle sessions", {
          expired,
          remaining: this.sessions.size,
        });
      }
    }, intervalMs);
    this.cleanupInterval.unref();
  }

  stopCleanup(): void {
    if (this.cleanupInterval) {
      clearInterval(this.cleanupInterval);
      this.cleanupInterval = undefined;
    }
  }
}
