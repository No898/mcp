import { z } from "zod";
import { dateSchema } from "../../schemas/common.js";
import type { ToolDefinition } from "../types.js";

const inputSchema = z.object({
  user_id: z.number().int().positive().describe("The user ID"),
  date_to: dateSchema.describe("End date of out-of-office period (YYYY-MM-DD)"),
  message: z.string().optional().describe("Out-of-office message"),
});

export const enableOutOfOfficeTool: ToolDefinition<typeof inputSchema> = {
  name: "enable_out_of_office",
  description: "Enable out-of-office status for a user.",
  inputSchema,
  annotations: {
    idempotentHint: true,
  },
  handler: async (args, client) => {
    const { user_id, ...body } = args;
    return client.post(`/user/${user_id}/out-of-office`, body);
  },
};
