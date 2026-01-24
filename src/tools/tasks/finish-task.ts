import { z } from "zod";
import type { ToolDefinition } from "../types.js";

const inputSchema = z.object({
  task_id: z.number().int().positive().describe("The task ID to finish"),
});

export const finishTaskTool: ToolDefinition<typeof inputSchema> = {
  name: "finish_task",
  description: "Mark a task as finished/completed.",
  inputSchema,
  annotations: {
    idempotentHint: true,
  },
  handler: async (args, client) => {
    return client.post(`/task/${args.task_id}/finish`);
  },
};
