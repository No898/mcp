import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { allTools, createToolResult, createErrorResult } from "./tools/index.js";
import { FreeloHttpClient } from "./client/http-client.js";
import { FreeloApiError } from "./utils/errors.js";
import { logger } from "./utils/logger.js";

/**
 * Register all tools with the MCP server
 */
function registerTools(server: McpServer, client: FreeloHttpClient): void {
  for (const tool of allTools) {
    server.registerTool(
      tool.name,
      {
        description: tool.description,
        inputSchema: tool.inputSchema,
        ...tool.annotations,
      },
      async (args) => {
        try {
          const result = await tool.handler(args, client);
          return createToolResult(result);
        } catch (error) {
          if (error instanceof FreeloApiError) {
            return createErrorResult(error);
          }
          throw error;
        }
      }
    );
  }
}

/**
 * Create and configure the MCP server
 */
export function createServer(client: FreeloHttpClient): McpServer {
  const server = new McpServer({
    name: "freelo-mcp",
    version: "1.0.0",
  });

  registerTools(server, client);

  return server;
}

/**
 * Start the MCP server with stdio transport
 */
export async function startServer(): Promise<void> {
  const client = new FreeloHttpClient();
  const server = createServer(client);

  const transport = new StdioServerTransport();
  await server.connect(transport);

  logger.info("Freelo MCP server started", { toolCount: allTools.length });
}
