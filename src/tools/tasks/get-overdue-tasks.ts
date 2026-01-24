import { z } from "zod";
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
    if (args.page !== undefined) params.p = String(args.page);
    return client.get("/overdue-tasks", params);
  },
};
