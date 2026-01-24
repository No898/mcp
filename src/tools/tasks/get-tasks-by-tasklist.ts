import { z } from "zod";
import type { ToolDefinition } from "../types.js";

const inputSchema = z.object({
  project_id: z.number().int().positive().describe("The project ID"),
  tasklist_id: z.number().int().positive().describe("The tasklist ID"),
  order_by: z
    .enum(["name", "date_add", "date_edited_at", "due_date"])
    .optional()
    .describe("Column to order by"),
  order: z.enum(["asc", "desc"]).optional().describe("Order direction"),
  page: z.number().int().min(0).optional().describe("Page number (0-indexed)"),
});

export const getTasksByTasklistTool: ToolDefinition<typeof inputSchema> = {
  name: "get_tasks_by_tasklist",
  description: "Get all tasks in a specific tasklist.",
  inputSchema,
  annotations: {
    readOnlyHint: true,
  },
  handler: async (args, client) => {
    const params: Record<string, string> = {};
    if (args.order_by) params.order_by = args.order_by;
    if (args.order) params.order = args.order;
    if (args.page !== undefined) params.p = String(args.page);
    return client.get(
      `/project/${args.project_id}/tasklist/${args.tasklist_id}/tasks`,
      params
    );
  },
};
