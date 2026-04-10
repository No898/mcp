import { ProxyOAuthServerProvider } from "@modelcontextprotocol/sdk/server/auth/providers/proxyProvider.js";
import type { OAuthClientInformationFull } from "@modelcontextprotocol/sdk/shared/auth.js";
import type { AuthInfo } from "@modelcontextprotocol/sdk/server/auth/types.js";
import { JwtTokenVerifier } from "./jwt-verifier.js";
import { config } from "../config.js";

const jwtVerifier = new JwtTokenVerifier(
  config.oauthServerUrl,
  config.resourceUrl,
);

export const oauthProvider = new ProxyOAuthServerProvider({
  endpoints: {
    authorizationUrl: `${config.oauthServerUrl}/authorize`,
    tokenUrl: `${config.oauthServerUrl}/oauth/token`,
    revocationUrl: `${config.oauthServerUrl}/oauth/revoke`,
  },
  verifyAccessToken: (token: string): Promise<AuthInfo> => jwtVerifier.verifyAccessToken(token),
  getClient: async (clientId: string): Promise<OAuthClientInformationFull | undefined> => {
    // Dynamic client registration is handled by the proxy —
    // return a minimal client object so the SDK accepts it.
    return {
      client_id: clientId,
      redirect_uris: [],
    } as OAuthClientInformationFull;
  },
});

export { jwtVerifier };
