import { z } from "zod";
import type { ToolDefinition } from "../types.js";

const inputSchema = z.object({
  order_by: z
    .enum(["name", "date_add", "date_edited_at"])
    .optional()
    .describe("Column to order by"),
  order: z.enum(["asc", "desc"]).optional().describe("Order direction"),
  tags: z
    .array(z.string())
    .optional()
    .describe('Filter by project tags. Use "without" to get projects without tags.'),
  states_ids: z
    .array(z.number().int())
    .optional()
    .describe("Filter by state IDs (1=active, 2=archived, 3=template)"),
  users_ids: z
    .array(z.number().int())
    .optional()
    .describe("Filter by project owner IDs"),
  page: z.number().int().min(0).optional().describe("Page number (0-indexed)"),
});

export const getAllProjectsTool: ToolDefinition<typeof inputSchema> = {
  name: "get_all_projects",
  description:
    "Get all projects (both owned and invited). Supports pagination and filtering by tags, states, and owners.",
  inputSchema,
  annotations: {
    readOnlyHint: true,
  },
  handler: async (args, client) => {
    const params: Record<string, string> = {};
    if (args.order_by) params.order_by = args.order_by;
    if (args.order) params.order = args.order;
    if (args.tags) {
      args.tags.forEach((tag, i) => {
        params[`tags[${i}]`] = tag;
      });
    }
    if (args.states_ids) {
      args.states_ids.forEach((id, i) => {
        params[`states_ids[${i}]`] = String(id);
      });
    }
    if (args.users_ids) {
      args.users_ids.forEach((id, i) => {
        params[`users_ids[${i}]`] = String(id);
      });
    }
    if (args.page !== undefined) params.p = String(args.page);
    return client.get("/all-projects", params);
  },
};
