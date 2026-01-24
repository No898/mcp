import { z } from "zod";
import type { ToolDefinition } from "../types.js";

const inputSchema = z.object({
  task_id: z.number().int().positive().describe("The task ID"),
});

export const getSubtasksTool: ToolDefinition<typeof inputSchema> = {
  name: "get_subtasks",
  description: "Get all subtasks for a specific task.",
  inputSchema,
  annotations: {
    readOnlyHint: true,
  },
  handler: async (args, client) => {
    return client.get(`/task/${args.task_id}/subtasks`);
  },
};
