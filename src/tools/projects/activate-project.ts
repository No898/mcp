import { z } from "zod";
import type { ToolDefinition } from "../types.js";

const inputSchema = z.object({
  project_id: z.number().int().positive().describe("The project ID to activate"),
});

export const activateProjectTool: ToolDefinition<typeof inputSchema> = {
  name: "activate_project",
  description:
    "Activate an archived project, restoring it to normal status.",
  inputSchema,
  annotations: {
    idempotentHint: true,
  },
  handler: async (args, client) => {
    return client.post(`/project/${args.project_id}/activate`);
  },
};
