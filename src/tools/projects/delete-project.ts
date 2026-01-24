import { z } from "zod";
import type { ToolDefinition } from "../types.js";

const inputSchema = z.object({
  project_id: z.number().int().positive().describe("The project ID to delete"),
});

export const deleteProjectTool: ToolDefinition<typeof inputSchema> = {
  name: "delete_project",
  description:
    "Permanently delete a project. This action cannot be undone. All associated data will be lost.",
  inputSchema,
  annotations: {
    destructiveHint: true,
  },
  handler: async (args, client) => {
    await client.delete(`/project/${args.project_id}`);
    return { success: true, message: `Project ${args.project_id} deleted` };
  },
};
