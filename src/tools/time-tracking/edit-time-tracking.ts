import { z } from "zod";
import type { ToolDefinition } from "../types.js";

const inputSchema = z.object({
  task_id: z
    .number()
    .int()
    .positive()
    .describe("The task ID to edit time tracking for"),
  date_from: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}$/)
    .describe("Start time in ISO format (YYYY-MM-DDTHH:MM:SS)"),
  date_to: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}$/)
    .describe("End time in ISO format (YYYY-MM-DDTHH:MM:SS)"),
  note: z.string().optional().describe("Optional note for the time entry"),
});

export const editTimeTrackingTool: ToolDefinition<typeof inputSchema> = {
  name: "edit_time_tracking",
  description: "Edit or create a time tracking entry with specific start and end times.",
  inputSchema,
  annotations: {
    idempotentHint: true,
  },
  handler: async (args, client) => {
    const { task_id, ...body } = args;
    return client.post(`/task/${task_id}/time-tracking/edit`, body);
  },
};
