import {
  describe,
  it,
  expect,
  vi,
  beforeAll,
  afterAll,
} from "vitest";
import type { Request, Response, NextFunction } from "express";
import type { AuthInfo } from "@modelcontextprotocol/sdk/server/auth/types.js";
import { mockServer } from "../mocks/server.js";

// Mock the MCP SDK auth modules before any imports that use them
vi.mock(
  "@modelcontextprotocol/sdk/server/auth/middleware/bearerAuth.js",
  () => ({
    requireBearerAuth:
      () => (req: Request, _res: Response, next: NextFunction) => {
        const authHeader = req.headers.authorization;
        if (!authHeader?.startsWith("Bearer ")) {
          (_res as Response).status(401).json({ error: "Unauthorized" });
          return;
        }
        const token = authHeader.slice(7);
        (req as unknown as { auth: AuthInfo }).auth = {
          token,
          clientId: "test-client",
          scopes: ["read", "write"],
          expiresAt: Math.floor(Date.now() / 1000) + 3600,
          extra: {
            sub: token.startsWith("user-")
              ? token.split("-").slice(1).join("-")
              : "test-user",
          },
        };
        next();
      },
  }),
);

vi.mock("@modelcontextprotocol/sdk/server/auth/router.js", () => ({
  mcpAuthRouter: () => {
    const { Router } =
      require("express") as typeof import("express");
    const router = Router();
    router.get(
      "/.well-known/oauth-authorization-server",
      (_req: Request, res: Response) => {
        res.json({
          issuer: "https://identity.freelo.io",
          authorization_endpoint: "https://identity.freelo.io/authorize",
          token_endpoint: "https://identity.freelo.io/oauth/token",
          revocation_endpoint: "https://identity.freelo.io/oauth/revoke",
        });
      },
    );
    router.get(
      "/.well-known/oauth-protected-resource",
      (_req: Request, res: Response) => {
        res.json({
          resource: "https://mcp.freelo.io",
          authorization_servers: ["https://identity.freelo.io"],
          scopes_supported: [
            "read",
            "write",
            "projects",
            "tasks",
            "users",
            "profile",
          ],
        });
      },
    );
    return router;
  },
  getOAuthProtectedResourceMetadataUrl: (url: URL) =>
    `${url.origin}/.well-known/oauth-protected-resource`,
}));

import request from "supertest";
import { createApp } from "../../src/server-http.js";
import {
  disableTransportOnCloseCallbacks,
  MCP_STREAMABLE_HTTP_ACCEPT,
  parseJsonRpcResponse,
} from "../helpers/mcp-http.js";

describe("HTTP Transport", () => {
  let app: ReturnType<typeof createApp>["app"];
  let sessionManager: ReturnType<typeof createApp>["sessionManager"];

  beforeAll(() => {
    // Close MSW so supertest's local HTTP requests are not intercepted
    mockServer.close();

    const result = createApp();
    app = result.app;
    sessionManager = result.sessionManager;
  });

  afterAll(async () => {
    sessionManager.stopCleanup();
    // closeAll() owns teardown in this test, so prevent transport callbacks
    // from re-entering the session manager while the harness is shutting down.
    disableTransportOnCloseCallbacks(sessionManager);
    await sessionManager.closeAll();

    // Restart MSW for subsequent test files
    mockServer.listen({ onUnhandledRequest: "error" });
  });

  describe("Health check", () => {
    it("returns 200 with status info", async () => {
      const res = await request(app).get("/health").expect(200);

      expect(res.body.status).toBe("ok");
      expect(res.body.version).toBe("2.0.0");
      expect(res.body.uptime).toBeTypeOf("number");
      expect(res.body.sessions).toBeTypeOf("number");
      expect(res.body.timestamp).toBeDefined();
    });

    it("does not require authentication", async () => {
      await request(app).get("/health").expect(200);
    });
  });

  describe("OAuth metadata", () => {
    it("returns OAuth authorization server metadata", async () => {
      const res = await request(app)
        .get("/.well-known/oauth-authorization-server")
        .expect(200);

      expect(res.body.issuer).toBe("https://identity.freelo.io");
      expect(res.body.authorization_endpoint).toBeDefined();
      expect(res.body.token_endpoint).toBeDefined();
    });

    it("returns OAuth protected resource metadata", async () => {
      const res = await request(app)
        .get("/.well-known/oauth-protected-resource")
        .expect(200);

      expect(res.body.resource).toBe("https://mcp.freelo.io");
      expect(res.body.scopes_supported).toBeInstanceOf(Array);
    });
  });

  describe("MCP endpoint authentication", () => {
    it("returns 401 without Bearer token", async () => {
      await request(app).post("/mcp").expect(401);
    });

    it("returns 401 with invalid auth scheme", async () => {
      await request(app)
        .post("/mcp")
        .set("Authorization", "Basic dGVzdDp0ZXN0")
        .expect(401);
    });
  });

  describe("MCP endpoint with valid auth", () => {
    it("initializes a Streamable HTTP session with valid Bearer token", async () => {
      const res = await request(app)
        .post("/mcp")
        .set("Authorization", "Bearer test-token")
        .set("Accept", MCP_STREAMABLE_HTTP_ACCEPT)
        .set("Content-Type", "application/json")
        .send({
          jsonrpc: "2.0",
          id: 1,
          method: "initialize",
          params: {
            protocolVersion: "2025-03-26",
            capabilities: {},
            clientInfo: { name: "test-client", version: "1.0.0" },
          },
        });

      expect(res.status).toBe(200);
      expect(res.headers["mcp-session-id"]).toEqual(expect.any(String));

      const jsonRpc = parseJsonRpcResponse(res);
      expect(jsonRpc).toMatchObject({
        jsonrpc: "2.0",
        id: 1,
        result: expect.objectContaining({
          protocolVersion: expect.any(String),
          serverInfo: expect.objectContaining({
            name: expect.any(String),
            version: expect.any(String),
          }),
        }),
      });
    });

    it("returns 404 for non-existent session", async () => {
      const res = await request(app)
        .post("/mcp")
        .set("Authorization", "Bearer test-token")
        .set("Mcp-Session-Id", "non-existent-session-id")
        .set("Content-Type", "application/json")
        .send({
          jsonrpc: "2.0",
          id: 1,
          method: "tools/list",
          params: {},
        });

      expect(res.status).toBe(404);
      expect(res.body.error).toBe("Session not found");
    });
  });

  describe("CORS", () => {
    it("returns CORS headers", async () => {
      const res = await request(app)
        .options("/mcp")
        .set("Origin", "https://example.com")
        .set("Access-Control-Request-Method", "POST");

      expect(res.headers["access-control-allow-origin"]).toBeDefined();
    });

    it("exposes Mcp-Session-Id header", async () => {
      const res = await request(app)
        .options("/mcp")
        .set("Origin", "https://example.com")
        .set("Access-Control-Request-Method", "POST");

      expect(res.headers["access-control-expose-headers"]).toContain(
        "Mcp-Session-Id",
      );
    });
  });

  describe("Error handling", () => {
    it("does not leak stack trace in production mode", async () => {
      const originalEnv = process.env["NODE_ENV"];
      process.env["NODE_ENV"] = "production";

      const res = await request(app)
        .post("/mcp")
        .set("Authorization", "Bearer test-token")
        .set("Content-Type", "application/json")
        .send("not valid json{{{");

      process.env["NODE_ENV"] = originalEnv;

      if (res.status === 500) {
        expect(res.body.error).toBe("internal_server_error");
        expect(res.body.stack).toBeUndefined();
      }
    });
  });

  describe("Unsupported methods", () => {
    it("GET /mcp without session returns appropriate status", async () => {
      const res = await request(app)
        .get("/mcp")
        .set("Authorization", "Bearer test-token");

      expect([400, 404, 405, 406]).toContain(res.status);
    });
  });
});
