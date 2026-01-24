import { z } from "zod";
import type { ToolDefinition } from "../types.js";

const inputSchema = z.object({
  task_id: z.number().int().positive().describe("The parent task ID"),
  name: z.string().min(1).describe("Subtask name"),
  finished: z
    .boolean()
    .optional()
    .describe("Whether the subtask is finished (default: false)"),
});

export const createSubtaskTool: ToolDefinition<typeof inputSchema> = {
  name: "create_subtask",
  description: "Create a new subtask for a specific task.",
  inputSchema,
  annotations: {
    idempotentHint: false,
  },
  handler: async (args, client) => {
    const { task_id, ...body } = args;
    return client.post(`/task/${task_id}/subtasks`, body);
  },
};
