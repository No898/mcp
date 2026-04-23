import type { AuthInfo } from "@modelcontextprotocol/sdk/server/auth/types.js";
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import { FreeloHttpClient } from "../../src/client/http-client.js";
import { createServer, type ClientFactory } from "../../src/server.js";
import { SessionManager } from "../../src/server/session-manager.js";

interface WebStandardTransportAdapter {
  handleRequest(
    request: Request,
    options?: { authInfo?: AuthInfo; parsedBody?: unknown }
  ): Promise<Response>;
}

type StreamableHTTPServerTransportWithInternals =
  StreamableHTTPServerTransport & {
    _webStandardTransport: WebStandardTransportAdapter;
  };

export interface RealMcpSessionHarness {
  authInfo: AuthInfo;
  initResponse: Response;
  manager: SessionManager;
  server: McpServer;
  sessionId: string;
  transport: StreamableHTTPServerTransport;
  sendJsonRpc: (
    body: Record<string, unknown>,
    options?: { authInfo?: AuthInfo; method?: "POST" | "DELETE" }
  ) => Promise<Response>;
}

export interface RealMcpSessionOptions {
  authInfo?: AuthInfo;
  clientFactory?: ClientFactory;
  manager?: SessionManager;
  sessionId?: string;
}

const defaultAuthInfo: AuthInfo = {
  token: "test-token",
  clientId: "test-client",
  scopes: ["read", "write"],
  expiresAt: Math.floor(Date.now() / 1000) + 3600,
  extra: { sub: "test-user" },
};

function getWebTransport(
  transport: StreamableHTTPServerTransport
): WebStandardTransportAdapter {
  return (transport as StreamableHTTPServerTransportWithInternals)
    ._webStandardTransport;
}

function createDefaultClientFactory(): ClientFactory {
  return () =>
    FreeloHttpClient.fromBearerToken(
      "test-token",
      "TestAgent/1.0",
      "https://api.freelo.io/v1"
    );
}

function createInitializeRequestBody(): Record<string, unknown> {
  return {
    jsonrpc: "2.0",
    id: 1,
    method: "initialize",
    params: {
      protocolVersion: "2025-03-26",
      capabilities: {},
      clientInfo: { name: "test-client", version: "1.0.0" },
    },
  };
}

function createMcpRequest(
  body: Record<string, unknown>,
  options: { method?: "POST" | "DELETE"; sessionId?: string } = {}
): Request {
  const headers = new Headers({
    "content-type": "application/json",
    accept: "application/json, text/event-stream",
  });
  if (options.sessionId) {
    headers.set("mcp-session-id", options.sessionId);
  }

  return new Request("http://localhost/mcp", {
    method: options.method ?? "POST",
    headers,
    body: JSON.stringify(body),
  });
}

export async function initializeRealMcpSession(
  options: RealMcpSessionOptions = {}
): Promise<RealMcpSessionHarness> {
  const authInfo = options.authInfo ?? defaultAuthInfo;
  const manager = options.manager ?? new SessionManager(1_800_000, 1000);
  const requestedSessionId = options.sessionId ?? "real-session-1";
  let server: McpServer;

  const transport = new StreamableHTTPServerTransport({
    sessionIdGenerator: () => requestedSessionId,
    onsessioninitialized: (id: string): void => {
      manager.createSession(id, transport, server);
    },
  });

  transport.onclose = (): void => {
    const id = transport.sessionId;
    if (id) {
      manager.closeSession(id);
    }
  };

  server = createServer(options.clientFactory ?? createDefaultClientFactory());
  await server.connect(transport);

  const webTransport = getWebTransport(transport);
  const initResponse = await webTransport.handleRequest(
    createMcpRequest(createInitializeRequestBody()),
    { authInfo }
  );
  const sessionId = transport.sessionId;

  if (!sessionId) {
    throw new Error("Expected transport to create a session ID");
  }

  return {
    authInfo,
    initResponse,
    manager,
    server,
    sessionId,
    transport,
    sendJsonRpc: (body, requestOptions = {}) =>
      webTransport.handleRequest(
        createMcpRequest(body, {
          method: requestOptions.method,
          sessionId,
        }),
        { authInfo: requestOptions.authInfo ?? authInfo }
      ),
  };
}
