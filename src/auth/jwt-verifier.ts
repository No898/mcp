import * as jose from "jose";
import type { OAuthTokenVerifier } from "@modelcontextprotocol/sdk/server/auth/provider.js";
import type { AuthInfo } from "@modelcontextprotocol/sdk/server/auth/types.js";
import { config } from "../config.js";

let jwks: ReturnType<typeof jose.createRemoteJWKSet> | undefined;

function getJWKS(): ReturnType<typeof jose.createRemoteJWKSet> {
  if (!jwks) {
    const jwksUrl = new URL(
      "/.well-known/jwks.json",
      config.oauthServerUrl,
    );
    jwks = jose.createRemoteJWKSet(jwksUrl);
  }
  return jwks;
}

export class JwtTokenVerifier implements OAuthTokenVerifier {
  private readonly issuer: string;
  private readonly audience: string;

  constructor(issuer: string, audience: string) {
    this.issuer = issuer;
    this.audience = audience;
  }

  async verifyAccessToken(token: string): Promise<AuthInfo> {
    const { payload } = await jose.jwtVerify(token, getJWKS(), {
      issuer: this.issuer,
      audience: this.audience,
      algorithms: ["RS256"],
    });

    return {
      token,
      clientId: (payload.client_id as string) ?? (payload.azp as string) ?? "",
      scopes: typeof payload.scope === "string" ? payload.scope.split(" ") : [],
      expiresAt: payload.exp,
      extra: { sub: payload.sub },
    };
  }
}
