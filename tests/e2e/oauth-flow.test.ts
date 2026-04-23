/**
 * E2E OAuth flow tests.
 *
 * Tests the complete OAuth 2.0 authorization code flow with a mock identity
 * server. Because the real OAuth flow involves browser redirects and an
 * external identity provider, we test each step of the proxy individually
 * and verify the end-to-end contract.
 */

import { describe, it, expect, vi, beforeAll, afterAll } from "vitest";
import type { Request, Response, NextFunction } from "express";
import type { AuthInfo } from "@modelcontextprotocol/sdk/server/auth/types.js";
import { mockServer } from "../mocks/server.js";

// Track tokens issued by our mock token endpoint
const issuedTokens = new Map<
  string,
  { accessToken: string; refreshToken: string; userId: string }
>();

// Mock the auth modules with a simulated OAuth flow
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

        // Check if it's a valid "issued" token
        if (token.startsWith("access-")) {
          (req as unknown as { auth: AuthInfo }).auth = {
            token,
            clientId: "test-client",
            scopes: ["read", "write"],
            expiresAt: Math.floor(Date.now() / 1000) + 3600,
            extra: { sub: "user-1" },
          };
          next();
          return;
        }

        // Expired token simulation
        if (token === "expired-access-token") {
          res.status(401).json({ error: "Token expired" });
          return;
        }

        res.status(401).json({ error: "Invalid token" });
      },
  }),
);

vi.mock("@modelcontextprotocol/sdk/server/auth/router.js", () => ({
  mcpAuthRouter: () => {
    const { Router } = require("express") as typeof import("express");
    const router = Router();

    // Authorization endpoint — redirects to identity server
    router.get("/authorize", (req: Request, res: Response) => {
      const { client_id, redirect_uri, state, response_type } = req.query;

      if (response_type !== "code") {
        res.status(400).json({ error: "unsupported_response_type" });
        return;
      }

      // Simulate redirect to identity server's authorize endpoint
      // In a real flow, this would redirect to identity.freelo.io
      const code = `auth-code-${Date.now()}`;
      const redirectUrl = new URL(redirect_uri as string);
      redirectUrl.searchParams.set("code", code);
      if (state) redirectUrl.searchParams.set("state", state as string);

      res.redirect(302, redirectUrl.toString());
    });

    // Token endpoint — exchanges code for tokens or refreshes
    router.post(
      "/token",
      require("express").json(),
      (req: Request, res: Response) => {
        const { grant_type, code, refresh_token } = req.body;

        if (grant_type === "authorization_code" && code) {
          const accessToken = `access-${Date.now()}`;
          const newRefreshToken = `refresh-${Date.now()}`;
          issuedTokens.set(accessToken, {
            accessToken,
            refreshToken: newRefreshToken,
            userId: "user-1",
          });

          res.json({
            access_token: accessToken,
            refresh_token: newRefreshToken,
            token_type: "Bearer",
            expires_in: 3600,
            scope: "read write",
          });
          return;
        }

        if (grant_type === "refresh_token" && refresh_token) {
          // Find the token pair by refresh token
          const entry = [...issuedTokens.values()].find(
            (e) => e.refreshToken === refresh_token,
          );

          if (!entry) {
            res.status(400).json({ error: "invalid_grant" });
            return;
          }

          const newAccessToken = `access-${Date.now()}`;
          const newRefreshToken = `refresh-${Date.now()}`;
          issuedTokens.set(newAccessToken, {
            accessToken: newAccessToken,
            refreshToken: newRefreshToken,
            userId: entry.userId,
          });

          res.json({
            access_token: newAccessToken,
            refresh_token: newRefreshToken,
            token_type: "Bearer",
            expires_in: 3600,
            scope: "read write",
          });
          return;
        }

        res.status(400).json({ error: "unsupported_grant_type" });
      },
    );

    // Revocation endpoint
    router.post(
      "/revoke",
      require("express").json(),
      (req: Request, res: Response) => {
        const { token } = req.body;
        issuedTokens.delete(token);
        res.status(200).json({});
      },
    );

    // OAuth metadata endpoints
    router.get(
      "/.well-known/oauth-authorization-server",
      (_req: Request, res: Response) => {
        res.json({
          issuer: "https://identity.freelo.io",
          authorization_endpoint: "https://mcp.freelo.io/authorize",
          token_endpoint: "https://mcp.freelo.io/token",
          revocation_endpoint: "https://mcp.freelo.io/revoke",
          response_types_supported: ["code"],
          grant_types_supported: [
            "authorization_code",
            "refresh_token",
          ],
          scopes_supported: ["read", "write", "projects", "tasks"],
        });
      },
    );
    router.get(
      "/.well-known/oauth-protected-resource",
      (_req: Request, res: Response) => {
        res.json({
          resource: "https://mcp.freelo.io",
          authorization_servers: ["https://identity.freelo.io"],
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

describe("E2E OAuth Flow", () => {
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

  it("Step 1: GET /authorize redirects with auth code", async () => {
    const res = await request(app)
      .get("/authorize")
      .query({
        client_id: "test-client",
        redirect_uri: "http://localhost:3000/callback",
        response_type: "code",
        state: "random-state-123",
      });

    expect(res.status).toBe(302);
    const location = new URL(res.headers.location);
    expect(location.searchParams.get("code")).toBeDefined();
    expect(location.searchParams.get("state")).toBe("random-state-123");
  });

  it("Step 2: POST /token exchanges auth code for tokens", async () => {
    // First get an auth code
    const authorizeRes = await request(app)
      .get("/authorize")
      .query({
        client_id: "test-client",
        redirect_uri: "http://localhost:3000/callback",
        response_type: "code",
        state: "test-state",
      });

    const location = new URL(authorizeRes.headers.location);
    const code = location.searchParams.get("code")!;

    // Exchange code for tokens
    const tokenRes = await request(app)
      .post("/token")
      .set("Content-Type", "application/json")
      .send({
        grant_type: "authorization_code",
        code,
        redirect_uri: "http://localhost:3000/callback",
        client_id: "test-client",
      });

    expect(tokenRes.status).toBe(200);
    expect(tokenRes.body.access_token).toBeDefined();
    expect(tokenRes.body.refresh_token).toBeDefined();
    expect(tokenRes.body.token_type).toBe("Bearer");
    expect(tokenRes.body.expires_in).toBe(3600);
  });

  it("Step 3: POST /mcp with access token executes successfully", async () => {
    // Get tokens
    const authorizeRes = await request(app)
      .get("/authorize")
      .query({
        client_id: "test-client",
        redirect_uri: "http://localhost:3000/callback",
        response_type: "code",
      });

    const code = new URL(authorizeRes.headers.location).searchParams.get(
      "code",
    )!;

    const tokenRes = await request(app)
      .post("/token")
      .set("Content-Type", "application/json")
      .send({ grant_type: "authorization_code", code });

    const accessToken = tokenRes.body.access_token;

    // Use access token to call MCP endpoint
    const mcpRes = await request(app)
      .post("/mcp")
      .set("Authorization", `Bearer ${accessToken}`)
      .set("Accept", MCP_STREAMABLE_HTTP_ACCEPT)
      .set("Content-Type", "application/json")
      .send({
        jsonrpc: "2.0",
        id: 1,
        method: "initialize",
        params: {
          protocolVersion: "2025-03-26",
          capabilities: {},
          clientInfo: { name: "e2e-test", version: "1.0" },
        },
      });

    expect(mcpRes.status).toBe(200);
    expect(mcpRes.headers["mcp-session-id"]).toEqual(expect.any(String));
    expect(parseJsonRpcResponse(mcpRes)).toMatchObject({
      jsonrpc: "2.0",
      id: 1,
      result: expect.objectContaining({
        protocolVersion: expect.any(String),
      }),
    });
  });

  it("Step 4: POST /token with refresh token issues new access token", async () => {
    // Get initial tokens
    const authorizeRes = await request(app)
      .get("/authorize")
      .query({
        client_id: "test-client",
        redirect_uri: "http://localhost:3000/callback",
        response_type: "code",
      });

    const code = new URL(authorizeRes.headers.location).searchParams.get(
      "code",
    )!;

    const tokenRes = await request(app)
      .post("/token")
      .set("Content-Type", "application/json")
      .send({ grant_type: "authorization_code", code });

    const refreshToken = tokenRes.body.refresh_token;

    // Wait a moment so the new token has a different timestamp
    await new Promise((r) => setTimeout(r, 10));

    // Refresh the token
    const refreshRes = await request(app)
      .post("/token")
      .set("Content-Type", "application/json")
      .send({
        grant_type: "refresh_token",
        refresh_token: refreshToken,
      });

    expect(refreshRes.status).toBe(200);
    expect(refreshRes.body.access_token).toBeDefined();
    expect(refreshRes.body.refresh_token).toBeDefined();
    // New token should be different from original
    expect(refreshRes.body.access_token).not.toBe(
      tokenRes.body.access_token,
    );
  });

  it("Step 5: New access token from refresh works for MCP", async () => {
    // Get initial tokens
    const authorizeRes = await request(app)
      .get("/authorize")
      .query({
        client_id: "test-client",
        redirect_uri: "http://localhost:3000/callback",
        response_type: "code",
      });

    const code = new URL(authorizeRes.headers.location).searchParams.get(
      "code",
    )!;

    const tokenRes = await request(app)
      .post("/token")
      .set("Content-Type", "application/json")
      .send({ grant_type: "authorization_code", code });

    // Refresh
    await new Promise((r) => setTimeout(r, 10));
    const refreshRes = await request(app)
      .post("/token")
      .set("Content-Type", "application/json")
      .send({
        grant_type: "refresh_token",
        refresh_token: tokenRes.body.refresh_token,
      });

    const newAccessToken = refreshRes.body.access_token;

    // Use new token for MCP
    const mcpRes = await request(app)
      .post("/mcp")
      .set("Authorization", `Bearer ${newAccessToken}`)
      .set("Accept", MCP_STREAMABLE_HTTP_ACCEPT)
      .set("Content-Type", "application/json")
      .send({
        jsonrpc: "2.0",
        id: 1,
        method: "initialize",
        params: {
          protocolVersion: "2025-03-26",
          capabilities: {},
          clientInfo: { name: "e2e-refresh", version: "1.0" },
        },
      });

    expect(mcpRes.status).toBe(200);
    expect(mcpRes.headers["mcp-session-id"]).toEqual(expect.any(String));
    expect(parseJsonRpcResponse(mcpRes)).toMatchObject({
      jsonrpc: "2.0",
      id: 1,
      result: expect.objectContaining({
        protocolVersion: expect.any(String),
      }),
    });
  });

  it("Metadata endpoints return correct OAuth discovery data", async () => {
    const asRes = await request(app)
      .get("/.well-known/oauth-authorization-server")
      .expect(200);

    expect(asRes.body.issuer).toBe("https://identity.freelo.io");
    expect(asRes.body.response_types_supported).toContain("code");
    expect(asRes.body.grant_types_supported).toContain("authorization_code");
    expect(asRes.body.grant_types_supported).toContain("refresh_token");

    const rsRes = await request(app)
      .get("/.well-known/oauth-protected-resource")
      .expect(200);

    expect(rsRes.body.resource).toBe("https://mcp.freelo.io");
  });

  it("Invalid refresh token is rejected", async () => {
    const res = await request(app)
      .post("/token")
      .set("Content-Type", "application/json")
      .send({
        grant_type: "refresh_token",
        refresh_token: "invalid-refresh-token",
      });

    expect(res.status).toBe(400);
    expect(res.body.error).toBe("invalid_grant");
  });

  it("Unsupported grant type is rejected", async () => {
    const res = await request(app)
      .post("/token")
      .set("Content-Type", "application/json")
      .send({ grant_type: "client_credentials" });

    expect(res.status).toBe(400);
    expect(res.body.error).toBe("unsupported_grant_type");
  });
});
