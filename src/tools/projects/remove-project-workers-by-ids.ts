import { z } from "zod";
import type { ToolDefinition } from "../types.js";

const inputSchema = z.object({
  project_id: z.number().int().positive().describe("The project ID"),
  user_ids: z
    .array(z.number().int().positive())
    .min(1)
    .describe("Array of user IDs to remove from the project"),
});

export const removeProjectWorkersByIdsTool: ToolDefinition<typeof inputSchema> = {
  name: "remove_project_workers_by_ids",
  description: "Remove workers from a project by their user IDs.",
  inputSchema,
  annotations: {
    destructiveHint: true,
  },
  handler: async (args, client) => {
    return client.post(`/project/${args.project_id}/remove-workers/by-ids`, {
      users_ids: args.user_ids,
    });
  },
};
