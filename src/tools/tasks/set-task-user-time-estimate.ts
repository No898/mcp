import { z } from "zod";
import type { ToolDefinition } from "../types.js";

const inputSchema = z.object({
  task_id: z.number().int().positive().describe("The task ID"),
  user_id: z.number().int().positive().describe("The user ID"),
  minutes: z
    .number()
    .int()
    .positive()
    .describe("Time estimate in minutes for this user"),
});

export const setTaskUserTimeEstimateTool: ToolDefinition<typeof inputSchema> = {
  name: "set_task_user_time_estimate",
  description: "Set a time estimate for a specific user on a task.",
  inputSchema,
  annotations: {
    idempotentHint: true,
  },
  handler: async (args, client) => {
    return client.post(
      `/task/${args.task_id}/user/${args.user_id}/time-estimate`,
      { minutes: args.minutes }
    );
  },
};
