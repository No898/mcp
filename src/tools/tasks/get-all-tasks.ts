import { z } from "zod";
import type { ToolDefinition } from "../types.js";

const inputSchema = z.object({
  order_by: z
    .enum(["priority", "name", "date_add", "date_edited_at"])
    .optional()
    .describe("Column to order by"),
  order: z.enum(["asc", "desc"]).optional().describe("Order direction"),
  page: z.number().int().min(0).optional().describe("Page number (0-indexed)"),
});

export const getAllTasksTool: ToolDefinition<typeof inputSchema> = {
  name: "get_all_tasks",
  description: "Get all tasks across all projects the user has access to.",
  inputSchema,
  annotations: {
    readOnlyHint: true,
  },
  handler: async (args, client) => {
    const params: Record<string, string> = {};
    if (args.order_by) params.order_by = args.order_by;
    if (args.order) params.order = args.order;
    if (args.page !== undefined) params.p = String(args.page);
    return client.get("/all-tasks", params);
  },
};
