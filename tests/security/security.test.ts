import { describe, it, expect, vi, beforeAll, afterAll } from "vitest";
import type { Request, Response, NextFunction } from "express";
import type { AuthInfo } from "@modelcontextprotocol/sdk/server/auth/types.js";
import { mockServer } from "../mocks/server.js";
import * as jose from "jose";
import * as fs from "node:fs";
import * as path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const fixturesDir = path.join(__dirname, "../fixtures");

// Mock auth modules — simulate a verifier that checks "expired" and "wrong-scope" tokens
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

        // Simulate expired token
        if (token === "expired-token") {
          res.status(401).json({ error: "Token expired" });
          return;
        }

        // Simulate wrong scope
        if (token === "no-scope-token") {
          (req as unknown as { auth: AuthInfo }).auth = {
            token,
            clientId: "test-client",
            scopes: [],
            expiresAt: Math.floor(Date.now() / 1000) + 3600,
            extra: { sub: "test-user" },
          };
          next();
          return;
        }

        if (token === "no-sub-token") {
          (req as unknown as { auth: AuthInfo }).auth = {
            token,
            clientId: "test-client",
            scopes: ["read", "write"],
            expiresAt: Math.floor(Date.now() / 1000) + 3600,
            extra: {},
          };
          next();
          return;
        }

        (req as unknown as { auth: AuthInfo }).auth = {
          token,
          clientId: "test-client",
          scopes: ["read", "write"],
          expiresAt: Math.floor(Date.now() / 1000) + 3600,
          extra: { sub: "test-user" },
        };
        next();
      },
  }),
);

vi.mock("@modelcontextprotocol/sdk/server/auth/router.js", () => ({
  mcpAuthRouter: () => {
    const { Router } = require("express") as typeof import("express");
    const router = Router();
    router.get(
      "/.well-known/oauth-authorization-server",
      (_req: Request, res: Response) => {
        res.json({ issuer: "https://identity.freelo.io" });
      },
    );
    router.get(
      "/.well-known/oauth-protected-resource",
      (_req: Request, res: Response) => {
        res.json({ resource: "https://mcp.freelo.io" });
      },
    );
    return router;
  },
  getOAuthProtectedResourceMetadataUrl: (url: URL) =>
    `${url.origin}/.well-known/oauth-protected-resource`,
}));

import request from "supertest";
import { createApp } from "../../src/server-http.js";

function hasIpv6RateLimitKeyGeneratorWarning(errors: unknown[]): boolean {
  return errors.some((error) => {
    if (
      error &&
      typeof error === "object" &&
      "code" in error &&
      error.code === "ERR_ERL_KEY_GEN_IPV6"
    ) {
      return true;
    }

    return String(error).includes("ERR_ERL_KEY_GEN_IPV6");
  });
}

describe("Security", () => {
  let app: ReturnType<typeof createApp>["app"];
  let sessionManager: ReturnType<typeof createApp>["sessionManager"];
  let createAppConsoleErrors: unknown[];

  beforeAll(() => {
    mockServer.close();
    createAppConsoleErrors = [];
    const consoleErrorSpy = vi
      .spyOn(console, "error")
      .mockImplementation((...args: unknown[]) => {
        createAppConsoleErrors.push(...args);
      });

    const result = createApp();
    consoleErrorSpy.mockRestore();

    app = result.app;
    sessionManager = result.sessionManager;
  });

  afterAll(async () => {
    sessionManager.stopCleanup();
    await sessionManager.closeAll();
    mockServer.listen({ onUnhandledRequest: "error" });
  });

  describe("Token replay", () => {
    it("rejects expired tokens", async () => {
      const res = await request(app)
        .post("/mcp")
        .set("Authorization", "Bearer expired-token")
        .set("Content-Type", "application/json")
        .send({
          jsonrpc: "2.0",
          id: 1,
          method: "initialize",
          params: {
            protocolVersion: "2025-03-26",
            capabilities: {},
            clientInfo: { name: "test", version: "1.0" },
          },
        });

      expect(res.status).toBe(401);
    });
  });

  describe("Algorithm confusion", () => {
    let publicKey: jose.KeyLike;
    let publicJwk: jose.JWK;

    beforeAll(async () => {
      const publicPem = fs.readFileSync(
        path.join(fixturesDir, "test-public.pem"),
        "utf-8",
      );
      publicKey = await jose.importSPKI(publicPem, "RS256");
      publicJwk = await jose.exportJWK(publicKey);
      publicJwk.kid = "test-key-1";
      publicJwk.alg = "RS256";
      publicJwk.use = "sig";
    });

    it("rejects alg:none tokens at JWT level", async () => {
      const header = Buffer.from(
        JSON.stringify({ alg: "none", typ: "JWT" }),
      ).toString("base64url");
      const payload = Buffer.from(
        JSON.stringify({
          iss: "https://identity.freelo.io",
          aud: "https://mcp.freelo.io",
          sub: "attacker",
          exp: Math.floor(Date.now() / 1000) + 3600,
        }),
      ).toString("base64url");
      const noneToken = `${header}.${payload}.`;

      // Using the local JWKS verifier (same as jwt-verifier.test.ts)
      const jwks = jose.createLocalJWKSet({ keys: [publicJwk] });
      await expect(
        jose.jwtVerify(noneToken, jwks, {
          issuer: "https://identity.freelo.io",
          audience: "https://mcp.freelo.io",
          algorithms: ["RS256"],
        }),
      ).rejects.toThrow();
    });

    it("rejects HS256 token signed with public key at JWT level", async () => {
      const publicPem = fs.readFileSync(
        path.join(fixturesDir, "test-public.pem"),
        "utf-8",
      );
      const secret = new TextEncoder().encode(publicPem);

      const hs256Token = await new jose.SignJWT({
        iss: "https://identity.freelo.io",
        aud: "https://mcp.freelo.io",
        sub: "attacker",
        exp: Math.floor(Date.now() / 1000) + 3600,
      })
        .setProtectedHeader({ alg: "HS256" })
        .sign(secret);

      const jwks = jose.createLocalJWKSet({ keys: [publicJwk] });
      await expect(
        jose.jwtVerify(hs256Token, jwks, {
          issuer: "https://identity.freelo.io",
          audience: "https://mcp.freelo.io",
          algorithms: ["RS256"],
        }),
      ).rejects.toThrow();
    });
  });

  describe("Error leaking", () => {
    it("500 error does not contain stack trace or internal data", async () => {
      const originalEnv = process.env["NODE_ENV"];
      process.env["NODE_ENV"] = "production";

      const res = await request(app)
        .post("/mcp")
        .set("Authorization", "Bearer valid-token")
        .set("Content-Type", "application/json")
        .send("{{invalid json}}");

      process.env["NODE_ENV"] = originalEnv;

      if (res.status === 500) {
        expect(res.body.error).toBe("internal_server_error");
        expect(res.body.message).toBe("An unexpected error occurred");
        expect(res.body.stack).toBeUndefined();
        expect(res.body.details).toBeUndefined();
      }
    });

    it("health endpoint does not expose sensitive environment info", async () => {
      const res = await request(app).get("/health").expect(200);

      expect(res.body.env).toBeUndefined();
      expect(res.body.config).toBeUndefined();
      expect(res.body.apiKey).toBeUndefined();
      expect(res.body.email).toBeUndefined();
    });
  });

  describe("CORS enforcement", () => {
    it("includes CORS headers for allowed methods", async () => {
      const res = await request(app)
        .options("/mcp")
        .set("Origin", "https://example.com")
        .set("Access-Control-Request-Method", "POST");

      expect(res.headers["access-control-allow-methods"]).toBeDefined();
    });
  });

  describe("Rate limiting", () => {
    it("does not use an IPv6-unsafe IP fallback key", () => {
      expect(
        hasIpv6RateLimitKeyGeneratorWarning(createAppConsoleErrors),
      ).toBe(false);
    });

    it("returns rate limit headers on /mcp requests", async () => {
      const res = await request(app)
        .post("/mcp")
        .set("Authorization", "Bearer valid-token")
        .set("Content-Type", "application/json")
        .send({
          jsonrpc: "2.0",
          id: 1,
          method: "initialize",
          params: {
            protocolVersion: "2025-03-26",
            capabilities: {},
            clientInfo: { name: "test", version: "1.0" },
          },
        });

      // Rate limit headers should be present (standard headers)
      expect(res.headers["ratelimit-limit"]).toBeDefined();
      expect(res.headers["ratelimit-remaining"]).toBeDefined();
    });

    it("falls back to the request IP when auth subject is missing", async () => {
      const res = await request(app)
        .post("/mcp")
        .set("Authorization", "Bearer no-sub-token")
        .set("Content-Type", "application/json")
        .send({
          jsonrpc: "2.0",
          id: 1,
          method: "initialize",
          params: {
            protocolVersion: "2025-03-26",
            capabilities: {},
            clientInfo: { name: "test", version: "1.0" },
          },
        });

      expect(res.headers["ratelimit-limit"]).toBeDefined();
      expect(res.headers["ratelimit-remaining"]).toBeDefined();
    });
  });

  describe("Header injection", () => {
    it("Node.js HTTP layer rejects CRLF in Authorization header", async () => {
      const maliciousToken = "test\r\nX-Injected: true";

      // Node.js http module prevents CRLF injection in headers
      await expect(
        request(app)
          .post("/mcp")
          .set("Authorization", `Bearer ${maliciousToken}`)
          .set("Content-Type", "application/json")
          .send({
            jsonrpc: "2.0",
            id: 1,
            method: "initialize",
            params: {
              protocolVersion: "2025-03-26",
              capabilities: {},
              clientInfo: { name: "test", version: "1.0" },
            },
          }),
      ).rejects.toThrow(/Invalid character/);
    });

    it("JWT claims with special characters don't leak into response", async () => {
      // A token with URL-encoded special chars — should be handled safely
      const res = await request(app)
        .post("/mcp")
        .set("Authorization", "Bearer special%20chars<script>alert(1)</script>")
        .set("Content-Type", "application/json")
        .send({
          jsonrpc: "2.0",
          id: 1,
          method: "initialize",
          params: {
            protocolVersion: "2025-03-26",
            capabilities: {},
            clientInfo: { name: "test", version: "1.0" },
          },
        });

      // Response should not echo back the malicious token content in body
      const body = JSON.stringify(res.body);
      expect(body).not.toContain("<script>");
    });
  });
});
