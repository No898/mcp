import { z } from "zod";
import type { ToolDefinition } from "../types.js";
import { addOrderParams, addPageParam } from "../../utils/params.js";

const inputSchema = z.object({
  project_id: z.number().int().positive().describe("The project ID"),
  order_by: z
    .enum(["name", "date_add", "date_edited_at", "due_date"])
    .optional()
    .describe("Column to order by"),
  order: z.enum(["asc", "desc"]).optional().describe("Order direction"),
  page: z.number().int().min(0).optional().describe("Page number (0-indexed)"),
});

export const getTasksByProjectTool: ToolDefinition<typeof inputSchema> = {
  name: "get_tasks_by_project",
  description: "Get all tasks for a specific project.",
  inputSchema,
  annotations: {
    readOnlyHint: true,
  },
  handler: async (args, client) => {
    const params: Record<string, string> = {};
    addOrderParams(params, args.order_by, args.order);
    addPageParam(params, args.page);
    return client.get(`/project/${args.project_id}/tasks`, params);
  },
};
