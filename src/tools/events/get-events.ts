import { z } from "zod";
import {
  addArrayParams,
  addPageParam,
  addStringParam,
} from "../../utils/params.js";
import { dateSchema } from "../../schemas/common.js";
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
  events_types: z
    .array(z.string())
    .optional()
    .describe("Filter by event types"),
  order: z.enum(["asc", "desc"]).optional().describe("Order direction (default: desc)"),
  date_from: dateSchema
    .optional()
    .describe("Filter by start date (YYYY-MM-DD)"),
  date_to: dateSchema
    .optional()
    .describe("Filter by end date (YYYY-MM-DD)"),
  tasks_ids: z
    .array(z.number().int().positive())
    .optional()
    .describe("Filter by task IDs"),
  page: z
    .number()
    .int()
    .min(0)
    .optional()
    .describe("Page number (0-indexed) for pagination"),
});

export const getEventsTool: ToolDefinition<typeof inputSchema> = {
  name: "get_events",
  description:
    "Get activity events (audit log) with optional filters for projects, users, event types, dates, and tasks.",
  inputSchema,
  annotations: {
    readOnlyHint: true,
  },
  handler: async (args, client) => {
    const params: Record<string, string> = {};
    addArrayParams(params, "projects_ids", args.projects_ids);
    addArrayParams(params, "users_ids", args.users_ids);
    addArrayParams(params, "events_types", args.events_types);
    if (args.order) params.order = args.order;
    addStringParam(params, "date_range[date_from]", args.date_from);
    addStringParam(params, "date_range[date_to]", args.date_to);
    addArrayParams(params, "tasks_ids", args.tasks_ids);
    addPageParam(params, args.page);
    return client.get("/events", params);
  },
};
