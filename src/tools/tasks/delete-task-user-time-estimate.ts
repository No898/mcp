import { z } from "zod";
import type { ToolDefinition } from "../types.js";

const inputSchema = z.object({
  task_id: z.number().int().positive().describe("The task ID"),
  user_id: z.number().int().positive().describe("The user ID"),
});

export const deleteTaskUserTimeEstimateTool: ToolDefinition<typeof inputSchema> = {
  name: "delete_task_user_time_estimate",
  description: "Remove a user's time estimate from a task.",
  inputSchema,
  annotations: {
    destructiveHint: true,
  },
  handler: async (args, client) => {
    await client.delete(
      `/task/${args.task_id}/user/${args.user_id}/time-estimate`
    );
    return { success: true, message: "User time estimate removed" };
  },
};
