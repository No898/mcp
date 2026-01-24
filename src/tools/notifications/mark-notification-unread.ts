import { z } from "zod";
import type { ToolDefinition } from "../types.js";

const inputSchema = z.object({
  notification_id: z.number().int().positive().describe("The notification ID"),
});

export const markNotificationUnreadTool: ToolDefinition<typeof inputSchema> = {
  name: "mark_notification_unread",
  description: "Mark a notification as unread.",
  inputSchema,
  annotations: {
    idempotentHint: true,
  },
  handler: async (args, client) => {
    return client.post(`/notification/${args.notification_id}/mark-unread`);
  },
};
