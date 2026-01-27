import { z } from "zod";
import { addNumericParam, addPageParam } from "../../utils/params.js";
import type { ToolDefinition } from "../types.js";

const inputSchema = z.object({
  project_id: z
    .number()
    .int()
    .positive()
    .optional()
    .describe("Filter by project ID"),
  task_id: z
    .number()
    .int()
    .positive()
    .optional()
    .describe("Filter by task ID"),
  page: z
    .number()
    .int()
    .min(0)
    .optional()
    .describe("Page number (0-indexed) for pagination"),
});

export const getFilesTool: ToolDefinition<typeof inputSchema> = {
  name: "get_files",
  description: "Get files with optional filters for project and task.",
  inputSchema,
  annotations: {
    readOnlyHint: true,
  },
  handler: async (args, client) => {
    const params: Record<string, string> = {};
    addNumericParam(params, "project_id", args.project_id);
    addNumericParam(params, "task_id", args.task_id);
    addPageParam(params, args.page);
    return client.get("/files", params);
  },
};
