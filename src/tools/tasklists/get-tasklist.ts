import { z } from "zod";
import type { ToolDefinition } from "../types.js";

const inputSchema = z.object({
  tasklist_id: z.number().int().positive().describe("The tasklist ID"),
});

export const getTasklistTool: ToolDefinition<typeof inputSchema> = {
  name: "get_tasklist",
  description: "Get details of a specific tasklist by ID.",
  inputSchema,
  annotations: {
    readOnlyHint: true,
  },
  handler: async (args, client) => {
    return client.get(`/tasklist/${args.tasklist_id}`);
  },
};
