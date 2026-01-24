import { z } from "zod";
import type { ToolDefinition } from "../types.js";

const inputSchema = z.object({
  task_id: z.number().int().positive().describe("The task ID"),
});

export const deleteTaskPublicLinkTool: ToolDefinition<typeof inputSchema> = {
  name: "delete_task_public_link",
  description: "Remove the public link from a task, revoking external access.",
  inputSchema,
  annotations: {
    destructiveHint: true,
  },
  handler: async (args, client) => {
    await client.delete(`/task/${args.task_id}/public-link`);
    return { success: true, message: "Public link removed" };
  },
};
