import { z } from "zod";
import type { ToolDefinition } from "../types.js";

const inputSchema = z.object({
  label_id: z.number().int().positive().describe("The project label ID to delete"),
});

export const deleteProjectLabelTool: ToolDefinition<typeof inputSchema> = {
  name: "delete_project_label",
  description: "Delete a project label.",
  inputSchema,
  annotations: {
    destructiveHint: true,
  },
  handler: async (args, client) => {
    await client.delete(`/project-label/${args.label_id}`);
    return { success: true, message: "Project label deleted successfully" };
  },
};
