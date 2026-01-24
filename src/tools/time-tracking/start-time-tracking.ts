import { z } from "zod";
import type { ToolDefinition } from "../types.js";

const inputSchema = z.object({
  task_id: z
    .number()
    .int()
    .positive()
    .describe("The task ID to start tracking time on"),
  note: z.string().optional().describe("Optional note for the time entry"),
});

export const startTimeTrackingTool: ToolDefinition<typeof inputSchema> = {
  name: "start_time_tracking",
  description: "Start tracking time on a task. Only one time tracker can be active at a time.",
  inputSchema,
  annotations: {
    idempotentHint: false,
  },
  handler: async (args, client) => {
    const { task_id, note } = args;
    const body = note ? { note } : undefined;
    return client.post(`/task/${task_id}/time-tracking/start`, body);
  },
};
