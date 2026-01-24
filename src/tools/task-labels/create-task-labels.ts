import { z } from "zod";
import type { ToolDefinition } from "../types.js";

const inputSchema = z.object({
  name: z.string().min(1).describe("Label name"),
  color: z.string().optional().describe("Label color (hex code)"),
});

export const createTaskLabelsTool: ToolDefinition<typeof inputSchema> = {
  name: "create_task_labels",
  description: "Create a new task label.",
  inputSchema,
  annotations: {
    idempotentHint: false,
  },
  handler: async (args, client) => {
    return client.post("/task-labels", { labels: [args] });
  },
};
