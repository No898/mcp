import { z } from "zod";
import type { ToolDefinition } from "../types.js";

const inputSchema = z.object({
  task_id: z.number().int().positive().describe("The task ID to comment on"),
  content: z.string().min(1).describe("The comment content"),
});

export const addCommentTool: ToolDefinition<typeof inputSchema> = {
  name: "add_comment",
  description: "Add a new comment to a task.",
  inputSchema,
  annotations: {
    idempotentHint: false,
  },
  handler: async (args, client) => {
    const { task_id, content } = args;
    return client.post(`/task/${task_id}/comments`, { content });
  },
};
