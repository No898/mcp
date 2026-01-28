import { z } from "zod";
import { addArrayParams, addPageParam } from "../../utils/params.js";
import type { ToolDefinition } from "../types.js";

const inputSchema = z.object({
  projects_ids: z
    .array(z.number().int().positive())
    .optional()
    .describe("Filter by project IDs"),
  users_ids: z
    .array(z.number().int().positive())
    .optional()
    .describe("Filter by notification author IDs"),
  teams_uuids: z
    .array(z.string())
    .optional()
    .describe("Filter by team UUIDs"),
  order: z.enum(["asc", "desc"]).optional().describe("Order direction (default: desc)"),
  notification_types: z
    .array(z.string())
    .optional()
    .describe("Filter by notification types"),
  only_unread: z
    .boolean()
    .optional()
    .describe("Only show unread notifications (default: false)"),
  page: z
    .number()
    .int()
    .min(0)
    .optional()
    .describe("Page number (0-indexed) for pagination"),
});

export const getNotificationsTool: ToolDefinition<typeof inputSchema> = {
  name: "get_notifications",
  description:
    "Get notifications for the current user with optional filters for projects, authors, teams, types, and read status.",
  inputSchema,
  annotations: {
    readOnlyHint: true,
  },
  handler: async (args, client) => {
    const params: Record<string, string> = {};
    addArrayParams(params, "projects_ids", args.projects_ids);
    addArrayParams(params, "users_ids", args.users_ids);
    addArrayParams(params, "teams_uuids", args.teams_uuids);
    if (args.order) params.order = args.order;
    addArrayParams(params, "notification_types", args.notification_types);
    if (args.only_unread !== undefined) {
      params.only_unread = args.only_unread ? "1" : "0";
    }
    addPageParam(params, args.page);
    return client.get("/all-notifications", params);
  },
};
