import { z } from "zod";
import type { ToolDefinition } from "../types.js";

const inputSchema = z.object({
  user_id: z.number().int().positive().describe("The user ID"),
  order_by: z
    .enum(["name", "date_add", "date_edited_at"])
    .optional()
    .describe("Column to order by"),
  order: z.enum(["asc", "desc"]).optional().describe("Order direction"),
});

export const getUserProjectsTool: ToolDefinition<typeof inputSchema> = {
  name: "get_user_projects",
  description: "Get all projects for a specific user.",
  inputSchema,
  annotations: {
    readOnlyHint: true,
  },
  handler: async (args, client) => {
    const params: Record<string, string> = {};
    if (args.order_by) params.order_by = args.order_by;
    if (args.order) params.order = args.order;
    return client.get(`/user/${args.user_id}/all-projects`, params);
  },
};
