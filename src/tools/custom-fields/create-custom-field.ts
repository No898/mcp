import { z } from "zod";
import type { ToolDefinition } from "../types.js";

const inputSchema = z.object({
  project_id: z.number().int().positive().describe("The project ID"),
  name: z.string().min(1).describe("Name of the custom field"),
  type: z
    .string()
    .describe("Type of the custom field (e.g., 'text', 'number', 'date', 'enum')"),
});

export const createCustomFieldTool: ToolDefinition<typeof inputSchema> = {
  name: "create_custom_field",
  description: "Create a new custom field for a project.",
  inputSchema,
  annotations: {
    idempotentHint: false,
  },
  handler: async (args, client) => {
    const { project_id, ...body } = args;
    return client.post(`/custom-field/create/${project_id}`, body);
  },
};
