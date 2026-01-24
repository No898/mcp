import { z } from "zod";
import type { ToolDefinition } from "../types.js";

const inputSchema = z.object({
  project_id: z.number().int().positive().describe("The project ID"),
  name: z.string().min(1).describe("Tasklist name"),
});

export const createTasklistTool: ToolDefinition<typeof inputSchema> = {
  name: "create_tasklist",
  description: "Create a new tasklist in a project.",
  inputSchema,
  annotations: {
    idempotentHint: false,
  },
  handler: async (args, client) => {
    return client.post(`/project/${args.project_id}/tasklists`, {
      name: args.name,
    });
  },
};
