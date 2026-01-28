import { z } from "zod";
import type { ToolDefinition } from "../types.js";
import {
  addOrderParams,
  addPageParam,
  addStringParam,
  addNumericParam,
  addArrayParams,
} from "../../utils/params.js";

const inputSchema = z.object({
  search_query: z.string().optional().describe("Fulltext search query for the task name"),
  state_id: z.number().int().optional().describe("ID of the tasks state (1=active, 2=finished, etc.)"),
  projects_ids: z
    .array(z.number().int().positive())
    .optional()
    .describe("Filter by project IDs"),
  tasklists_ids: z
    .array(z.number().int().positive())
    .optional()
    .describe("Filter by tasklist IDs"),
  order_by: z
    .enum(["priority", "name", "date_add", "date_edited_at"])
    .optional()
    .describe("Column to order by"),
  order: z.enum(["asc", "desc"]).optional().describe("Order direction"),
  with_label: z.string().optional().describe("Filter by label name (case insensitive)"),
  without_label: z.string().optional().describe("Exclude by label name (case insensitive)"),
  no_due_date: z.boolean().optional().describe("Only tasks with no due date"),
  due_date_from: z.string().optional().describe("Filter tasks with due date from this date (YYYY-MM-DD)"),
  due_date_to: z.string().optional().describe("Filter tasks with due date to this date (YYYY-MM-DD)"),
  worker_id: z.number().int().optional().describe("Filter by assigned worker ID"),
  page: z.number().int().min(0).optional().describe("Page number (0-indexed)"),
});

export const getAllTasksTool: ToolDefinition<typeof inputSchema> = {
  name: "get_all_tasks",
  description:
    "Get all tasks across all projects the user has access to. Supports filtering by state, labels, due dates, workers, and more.",
  inputSchema,
  annotations: {
    readOnlyHint: true,
  },
  handler: async (args, client) => {
    const params: Record<string, string> = {};
    addStringParam(params, "search_query", args.search_query);
    addNumericParam(params, "state_id", args.state_id);
    addArrayParams(params, "projects_ids", args.projects_ids);
    addArrayParams(params, "tasklists_ids", args.tasklists_ids);
    addOrderParams(params, args.order_by, args.order);
    addStringParam(params, "with_label", args.with_label);
    addStringParam(params, "without_label", args.without_label);
    if (args.no_due_date !== undefined) {
      params.no_due_date = args.no_due_date ? "1" : "0";
    }
    addStringParam(params, "due_date_range[date_from]", args.due_date_from);
    addStringParam(params, "due_date_range[date_to]", args.due_date_to);
    addNumericParam(params, "worker_id", args.worker_id);
    addPageParam(params, args.page);
    return client.get("/all-tasks", params);
  },
};
