import { z } from "zod";
import type { ToolDefinition } from "../types.js";

const inputSchema = z.object({
  custom_field_uuid: z.string().uuid().describe("The custom field UUID (must be enum type)"),
});

export const getEnumOptionsTool: ToolDefinition<typeof inputSchema> = {
  name: "get_enum_options",
  description: "Get available enum options for a custom field.",
  inputSchema,
  annotations: {
    readOnlyHint: true,
  },
  handler: async (args, client) => {
    return client.get(`/custom-field-enum/get-for-custom-field/${args.custom_field_uuid}`);
  },
};
