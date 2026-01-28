import { z } from "zod";
import { addPageParam, addStringParam } from "../../utils/params.js";
import type { ToolDefinition } from "../types.js";

const inputSchema = z.object({
  tasklist_id: z.number().int().positive().describe("The tasklist ID"),
  search_query: z.string().optional().describe("Fulltext search query for task name"),
  page: z.number().int().min(0).optional().describe("Page number (0-indexed)"),
});

export const getFinishedTasksTool: ToolDefinition<typeof inputSchema> = {
  name: "get_finished_tasks",
  description:
    "Get all finished/completed tasks in a specific tasklist with optional search.",
  inputSchema,
  annotations: {
    readOnlyHint: true,
  },
  handler: async (args, client) => {
    const params: Record<string, string> = {};
    addStringParam(params, "search_query", args.search_query);
    addPageParam(params, args.page);
    return client.get(`/tasklist/${args.tasklist_id}/finished-tasks`, params);
  },
};
