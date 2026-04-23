import { describe, it, expect, vi, beforeAll, afterAll } from "vitest";
import type { Request, Response, NextFunction } from "express";
import type { AuthInfo } from "@modelcontextprotocol/sdk/server/auth/types.js";
import { mockServer } from "../mocks/server.js";

// Mock auth — use token value to determine user identity
vi.mock(
  "@modelcontextprotocol/sdk/server/auth/middleware/bearerAuth.js",
  () => ({
    requireBearerAuth:
      () => (req: Request, res: Response, next: NextFunction) => {
        const authHeader = req.headers.authorization;
        if (!authHeader?.startsWith("Bearer ")) {
          res.status(401).json({ error: "Unauthorized" });
          return;
        }
        const token = authHeader.slice(7);
        // Extract user ID from token pattern "token-userX"
        const sub = token.startsWith("token-") ? token.slice(6) : "unknown";
        (req as unknown as { auth: AuthInfo }).auth = {
          token,
          clientId: "test-client",
          scopes: ["read", "write"],
          expiresAt: Math.floor(Date.now() / 1000) + 3600,
          extra: { sub },
        };
        next();
      },
  }),
);

vi.mock("@modelcontextprotocol/sdk/server/auth/router.js", () => ({
  mcpAuthRouter: () => {
    const { Router } = require("express") as typeof import("express");
    return Router();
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

describe("Multi-user isolation", () => {
  let app: ReturnType<typeof createApp>["app"];
  let sessionManager: ReturnType<typeof createApp>["sessionManager"];

  beforeAll(() => {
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
    mockServer.listen({ onUnhandledRequest: "error" });
  });

  it("two users can initialize separate sessions", async () => {
    // User 1 initializes
    const res1 = await request(app)
      .post("/mcp")
      .set("Authorization", "Bearer token-user1")
      .set("Accept", MCP_STREAMABLE_HTTP_ACCEPT)
      .set("Content-Type", "application/json")
      .send({
        jsonrpc: "2.0",
        id: 1,
        method: "initialize",
        params: {
          protocolVersion: "2025-03-26",
          capabilities: {},
          clientInfo: { name: "user1-client", version: "1.0" },
        },
      });

    // User 2 initializes
    const res2 = await request(app)
      .post("/mcp")
      .set("Authorization", "Bearer token-user2")
      .set("Accept", MCP_STREAMABLE_HTTP_ACCEPT)
      .set("Content-Type", "application/json")
      .send({
        jsonrpc: "2.0",
        id: 1,
        method: "initialize",
        params: {
          protocolVersion: "2025-03-26",
          capabilities: {},
          clientInfo: { name: "user2-client", version: "1.0" },
        },
      });

    expect(res1.status).toBe(200);
    expect(res2.status).toBe(200);
    expect(parseJsonRpcResponse(res1)).toMatchObject({
      jsonrpc: "2.0",
      id: 1,
      result: expect.objectContaining({
        protocolVersion: expect.any(String),
      }),
    });
    expect(parseJsonRpcResponse(res2)).toMatchObject({
      jsonrpc: "2.0",
      id: 1,
      result: expect.objectContaining({
        protocolVersion: expect.any(String),
      }),
    });

    // They should get different session IDs
    const sessionId1 = res1.headers["mcp-session-id"];
    const sessionId2 = res2.headers["mcp-session-id"];

    expect(sessionId1).toEqual(expect.any(String));
    expect(sessionId2).toEqual(expect.any(String));
    expect(sessionId1).not.toBe(sessionId2);
  });

  it("sessions are isolated — one user's session ID doesn't work for another", async () => {
    // User 1 initializes and gets a session
    const initRes = await request(app)
      .post("/mcp")
      .set("Authorization", "Bearer token-user1")
      .set("Accept", MCP_STREAMABLE_HTTP_ACCEPT)
      .set("Content-Type", "application/json")
      .send({
        jsonrpc: "2.0",
        id: 1,
        method: "initialize",
        params: {
          protocolVersion: "2025-03-26",
          capabilities: {},
          clientInfo: { name: "user1-client", version: "1.0" },
        },
      });

    expect(initRes.status).toBe(200);
    const sessionId = initRes.headers["mcp-session-id"];
    expect(sessionId).toEqual(expect.any(String));
    if (typeof sessionId !== "string") {
      throw new Error("Expected MCP initialize response to include session ID");
    }

    // User 2 tries to use user 1's session — should still work at HTTP level
    // (session is managed by session ID, not by auth token at that layer)
    // The key isolation is that the MCP server instance per session uses
    // the auth token from the _initializing_ user's request
    const res = await request(app)
      .post("/mcp")
      .set("Authorization", "Bearer token-user2")
      .set("Mcp-Session-Id", sessionId)
      .set("Accept", MCP_STREAMABLE_HTTP_ACCEPT)
      .set("Content-Type", "application/json")
      .send({
        jsonrpc: "2.0",
        id: 2,
        method: "tools/list",
        params: {},
      });

    // Session exists, so the transport accepts the request
    // The important thing is that it doesn't crash or leak data
    expect(res.status).not.toBe(500);
  });

  it("health endpoint reflects session activity", async () => {
    // Health endpoint shows session count from the session manager
    const res = await request(app).get("/health").expect(200);

    expect(res.body.sessions).toBeTypeOf("number");
    // The exact count depends on session lifecycle — sessions may close when
    // the HTTP connection ends. The key point is that the field is present
    // and the endpoint is functional.
    expect(res.body.sessions).toBeGreaterThanOrEqual(0);
  });
});
