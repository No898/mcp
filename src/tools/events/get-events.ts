import { z } from "zod";
import type { ToolDefinition } from "../types.js";

const inputSchema = z.object({
  date_from: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .optional()
    .describe("Filter by start date (YYYY-MM-DD)"),
  date_to: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .optional()
    .describe("Filter by end date (YYYY-MM-DD)"),
  project_id: z
    .number()
    .int()
    .positive()
    .optional()
    .describe("Filter by project ID"),
  page: z
    .number()
    .int()
    .min(0)
    .optional()
    .describe("Page number (0-indexed) for pagination"),
});

export const getEventsTool: ToolDefinition<typeof inputSchema> = {
  name: "get_events",
  description: "Get activity events (audit log) with optional filters.",
  inputSchema,
  annotations: {
    readOnlyHint: true,
  },
  handler: async (args, client) => {
    const params: Record<string, string> = {};
    if (args.date_from) params.date_from = args.date_from;
    if (args.date_to) params.date_to = args.date_to;
    if (args.project_id) params.project_id = String(args.project_id);
    if (args.page !== undefined) params.p = String(args.page);
    return client.get("/events", params);
  },
};
