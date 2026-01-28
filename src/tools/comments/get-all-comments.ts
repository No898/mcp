import { z } from "zod";
import { addArrayParams, addOrderParams, addPageParam } from "../../utils/params.js";
import type { ToolDefinition } from "../types.js";

const inputSchema = z.object({
  projects_ids: z
    .array(z.number().int().positive())
    .optional()
    .describe("Filter by project IDs"),
  type: z
    .enum(["all", "task", "document", "file", "link"])
    .optional()
    .describe("Filter by comment type (default: all)"),
  order_by: z
    .enum(["date_add", "date_edited_at"])
    .optional()
    .describe("Column to order by (default: date_add)"),
  order: z.enum(["asc", "desc"]).optional().describe("Order direction (default: desc)"),
  page: z
    .number()
    .int()
    .min(0)
    .optional()
    .describe("Page number (0-indexed) for pagination"),
});

export const getAllCommentsTool: ToolDefinition<typeof inputSchema> = {
  name: "get_all_comments",
  description:
    "Get all comments across all projects with optional filters for projects, type, and ordering.",
  inputSchema,
  annotations: {
    readOnlyHint: true,
  },
  handler: async (args, client) => {
    const params: Record<string, string> = {};
    addArrayParams(params, "projects_ids", args.projects_ids);
    if (args.type) params.type = args.type;
    addOrderParams(params, args.order_by, args.order);
    addPageParam(params, args.page);
    return client.get("/all-comments", params);
  },
};
