import { z } from "zod";
import { addPageParam } from "../../utils/params.js";
import type { ToolDefinition } from "../types.js";

const inputSchema = z.object({
  page: z.number().int().min(0).optional().describe("Page number (0-indexed)"),
});

export const getAllTasklistsTool: ToolDefinition<typeof inputSchema> = {
  name: "get_all_tasklists",
  description: "Get all tasklists across all projects the user has access to.",
  inputSchema,
  annotations: {
    readOnlyHint: true,
  },
  handler: async (args, client) => {
    const params: Record<string, string> = {};
    addPageParam(params, args.page);
    return client.get("/all-tasklists", params);
  },
};
