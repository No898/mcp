import { z } from "zod";
import type { ToolDefinition } from "../types.js";

const inputSchema = z.object({
  project_id: z.number().int().positive().describe("The project ID"),
  tasklist_id: z.number().int().positive().describe("The tasklist ID"),
});

export const getAssignableWorkersTool: ToolDefinition<typeof inputSchema> = {
  name: "get_assignable_workers",
  description:
    "Get all workers that can be assigned to tasks in a specific tasklist.",
  inputSchema,
  annotations: {
    readOnlyHint: true,
  },
  handler: async (args, client) => {
    return client.get(
      `/project/${args.project_id}/tasklist/${args.tasklist_id}/assignable-workers`
    );
  },
};
