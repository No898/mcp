import { z } from "zod";
import type { ToolDefinition } from "../types.js";

const inputSchema = z.object({
  task_id: z.number().int().positive().describe("The task ID to delete"),
});

export const deleteTaskTool: ToolDefinition<typeof inputSchema> = {
  name: "delete_task",
  description:
    "Permanently delete a task. This action cannot be undone. All associated data will be lost.",
  inputSchema,
  annotations: {
    destructiveHint: true,
  },
  handler: async (args, client) => {
    await client.delete(`/task/${args.task_id}`);
    return { success: true, message: `Task ${args.task_id} deleted` };
  },
};
