import { z } from "zod";
import type { ToolDefinition } from "../types.js";

const inputSchema = z.object({
  project_id: z.number().int().positive().describe("The project ID"),
});

export const getProjectWorkersTool: ToolDefinition<typeof inputSchema> = {
  name: "get_project_workers",
  description: "Get all workers (team members) assigned to a project.",
  inputSchema,
  annotations: {
    readOnlyHint: true,
  },
  handler: async (args, client) => {
    return client.get(`/project/${args.project_id}/workers`);
  },
};
