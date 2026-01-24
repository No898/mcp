import { z } from "zod";
import type { ToolDefinition } from "../types.js";

const inputSchema = z.object({
  user_id: z.number().int().positive().describe("The user ID"),
});

export const getUserOutOfOfficeTool: ToolDefinition<typeof inputSchema> = {
  name: "get_user_out_of_office",
  description: "Get out-of-office status for a user.",
  inputSchema,
  annotations: {
    readOnlyHint: true,
  },
  handler: async (args, client) => {
    return client.get(`/user/${args.user_id}/out-of-office`);
  },
};
