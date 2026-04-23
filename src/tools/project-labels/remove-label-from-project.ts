import { z } from "zod";
import type { ToolDefinition } from "../types.js";

const inputSchema = z.object({
  project_id: z.number().int().positive().describe("The project ID"),
  label_id: z.number().int().positive().describe("The label ID to remove"),
});

export const removeLabelFromProjectTool: ToolDefinition<typeof inputSchema> = {
  name: "remove_label_from_project",
  description: "Remove a label from a project.",
  inputSchema,
  annotations: {
    destructiveHint: true,
  },
  handler: async (args, client) => {
    await client.post(
      `/project-labels/remove-from-project/${args.project_id}`,
      {
        id: args.label_id,
      }
    );
    return {
      success: true,
      message: "Label removed from project successfully",
    };
  },
};
