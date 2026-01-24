import { z } from "zod";
import type { ToolDefinition } from "../types.js";

const inputSchema = z.object({
  project_id: z.number().int().positive().describe("The project ID"),
  url: z.string().url().describe("URL to pin"),
  name: z.string().min(1).describe("Display name for the pinned item"),
});

export const createPinnedItemTool: ToolDefinition<typeof inputSchema> = {
  name: "create_pinned_item",
  description: "Create a pinned item (URL shortcut) in a project.",
  inputSchema,
  annotations: {
    idempotentHint: false,
  },
  handler: async (args, client) => {
    const { project_id, ...body } = args;
    return client.post(`/project/${project_id}/pinned-item`, body);
  },
};
