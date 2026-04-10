import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { createServer } from "./server.js";
import { FreeloHttpClient } from "./client/http-client.js";
import { config } from "./config.js";
import { allTools } from "./tools/index.js";
import { logger } from "./utils/logger.js";

export async function startStdioServer(): Promise<void> {
  const client = FreeloHttpClient.fromBasicAuth(
    config.email,
    config.apiKey,
    config.userAgent,
    config.baseUrl,
  );
  const clientFactory = (): FreeloHttpClient => client;
  const server = createServer(clientFactory);

  const transport = new StdioServerTransport();
  await server.connect(transport);

  logger.info("Freelo MCP server started (stdio)", {
    toolCount: allTools.length,
  });
}
