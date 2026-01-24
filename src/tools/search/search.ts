import { z } from "zod";
import type { ToolDefinition } from "../types.js";

const inputSchema = z.object({
  search_query: z.string().min(1).describe("Search query string"),
  entity_type: z
    .enum(["task", "subtask", "project", "tasklist", "file", "comment"])
    .optional()
    .describe("Filter by entity type"),
  projects_ids: z
    .array(z.number().int().positive())
    .optional()
    .describe("Filter by project IDs"),
  tasklists_ids: z
    .array(z.number().int().positive())
    .optional()
    .describe("Filter by tasklist IDs"),
  tasks_ids: z
    .array(z.number().int().positive())
    .optional()
    .describe("Filter by task IDs"),
  state_ids: z
    .array(z.enum(["active", "archived", "finished", "template", "not_template", "archived_finished", "archived_unfinished"]))
    .optional()
    .describe("Filter by state IDs (default: ['active'])"),
  page: z
    .number()
    .int()
    .min(0)
    .optional()
    .describe("Page number (0-indexed)"),
  limit: z
    .number()
    .int()
    .min(1)
    .max(100)
    .optional()
    .describe("Results per page (default: 100, max: 100)"),
});

export const searchTool: ToolDefinition<typeof inputSchema> = {
  name: "search",
  description: "Search across tasks, subtasks, projects, tasklists, files, and comments using Elasticsearch.",
  inputSchema,
  annotations: {
    readOnlyHint: true,
  },
  handler: async (args, client) => {
    return client.post("/search", args);
  },
};
