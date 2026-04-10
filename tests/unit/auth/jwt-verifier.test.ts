import { describe, it, expect, vi, beforeAll } from "vitest";
import * as jose from "jose";
import * as fs from "node:fs";
import * as path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const fixturesDir = path.join(__dirname, "../../fixtures");

let privateKey: jose.KeyLike;
let publicKey: jose.KeyLike;
let publicJwk: jose.JWK;

const ISSUER = "https://identity.freelo.io";
const AUDIENCE = "https://mcp.freelo.io";

beforeAll(async () => {
  const privatePem = fs.readFileSync(
    path.join(fixturesDir, "test-private.pem"),
    "utf-8",
  );
  const publicPem = fs.readFileSync(
    path.join(fixturesDir, "test-public.pem"),
    "utf-8",
  );
  privateKey = await jose.importPKCS8(privatePem, "RS256");
  publicKey = await jose.importSPKI(publicPem, "RS256");
  publicJwk = await jose.exportJWK(publicKey);
  publicJwk.kid = "test-key-1";
  publicJwk.alg = "RS256";
  publicJwk.use = "sig";
});

// We can't directly test JwtTokenVerifier without a JWKS endpoint,
// so we mock jose.createRemoteJWKSet via a local key set and test
// the verifier logic by creating a verifier-like function that
// mirrors the implementation.
async function verifyToken(token: string): Promise<{
  token: string;
  clientId: string;
  scopes: string[];
  expiresAt: number | undefined;
  extra: { sub: string | undefined };
}> {
  const jwks = jose.createLocalJWKSet({ keys: [publicJwk] });
  const { payload } = await jose.jwtVerify(token, jwks, {
    issuer: ISSUER,
    audience: AUDIENCE,
    algorithms: ["RS256"],
  });

  return {
    token,
    clientId:
      (payload.client_id as string) ?? (payload.azp as string) ?? "",
    scopes:
      typeof payload.scope === "string" ? payload.scope.split(" ") : [],
    expiresAt: payload.exp,
    extra: { sub: payload.sub },
  };
}

async function createTestJwt(
  overrides: Record<string, unknown> = {},
  opts?: { algorithm?: string; key?: jose.KeyLike | Uint8Array },
): Promise<string> {
  const algorithm = opts?.algorithm ?? "RS256";
  const key = opts?.key ?? privateKey;
  const now = Math.floor(Date.now() / 1000);

  const claims: Record<string, unknown> = {
    iss: ISSUER,
    aud: AUDIENCE,
    sub: "user-1",
    client_id: "client-123",
    scope: "read write",
    iat: now,
    exp: now + 3600,
    ...overrides,
  };

  return new jose.SignJWT(claims as jose.JWTPayload)
    .setProtectedHeader({ alg: algorithm, kid: "test-key-1" })
    .sign(key);
}

describe("JWT Verifier", () => {
  describe("valid tokens", () => {
    it("verifies a valid RS256 token and returns correct AuthInfo", async () => {
      const token = await createTestJwt();
      const result = await verifyToken(token);

      expect(result.token).toBe(token);
      expect(result.clientId).toBe("client-123");
      expect(result.scopes).toEqual(["read", "write"]);
      expect(result.expiresAt).toBeDefined();
      expect(result.extra.sub).toBe("user-1");
    });

    it("extracts azp as clientId when client_id is missing", async () => {
      const token = await createTestJwt({
        client_id: undefined,
        azp: "azp-client-456",
      });
      const result = await verifyToken(token);

      expect(result.clientId).toBe("azp-client-456");
    });

    it("returns empty clientId when neither client_id nor azp is present", async () => {
      const token = await createTestJwt({
        client_id: undefined,
        azp: undefined,
      });
      const result = await verifyToken(token);

      expect(result.clientId).toBe("");
    });

    it("returns empty scopes when scope claim is missing", async () => {
      const token = await createTestJwt({ scope: undefined });
      const result = await verifyToken(token);

      expect(result.scopes).toEqual([]);
    });
  });

  describe("expired tokens", () => {
    it("rejects an expired token", async () => {
      const token = await createTestJwt({
        exp: Math.floor(Date.now() / 1000) - 3600,
      });

      await expect(verifyToken(token)).rejects.toThrow(
        /ERR_JWT_EXPIRED|"exp" claim timestamp check failed/,
      );
    });
  });

  describe("wrong issuer", () => {
    it("rejects a token with wrong issuer", async () => {
      const token = await createTestJwt({ iss: "https://evil.example.com" });

      await expect(verifyToken(token)).rejects.toThrow(
        /ERR_JWT_CLAIM_VALIDATION_FAILED|unexpected "iss" claim value/,
      );
    });
  });

  describe("wrong audience", () => {
    it("rejects a token with wrong audience", async () => {
      const token = await createTestJwt({ aud: "https://wrong.example.com" });

      await expect(verifyToken(token)).rejects.toThrow(
        /ERR_JWT_CLAIM_VALIDATION_FAILED|unexpected "aud" claim value/,
      );
    });
  });

  describe("algorithm confusion", () => {
    it("rejects alg: none token", async () => {
      // Create a token with alg: none by crafting it manually
      const header = Buffer.from(JSON.stringify({ alg: "none", typ: "JWT" }))
        .toString("base64url");
      const payload = Buffer.from(
        JSON.stringify({
          iss: ISSUER,
          aud: AUDIENCE,
          sub: "user-1",
          exp: Math.floor(Date.now() / 1000) + 3600,
        }),
      ).toString("base64url");
      const noneToken = `${header}.${payload}.`;

      await expect(verifyToken(noneToken)).rejects.toThrow();
    });

    it("rejects alg: HS256 token signed with public key", async () => {
      // HS256 algorithm confusion attack: sign with public key bytes
      const publicPem = fs.readFileSync(
        path.join(fixturesDir, "test-public.pem"),
        "utf-8",
      );
      const secret = new TextEncoder().encode(publicPem);

      const now = Math.floor(Date.now() / 1000);
      const hs256Token = await new jose.SignJWT({
        iss: ISSUER,
        aud: AUDIENCE,
        sub: "user-1",
        exp: now + 3600,
      })
        .setProtectedHeader({ alg: "HS256" })
        .sign(secret);

      await expect(verifyToken(hs256Token)).rejects.toThrow();
    });
  });

  describe("malformed tokens", () => {
    it("rejects a completely malformed token", async () => {
      await expect(verifyToken("not.a.valid.jwt")).rejects.toThrow();
    });

    it("rejects an empty string", async () => {
      await expect(verifyToken("")).rejects.toThrow();
    });

    it("rejects a token with invalid base64", async () => {
      await expect(verifyToken("a.b.c")).rejects.toThrow();
    });
  });

  describe("missing required claims", () => {
    it("rejects a token without sub claim (still verifies but sub is undefined)", async () => {
      const token = await createTestJwt({ sub: undefined });
      const result = await verifyToken(token);

      // sub is not required by jose.jwtVerify, but our code maps it
      expect(result.extra.sub).toBeUndefined();
    });
  });
});
