import { z } from "zod";
import type { ToolDefinition } from "../types.js";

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
  date_reported_from: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .optional()
    .describe("Filter by date reported start (YYYY-MM-DD)"),
  date_reported_to: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .optional()
    .describe("Filter by date reported end (YYYY-MM-DD)"),
  date_add_from: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .optional()
    .describe("Filter by creation date start (YYYY-MM-DD)"),
  date_add_to: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .optional()
    .describe("Filter by creation date end (YYYY-MM-DD)"),
  page: z
    .number()
    .int()
    .min(0)
    .optional()
    .describe("Page number (0-indexed) for pagination"),
});

export const getWorkReportsTool: ToolDefinition<typeof inputSchema> = {
  name: "get_work_reports",
  description: "Get work reports with optional filters for date range, projects, users, and tasks.",
  inputSchema,
  annotations: {
    readOnlyHint: true,
  },
  handler: async (args, client) => {
    const params: Record<string, string> = {};
    if (args.projects_ids) {
      args.projects_ids.forEach((id, i) => {
        params[`projects_ids[${i}]`] = String(id);
      });
    }
    if (args.users_ids) {
      args.users_ids.forEach((id, i) => {
        params[`users_ids[${i}]`] = String(id);
      });
    }
    if (args.tasks_ids) {
      args.tasks_ids.forEach((id, i) => {
        params[`tasks_ids[${i}]`] = String(id);
      });
    }
    if (args.date_reported_from) params["date_reported_range[date_from]"] = args.date_reported_from;
    if (args.date_reported_to) params["date_reported_range[date_to]"] = args.date_reported_to;
    if (args.date_add_from) params["date_add_range[date_from]"] = args.date_add_from;
    if (args.date_add_to) params["date_add_range[date_to]"] = args.date_add_to;
    if (args.page !== undefined) params.p = String(args.page);
    return client.get("/work-reports", params);
  },
};
