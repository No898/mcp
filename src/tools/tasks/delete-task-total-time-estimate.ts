import { z } from "zod";
import type { ToolDefinition } from "../types.js";

const inputSchema = z.object({
  task_id: z.number().int().positive().describe("The task ID"),
});

export const deleteTaskTotalTimeEstimateTool: ToolDefinition<typeof inputSchema> = {
  name: "delete_task_total_time_estimate",
  description: "Remove the total time estimate from a task.",
  inputSchema,
  annotations: {
    destructiveHint: true,
  },
  handler: async (args, client) => {
    await client.delete(`/task/${args.task_id}/total-time-estimate`);
    return { success: true, message: "Time estimate removed" };
  },
};
