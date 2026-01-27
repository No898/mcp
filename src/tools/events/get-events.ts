import { z } from "zod";
import { addNumericParam, addPageParam, addStringParam } from "../../utils/params.js";
import { dateSchema } from "../../schemas/common.js";
import type { ToolDefinition } from "../types.js";

const inputSchema = z.object({
  date_from: dateSchema
    .optional()
    .describe("Filter by start date (YYYY-MM-DD)"),
  date_to: dateSchema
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
    addStringParam(params, "date_from", args.date_from);
    addStringParam(params, "date_to", args.date_to);
    addNumericParam(params, "project_id", args.project_id);
    addPageParam(params, args.page);
    return client.get("/events", params);
  },
};
