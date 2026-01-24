import { z } from "zod";
import type { ToolDefinition } from "../types.js";

const inputSchema = z.object({
  task_id: z.number().int().positive().describe("The task ID"),
});

export const getTaskTool: ToolDefinition<typeof inputSchema> = {
  name: "get_task",
  description:
    "Get details of a specific task by ID, including comments, custom fields, and subtasks.",
  inputSchema,
  annotations: {
    readOnlyHint: true,
  },
  handler: async (args, client) => {
    return client.get(`/task/${args.task_id}`);
  },
};
