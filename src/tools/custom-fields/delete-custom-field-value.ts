import { z } from "zod";
import type { ToolDefinition } from "../types.js";

const inputSchema = z.object({
  value_uuid: z.string().uuid().describe("The custom field value UUID to delete"),
});

export const deleteCustomFieldValueTool: ToolDefinition<typeof inputSchema> = {
  name: "delete_custom_field_value",
  description: "Delete a custom field value from a task.",
  inputSchema,
  annotations: {
    destructiveHint: true,
  },
  handler: async (args, client) => {
    await client.delete(`/custom-field/delete-value/${args.value_uuid}`);
    return { success: true, message: "Custom field value deleted successfully" };
  },
};
