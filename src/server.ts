import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { AuthInfo } from "@modelcontextprotocol/sdk/server/auth/types.js";
import { allTools, createToolResult, createErrorResult } from "./tools/index.js";
import type { FreeloHttpClient } from "./client/http-client.js";
import { VERSION } from "./config.js";
import { FreeloApiError } from "./utils/errors.js";

export type ClientFactory = (authInfo?: AuthInfo) => FreeloHttpClient;

function registerTools(server: McpServer, clientFactory: ClientFactory): void {
  for (const tool of allTools) {
    server.registerTool(
      tool.name,
      {
        description: tool.description,
        inputSchema: tool.inputSchema,
        ...tool.annotations,
      },
      async (args, extra) => {
        try {
          const client = clientFactory(extra.authInfo);
          const result = await tool.handler(args, client);
          return createToolResult(result);
        } catch (error) {
          if (error instanceof FreeloApiError) {
            return createErrorResult(error);
          }
          throw error;
        }
      },
    );
  }
}

export function createServer(clientFactory: ClientFactory): McpServer {
  const server = new McpServer({
    name: "freelo-mcp",
    version: VERSION,
  });

  registerTools(server, clientFactory);

  return server;
}
