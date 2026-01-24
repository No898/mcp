import { z } from "zod";
import type { ToolDefinition } from "../types.js";

const inputSchema = z.object({
  task_id: z.number().int().positive().describe("The task ID"),
  minutes: z
    .number()
    .int()
    .positive()
    .describe("Total time estimate in minutes"),
});

export const setTaskTotalTimeEstimateTool: ToolDefinition<typeof inputSchema> = {
  name: "set_task_total_time_estimate",
  description: "Set the total time estimate for a task.",
  inputSchema,
  annotations: {
    idempotentHint: true,
  },
  handler: async (args, client) => {
    return client.post(`/task/${args.task_id}/total-time-estimate`, {
      minutes: args.minutes,
    });
  },
};
