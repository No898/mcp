import { z } from "zod";
import type { ToolDefinition } from "../types.js";

const inputSchema = z.object({
  project_id: z.number().int().positive().describe("The project ID"),
});

export const getProjectTool: ToolDefinition<typeof inputSchema> = {
  name: "get_project",
  description:
    "Get details of a specific project by ID, including tasklists and workers.",
  inputSchema,
  annotations: {
    readOnlyHint: true,
  },
  handler: async (args, client) => {
    return client.get(`/project/${args.project_id}`);
  },
};
