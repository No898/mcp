import { randomUUID } from "node:crypto";
import express from "express";
import cors from "cors";
import rateLimit, { ipKeyGenerator } from "express-rate-limit";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import { mcpAuthRouter } from "@modelcontextprotocol/sdk/server/auth/router.js";
import { requireBearerAuth } from "@modelcontextprotocol/sdk/server/auth/middleware/bearerAuth.js";
import { getOAuthProtectedResourceMetadataUrl } from "@modelcontextprotocol/sdk/server/auth/router.js";
import type { AuthInfo } from "@modelcontextprotocol/sdk/server/auth/types.js";
import type { Request, Response, NextFunction } from "express";
import { createServer, type ClientFactory } from "./server.js";
import { FreeloHttpClient } from "./client/http-client.js";
import { SessionManager } from "./server/session-manager.js";
import { oauthProvider, jwtVerifier } from "./auth/oauth-provider.js";
import { config, VERSION } from "./config.js";
import { allTools } from "./tools/index.js";
import { logger, requestLoggingMiddleware } from "./utils/logger.js";

function createClientFactory(): ClientFactory {
  return (authInfo?: AuthInfo) => {
    if (!authInfo?.token) {
      throw new Error("Authentication required");
    }
    return FreeloHttpClient.fromBearerToken(
      authInfo.token,
      config.userAgent,
      config.baseUrl,
    );
  };
}

export function createApp(): {
  app: ReturnType<typeof express>;
  sessionManager: SessionManager;
} {
  const sessionManager = new SessionManager(
    config.sessionIdleTimeout,
    config.maxSessions,
  );

  const app = express();

  const resourceServerUrl = new URL(config.resourceUrl);

  // CORS
  app.use(
    cors({
      origin: true,
      credentials: true,
      methods: ["GET", "POST", "DELETE"],
      allowedHeaders: ["Content-Type", "Authorization", "Mcp-Session-Id"],
      exposedHeaders: ["Mcp-Session-Id"],
    }),
  );

  // Request logging
  app.use(requestLoggingMiddleware);

  // Health check — no auth required
  app.get("/health", (_req, res) => {
    res.json({
      status: "ok",
      version: VERSION,
      uptime: process.uptime(),
      sessions: sessionManager.activeCount,
      timestamp: new Date().toISOString(),
    });
  });

  // OAuth proxy router (handles /authorize, /token, /revoke, metadata endpoints)
  app.use(
    mcpAuthRouter({
      provider: oauthProvider,
      issuerUrl: new URL(config.oauthServerUrl),
      baseUrl: resourceServerUrl,
      resourceServerUrl,
      scopesSupported: [
        "read",
        "write",
        "projects",
        "tasks",
        "users",
        "profile",
      ],
    }),
  );

  // Bearer auth middleware for /mcp endpoint
  const auth = requireBearerAuth({
    verifier: jwtVerifier,
    resourceMetadataUrl:
      getOAuthProtectedResourceMetadataUrl(resourceServerUrl),
  });

  // Rate limiting for /mcp endpoint
  const mcpLimiter = rateLimit({
    windowMs: config.rateLimitWindow,
    max: config.rateLimitMax,
    standardHeaders: true,
    legacyHeaders: false,
    keyGenerator: (req: Request) => {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const authInfo = (req as any).auth as
        | { extra?: { sub?: string } }
        | undefined;
      return authInfo?.extra?.sub ?? ipKeyGenerator(req.ip ?? "unknown");
    },
  });

  // MCP endpoint — handles all methods (POST, GET, DELETE)
  app.all("/mcp", auth, mcpLimiter, async (req: Request, res: Response) => {
    const sessionId = req.headers["mcp-session-id"] as string | undefined;

    // Existing session
    if (sessionId && sessionManager.getSession(sessionId)) {
      sessionManager.touchSession(sessionId);
      const session = sessionManager.getSession(sessionId)!;
      await session.transport.handleRequest(req, res);
      return;
    }

    // Reject non-initialize requests without a valid session
    if (sessionId && !sessionManager.getSession(sessionId)) {
      res.status(404).json({ error: "Session not found" });
      return;
    }

    // New session (initialize request — no session ID header)
    const transport = new StreamableHTTPServerTransport({
      sessionIdGenerator: (): string => randomUUID(),
      onsessioninitialized: (id: string): void => {
        try {
          sessionManager.createSession(id, transport, server);
        } catch {
          transport.close?.();
          return;
        }
      },
    });

    transport.onclose = (): void => {
      const id = transport.sessionId;
      if (id) {
        sessionManager.closeSession(id);
      }
    };

    const clientFactory = createClientFactory();
    const server = createServer(clientFactory);
    await server.connect(transport);
    await transport.handleRequest(req, res);
  });

  // Global error handler — prevent leaking internal details
  app.use(
    (
      err: Error,
      _req: Request,
      res: Response,
      _next: NextFunction,
    ) => {
      logger.error("Unhandled error", {
        error: err.message,
        stack: process.env["NODE_ENV"] === "development" ? err.stack : undefined,
      });

      res.status(500).json({
        error: "internal_server_error",
        message: "An unexpected error occurred",
      });
    },
  );

  return { app, sessionManager };
}

export async function startHttpServer(): Promise<void> {
  const { app, sessionManager } = createApp();

  // Start cleanup of idle sessions (check every minute)
  sessionManager.startCleanup(60_000);

  const httpServer = app.listen(config.httpPort, config.httpHost, () => {
    logger.info("Freelo MCP server started (http)", {
      host: config.httpHost,
      port: config.httpPort,
      toolCount: allTools.length,
    });
  });

  // Graceful shutdown
  async function shutdown(signal: string): Promise<void> {
    logger.info(`Received ${signal}, shutting down...`);
    sessionManager.stopCleanup();

    const forceTimer = setTimeout(() => {
      logger.error("Shutdown timeout exceeded, forcing exit");
      process.exit(1);
    }, config.shutdownTimeout);
    forceTimer.unref();

    await sessionManager.closeAll();

    httpServer.close(() => {
      logger.info("HTTP server closed");
      clearTimeout(forceTimer);
      process.exit(0);
    });
  }

  process.on("SIGTERM", () => shutdown("SIGTERM"));
  process.on("SIGINT", () => shutdown("SIGINT"));
}
