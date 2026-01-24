import { z } from "zod";
import type { ToolDefinition } from "../types.js";

const inputSchema = z.object({
  custom_field_uuid: z.string().uuid().describe("The custom field UUID"),
  name: z.string().min(1).describe("New name for the custom field"),
});

export const renameCustomFieldTool: ToolDefinition<typeof inputSchema> = {
  name: "rename_custom_field",
  description: "Rename an existing custom field.",
  inputSchema,
  annotations: {
    idempotentHint: true,
  },
  handler: async (args, client) => {
    const { custom_field_uuid, name } = args;
    return client.post(`/custom-field/rename/${custom_field_uuid}`, { name });
  },
};
