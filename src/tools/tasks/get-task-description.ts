import { z } from "zod";
import type { ToolDefinition } from "../types.js";

const inputSchema = z.object({
  task_id: z.number().int().positive().describe("The task ID"),
});

export const getTaskDescriptionTool: ToolDefinition<typeof inputSchema> = {
  name: "get_task_description",
  description: "Get the description/first comment of a task.",
  inputSchema,
  annotations: {
    readOnlyHint: true,
  },
  handler: async (args, client) => {
    return client.get(`/task/${args.task_id}/description`);
  },
};
