import { z } from "zod";
import type { ToolDefinition } from "../types.js";

const inputSchema = z.object({
  task_id: z.number().int().positive().describe("The task ID"),
});

export const deleteTaskReminderTool: ToolDefinition<typeof inputSchema> = {
  name: "delete_task_reminder",
  description: "Remove the reminder from a task.",
  inputSchema,
  annotations: {
    destructiveHint: true,
  },
  handler: async (args, client) => {
    await client.delete(`/task/${args.task_id}/reminder`);
    return { success: true, message: "Task reminder removed" };
  },
};
