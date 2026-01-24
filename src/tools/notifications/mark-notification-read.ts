import { z } from "zod";
import type { ToolDefinition } from "../types.js";

const inputSchema = z.object({
  notification_id: z.number().int().positive().describe("The notification ID"),
});

export const markNotificationReadTool: ToolDefinition<typeof inputSchema> = {
  name: "mark_notification_read",
  description: "Mark a notification as read.",
  inputSchema,
  annotations: {
    idempotentHint: true,
  },
  handler: async (args, client) => {
    return client.post(`/notification/${args.notification_id}/mark-read`);
  },
};
