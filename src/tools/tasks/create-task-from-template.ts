import { z } from "zod";
import type { ToolDefinition } from "../types.js";

const inputSchema = z.object({
  template_task_id: z
    .number()
    .int()
    .positive()
    .describe("The template task ID to replicate from"),
  tasklist_id: z
    .number()
    .int()
    .positive()
    .describe("The tasklist ID where the new task will be created"),
});

export const createTaskFromTemplateTool: ToolDefinition<typeof inputSchema> = {
  name: "create_task_from_template",
  description:
    "Create a new task based on a template task. Copies the task structure including subtasks.",
  inputSchema,
  annotations: {
    idempotentHint: false,
  },
  handler: async (args, client) => {
    return client.post(`/template-task/${args.template_task_id}/replicate`, {
      tasklist_id: args.tasklist_id,
    });
  },
};
