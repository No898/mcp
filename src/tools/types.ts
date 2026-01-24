import { z } from "zod";
import type { FreeloHttpClient } from "../client/http-client.js";
import type { ToolAnnotations } from "@modelcontextprotocol/sdk/types.js";

/**
 * Tool definition structure for registering MCP tools.
 */
export interface ToolDefinition<T extends z.ZodTypeAny = z.ZodTypeAny> {
  name: string;
  description: string;
  inputSchema: T;
  annotations?: ToolAnnotations;
  handler: (
    args: z.infer<T>,
    client: FreeloHttpClient
  ) => Promise<unknown>;
}

/**
 * Result returned from tool execution - matches MCP SDK CallToolResult
 */
export interface ToolResult {
  [key: string]: unknown;
  content: Array<{
    type: "text";
    text: string;
  }>;
  isError?: boolean;
}

/**
 * Create a successful tool result
 */
export function createToolResult(data: unknown): ToolResult {
  return {
    content: [
      {
        type: "text",
        text: JSON.stringify(data, null, 2),
      },
    ],
  };
}

/**
 * Create an error tool result
 */
export function createErrorResult(error: unknown): ToolResult {
  const message = error instanceof Error ? error.message : String(error);
  return {
    content: [
      {
        type: "text",
        text: `Error: ${message}`,
      },
    ],
    isError: true,
  };
}
