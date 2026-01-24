import { z } from "zod";
import type { ToolDefinition } from "../types.js";

const inputSchema = z.object({});

export const getCustomFieldTypesTool: ToolDefinition<typeof inputSchema> = {
  name: "get_custom_field_types",
  description: "Get available custom field types (text, number, date, enum, etc.).",
  inputSchema,
  annotations: {
    readOnlyHint: true,
  },
  handler: async (_args, client) => {
    return client.get("/custom-field/get-types");
  },
};
