import { z } from "zod";
import type { ToolDefinition } from "../types.js";
import {
  addArrayParams,
  addOrderParams,
  addPageParam,
  addStringParam,
} from "../../utils/params.js";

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
  created_from: z
    .string()
    .optional()
    .describe("Filter projects created from this date (YYYY-MM-DD)"),
  created_to: z
    .string()
    .optional()
    .describe("Filter projects created to this date (YYYY-MM-DD)"),
  page: z.number().int().min(0).optional().describe("Page number (0-indexed)"),
});

export const getAllProjectsTool: ToolDefinition<typeof inputSchema> = {
  name: "get_all_projects",
  description:
    "Get all projects (both owned and invited). Supports pagination and filtering by tags, states, owners, and creation date.",
  inputSchema,
  annotations: {
    readOnlyHint: true,
  },
  handler: async (args, client) => {
    const params: Record<string, string> = {};
    addOrderParams(params, args.order_by, args.order);
    addArrayParams(params, "tags", args.tags);
    addArrayParams(params, "states_ids", args.states_ids);
    addArrayParams(params, "users_ids", args.users_ids);
    addStringParam(params, "created_in_range[date_from]", args.created_from);
    addStringParam(params, "created_in_range[date_to]", args.created_to);
    addPageParam(params, args.page);
    return client.get("/all-projects", params);
  },
};
