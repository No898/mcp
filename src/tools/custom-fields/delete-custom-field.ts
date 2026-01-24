import { z } from "zod";
import type { ToolDefinition } from "../types.js";

const inputSchema = z.object({
  custom_field_uuid: z.string().uuid().describe("The custom field UUID to delete"),
});

export const deleteCustomFieldTool: ToolDefinition<typeof inputSchema> = {
  name: "delete_custom_field",
  description: "Delete a custom field. Can be restored later with restore_custom_field.",
  inputSchema,
  annotations: {
    destructiveHint: true,
  },
  handler: async (args, client) => {
    await client.delete(`/custom-field/delete/${args.custom_field_uuid}`);
    return { success: true, message: "Custom field deleted successfully" };
  },
};
