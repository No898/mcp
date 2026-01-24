import { z } from "zod";
import type { ToolDefinition } from "../types.js";

const inputSchema = z.object({
  comment_id: z.number().int().positive().describe("The comment ID"),
  content: z.string().min(1).describe("The updated comment content"),
});

export const updateCommentTool: ToolDefinition<typeof inputSchema> = {
  name: "update_comment",
  description: "Update an existing comment.",
  inputSchema,
  annotations: {
    idempotentHint: true,
  },
  handler: async (args, client) => {
    const { comment_id, content } = args;
    return client.put(`/comment/${comment_id}`, { content });
  },
};
