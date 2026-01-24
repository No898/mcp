import { z } from "zod";
import type { ToolDefinition } from "../types.js";

const inputSchema = z.object({
  task_id: z.number().int().positive().describe("The task ID to activate"),
});

export const activateTaskTool: ToolDefinition<typeof inputSchema> = {
  name: "activate_task",
  description: "Reactivate a finished task, marking it as active again.",
  inputSchema,
  annotations: {
    idempotentHint: true,
  },
  handler: async (args, client) => {
    return client.post(`/task/${args.task_id}/activate`);
  },
};
