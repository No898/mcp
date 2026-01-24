import { z } from "zod";
import type { ToolDefinition } from "../types.js";

const inputSchema = z.object({
  custom_field_uuid: z.string().uuid().describe("The custom field UUID to restore"),
});

export const restoreCustomFieldTool: ToolDefinition<typeof inputSchema> = {
  name: "restore_custom_field",
  description: "Restore a previously deleted custom field.",
  inputSchema,
  annotations: {
    idempotentHint: true,
  },
  handler: async (args, client) => {
    return client.post(`/custom-field/restore/${args.custom_field_uuid}`);
  },
};
