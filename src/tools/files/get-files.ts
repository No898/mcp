import { z } from "zod";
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
    if (args.project_id) params.project_id = String(args.project_id);
    if (args.task_id) params.task_id = String(args.task_id);
    if (args.page !== undefined) params.p = String(args.page);
    return client.get("/files", params);
  },
};
