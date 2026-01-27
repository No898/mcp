import { z } from "zod";
import { dateTimeSchema } from "../../schemas/common.js";
import type { ToolDefinition } from "../types.js";

const inputSchema = z.object({
  task_id: z
    .number()
    .int()
    .positive()
    .describe("The task ID to edit time tracking for"),
  date_from: dateTimeSchema.describe("Start time in ISO format (YYYY-MM-DDTHH:MM:SS)"),
  date_to: dateTimeSchema.describe("End time in ISO format (YYYY-MM-DDTHH:MM:SS)"),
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
