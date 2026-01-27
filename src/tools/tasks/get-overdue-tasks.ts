import { z } from "zod";
import { addPageParam } from "../../utils/params.js";
import type { ToolDefinition } from "../types.js";

const inputSchema = z.object({
  page: z.number().int().min(0).optional().describe("Page number (0-indexed)"),
});

export const getOverdueTasksTool: ToolDefinition<typeof inputSchema> = {
  name: "get_overdue_tasks",
  description: "Get all tasks that are past their due date.",
  inputSchema,
  annotations: {
    readOnlyHint: true,
  },
  handler: async (args, client) => {
    const params: Record<string, string> = {};
    addPageParam(params, args.page);
    return client.get("/overdue-tasks", params);
  },
};
