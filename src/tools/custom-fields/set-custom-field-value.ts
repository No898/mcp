import { z } from "zod";
import type { ToolDefinition } from "../types.js";

const inputSchema = z.object({
  custom_field_uuid: z.string().uuid().describe("The custom field UUID"),
  task_id: z.number().int().positive().describe("The task ID"),
  value: z.string().describe("The value to set (string representation)"),
});

export const setCustomFieldValueTool: ToolDefinition<typeof inputSchema> = {
  name: "set_custom_field_value",
  description: "Set a custom field value for a task.",
  inputSchema,
  annotations: {
    idempotentHint: true,
  },
  handler: async (args, client) => {
    return client.post("/custom-field/add-or-edit-value", args);
  },
};
