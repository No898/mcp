import { z } from "zod";
import type { ToolDefinition } from "../types.js";

const inputSchema = z.object({
  custom_field_uuid: z.string().uuid().describe("The custom field UUID (must be enum type)"),
  task_id: z.number().int().positive().describe("The task ID"),
  enum_option_uuid: z.string().uuid().describe("The enum option UUID to set"),
});

export const setCustomFieldEnumValueTool: ToolDefinition<typeof inputSchema> = {
  name: "set_custom_field_enum_value",
  description: "Set an enum value for a custom field on a task.",
  inputSchema,
  annotations: {
    idempotentHint: true,
  },
  handler: async (args, client) => {
    return client.post("/custom-field/add-or-edit-enum-value", args);
  },
};
