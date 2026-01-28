import { z } from "zod";
import { dateSchema } from "../../schemas/common.js";
import type { ToolDefinition } from "../types.js";
import {
  addArrayParams,
  addPageParam,
  addStringParam,
} from "../../utils/params.js";

const inputSchema = z.object({
  projects_ids: z
    .array(z.number().int().positive())
    .optional()
    .describe("Filter by project IDs"),
  users_ids: z
    .array(z.number().int().positive())
    .optional()
    .describe("Filter by user IDs"),
  tasks_ids: z
    .array(z.number().int().positive())
    .optional()
    .describe("Filter by task IDs"),
  tasks_labels: z
    .array(z.string())
    .optional()
    .describe("Filter by task label UUIDs"),
  date_reported_from: dateSchema
    .optional()
    .describe("Filter by date reported start (YYYY-MM-DD)"),
  date_reported_to: dateSchema
    .optional()
    .describe("Filter by date reported end (YYYY-MM-DD)"),
  date_add_from: dateSchema
    .optional()
    .describe("Filter by creation date start (YYYY-MM-DD)"),
  date_add_to: dateSchema
    .optional()
    .describe("Filter by creation date end (YYYY-MM-DD)"),
  date_edited_from: dateSchema
    .optional()
    .describe("Filter by last edit date (YYYY-MM-DD)"),
  page: z
    .number()
    .int()
    .min(0)
    .optional()
    .describe("Page number (0-indexed) for pagination"),
});

export const getWorkReportsTool: ToolDefinition<typeof inputSchema> = {
  name: "get_work_reports",
  description:
    "Get work reports with optional filters for date range, projects, users, tasks, and task labels.",
  inputSchema,
  annotations: {
    readOnlyHint: true,
  },
  handler: async (args, client) => {
    const params: Record<string, string> = {};
    addArrayParams(params, "projects_ids", args.projects_ids);
    addArrayParams(params, "users_ids", args.users_ids);
    addArrayParams(params, "tasks_ids", args.tasks_ids);
    addArrayParams(params, "tasks_labels", args.tasks_labels);
    addStringParam(params, "date_reported_range[date_from]", args.date_reported_from);
    addStringParam(params, "date_reported_range[date_to]", args.date_reported_to);
    addStringParam(params, "date_add_range[date_from]", args.date_add_from);
    addStringParam(params, "date_add_range[date_to]", args.date_add_to);
    addStringParam(params, "date_edited_from", args.date_edited_from);
    addPageParam(params, args.page);
    return client.get("/work-reports", params);
  },
};
