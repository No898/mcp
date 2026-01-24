import { z } from "zod";
import type { ToolDefinition } from "../types.js";

const inputSchema = z.object({
  enum_option_uuid: z.string().uuid().describe("The enum option UUID to update"),
  name: z.string().min(1).optional().describe("New name for the enum option"),
  color: z.string().optional().describe("New color for the enum option (hex code)"),
});

export const updateEnumOptionTool: ToolDefinition<typeof inputSchema> = {
  name: "update_enum_option",
  description: "Update an existing enum option.",
  inputSchema,
  annotations: {
    idempotentHint: true,
  },
  handler: async (args, client) => {
    const { enum_option_uuid, ...body } = args;
    return client.post(`/custom-field-enum/change/${enum_option_uuid}`, body);
  },
};
