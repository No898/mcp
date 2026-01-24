import { z } from "zod";
import type { ToolDefinition } from "../types.js";

const inputSchema = z.object({
  project_id: z.number().int().positive().describe("The project ID"),
});

export const getProjectCustomFieldsTool: ToolDefinition<typeof inputSchema> = {
  name: "get_project_custom_fields",
  description: "Get all custom fields defined for a project.",
  inputSchema,
  annotations: {
    readOnlyHint: true,
  },
  handler: async (args, client) => {
    return client.get(`/custom-field/find-by-project/${args.project_id}`);
  },
};
