import { z } from "zod";
import type { ToolDefinition } from "../types.js";

const inputSchema = z.object({
  project_id: z.number().int().positive().describe("The project ID"),
});

export const getProjectTasklistsTool: ToolDefinition<typeof inputSchema> = {
  name: "get_project_tasklists",
  description: "Get all tasklists in a specific project.",
  inputSchema,
  annotations: {
    readOnlyHint: true,
  },
  handler: async (args, client) => {
    return client.get(`/project/${args.project_id}/tasklists`);
  },
};
