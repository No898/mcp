export const VERSION = "2.0.0";

export type Transport = "stdio" | "http";

export interface Config {
  transport: Transport;
  // Stdio-only auth (required when transport === "stdio")
  email: string;
  apiKey: string;
  // Shared
  userAgent: string;
  baseUrl: string;
  // HTTP transport
  httpPort: number;
  httpHost: string;
  oauthServerUrl: string;
  resourceUrl: string;
  // Session management
  sessionIdleTimeout: number;
  maxSessions: number;
  // Rate limiting
  rateLimitWindow: number;
  rateLimitMax: number;
  // Graceful shutdown
  shutdownTimeout: number;
}

function getEnvVar(name: string, defaultValue?: string): string {
  const value = process.env[name];
  if (!value && defaultValue === undefined) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value ?? defaultValue!;
}

function getTransport(): Transport {
  const value = process.env["MCP_TRANSPORT"] ?? "stdio";
  if (value !== "stdio" && value !== "http") {
    throw new Error(
      `Invalid MCP_TRANSPORT value: "${value}". Must be "stdio" or "http".`,
    );
  }
  return value;
}

const transport = getTransport();

export const config: Config = {
  transport,
  // email/apiKey throw only when actually accessed in stdio mode
  email:
    transport === "stdio"
      ? getEnvVar("FREELO_EMAIL")
      : (process.env["FREELO_EMAIL"] ?? ""),
  apiKey:
    transport === "stdio"
      ? getEnvVar("FREELO_API_KEY")
      : (process.env["FREELO_API_KEY"] ?? ""),
  userAgent: getEnvVar(
    "FREELO_USER_AGENT",
    "FreeloMCP/2.0 (freelo-mcp@example.com)",
  ),
  baseUrl: getEnvVar("FREELO_BASE_URL", "https://api.freelo.io/v1"),
  httpPort: parseInt(process.env["MCP_HTTP_PORT"] ?? "3000", 10),
  httpHost: getEnvVar("MCP_HTTP_HOST", "0.0.0.0"),
  oauthServerUrl: getEnvVar(
    "OAUTH_SERVER_URL",
    "https://identity.freelo.io",
  ),
  resourceUrl: getEnvVar("MCP_RESOURCE_URL", "https://mcp.freelo.io"),
  sessionIdleTimeout: parseInt(
    process.env["MCP_SESSION_IDLE_TIMEOUT"] ?? "1800000",
    10,
  ),
  maxSessions: parseInt(process.env["MCP_MAX_SESSIONS"] ?? "1000", 10),
  rateLimitWindow: parseInt(
    process.env["MCP_RATE_LIMIT_WINDOW"] ?? "60000",
    10,
  ),
  rateLimitMax: parseInt(process.env["MCP_RATE_LIMIT_MAX"] ?? "100", 10),
  shutdownTimeout: parseInt(
    process.env["MCP_SHUTDOWN_TIMEOUT"] ?? "10000",
    10,
  ),
};
