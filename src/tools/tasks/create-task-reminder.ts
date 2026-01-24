import { z } from "zod";
import type { ToolDefinition } from "../types.js";

const inputSchema = z.object({
  task_id: z.number().int().positive().describe("The task ID"),
  remind_at: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}$/)
    .describe("Reminder datetime in YYYY-MM-DDTHH:mm:ss format"),
});

export const createTaskReminderTool: ToolDefinition<typeof inputSchema> = {
  name: "create_task_reminder",
  description: "Create a reminder for a task at a specific datetime.",
  inputSchema,
  annotations: {
    idempotentHint: false,
  },
  handler: async (args, client) => {
    return client.post(`/task/${args.task_id}/reminder`, {
      remind_at: args.remind_at,
    });
  },
};
