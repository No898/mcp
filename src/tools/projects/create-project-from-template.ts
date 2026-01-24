import { z } from "zod";
import type { ToolDefinition } from "../types.js";

const inputSchema = z.object({
  template_project_id: z
    .number()
    .int()
    .positive()
    .describe("The template project ID to replicate from"),
  name: z.string().min(1).describe("Name for the new project"),
});

export const createProjectFromTemplateTool: ToolDefinition<typeof inputSchema> = {
  name: "create_project_from_template",
  description:
    "Create a new project based on a template project. Copies the structure including tasklists and tasks.",
  inputSchema,
  annotations: {
    idempotentHint: false,
  },
  handler: async (args, client) => {
    return client.post(`/template-project/${args.template_project_id}/replicate`, {
      name: args.name,
    });
  },
};
