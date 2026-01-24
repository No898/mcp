import { z } from "zod";
import type { ToolDefinition } from "../types.js";

const inputSchema = z.object({
  custom_field_uuid: z.string().uuid().describe("The custom field UUID (must be enum type)"),
  value: z.string().min(1).describe("Value/name of the enum option"),
});

export const createEnumOptionTool: ToolDefinition<typeof inputSchema> = {
  name: "create_enum_option",
  description: "Create a new enum option for a custom field.",
  inputSchema,
  annotations: {
    idempotentHint: false,
  },
  handler: async (args, client) => {
    const { custom_field_uuid, ...body } = args;
    return client.post(`/custom-field-enum/create/${custom_field_uuid}`, body);
  },
};
