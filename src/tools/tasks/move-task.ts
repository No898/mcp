import { z } from "zod";
import type { ToolDefinition } from "../types.js";

const inputSchema = z.object({
  task_id: z.number().int().positive().describe("The task ID to move"),
  tasklist_id: z
    .number()
    .int()
    .positive()
    .describe("The target tasklist ID"),
});

export const moveTaskTool: ToolDefinition<typeof inputSchema> = {
  name: "move_task",
  description: "Move a task to a different tasklist.",
  inputSchema,
  annotations: {
    idempotentHint: true,
  },
  handler: async (args, client) => {
    return client.post(`/task/${args.task_id}/move/${args.tasklist_id}`);
  },
};
