import { z } from "zod";
import type { ToolDefinition } from "../types.js";

const inputSchema = z.object({
  task_id: z.number().int().positive().describe("The task ID"),
});

export const getTaskPublicLinkTool: ToolDefinition<typeof inputSchema> = {
  name: "get_task_public_link",
  description:
    "Get or create a public link for a task that can be shared with external users.",
  inputSchema,
  annotations: {
    readOnlyHint: true,
  },
  handler: async (args, client) => {
    return client.post(`/task/${args.task_id}/public-link`);
  },
};
