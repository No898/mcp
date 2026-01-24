import { z } from "zod";
import type { ToolDefinition } from "../types.js";

const inputSchema = z.object({
  enum_option_uuid: z.string().uuid().describe("The enum option UUID to delete"),
});

export const deleteEnumOptionTool: ToolDefinition<typeof inputSchema> = {
  name: "delete_enum_option",
  description: "Delete an enum option from a custom field.",
  inputSchema,
  annotations: {
    destructiveHint: true,
  },
  handler: async (args, client) => {
    await client.delete(`/custom-field-enum/delete/${args.enum_option_uuid}`);
    return { success: true, message: "Enum option deleted successfully" };
  },
};
