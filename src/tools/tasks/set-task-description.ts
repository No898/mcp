import { z } from "zod";
import type { ToolDefinition } from "../types.js";

const inputSchema = z.object({
  task_id: z.number().int().positive().describe("The task ID"),
  content: z.string().describe("The description content (HTML allowed)"),
});

export const setTaskDescriptionTool: ToolDefinition<typeof inputSchema> = {
  name: "set_task_description",
  description: "Set or update the description/first comment of a task.",
  inputSchema,
  annotations: {
    idempotentHint: true,
  },
  handler: async (args, client) => {
    return client.post(`/task/${args.task_id}/description`, {
      content: args.content,
    });
  },
};
