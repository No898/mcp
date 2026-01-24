import { z } from "zod";
import type { ToolDefinition } from "../types.js";

const inputSchema = z.object({
  user_id: z.number().int().positive().describe("The user ID"),
});

export const disableOutOfOfficeTool: ToolDefinition<typeof inputSchema> = {
  name: "disable_out_of_office",
  description: "Disable out-of-office status for a user.",
  inputSchema,
  annotations: {
    idempotentHint: true,
  },
  handler: async (args, client) => {
    await client.delete(`/user/${args.user_id}/out-of-office`);
    return { success: true, message: "Out-of-office disabled successfully" };
  },
};
