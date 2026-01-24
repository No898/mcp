import { z } from "zod";
import type { ToolDefinition } from "../types.js";

const inputSchema = z.object({
  template_tasklist_id: z
    .number()
    .int()
    .positive()
    .describe("The template tasklist ID to replicate from"),
  project_id: z
    .number()
    .int()
    .positive()
    .describe("The project ID where the new tasklist will be created"),
});

export const createTasklistFromTemplateTool: ToolDefinition<typeof inputSchema> = {
  name: "create_tasklist_from_template",
  description:
    "Create a new tasklist based on a template tasklist. Copies the structure including tasks.",
  inputSchema,
  annotations: {
    idempotentHint: false,
  },
  handler: async (args, client) => {
    return client.post(
      `/template-tasklist/${args.template_tasklist_id}/replicate`,
      { project_id: args.project_id }
    );
  },
};
