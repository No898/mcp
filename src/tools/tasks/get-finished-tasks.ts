import { z } from "zod";
import { addPageParam } from "../../utils/params.js";
import type { ToolDefinition } from "../types.js";

const inputSchema = z.object({
  tasklist_id: z.number().int().positive().describe("The tasklist ID"),
  page: z.number().int().min(0).optional().describe("Page number (0-indexed)"),
});

export const getFinishedTasksTool: ToolDefinition<typeof inputSchema> = {
  name: "get_finished_tasks",
  description: "Get all finished/completed tasks in a specific tasklist.",
  inputSchema,
  annotations: {
    readOnlyHint: true,
  },
  handler: async (args, client) => {
    const params: Record<string, string> = {};
    addPageParam(params, args.page);
    return client.get(`/tasklist/${args.tasklist_id}/finished-tasks`, params);
  },
};
