import { z } from "zod";
import type { ToolDefinition } from "../types.js";

const inputSchema = z.object({
  label_id: z.number().int().positive().describe("The project label ID"),
  name: z.string().min(1).optional().describe("New name for the label"),
  color: z.string().optional().describe("New color for the label (hex code)"),
});

export const updateProjectLabelTool: ToolDefinition<typeof inputSchema> = {
  name: "update_project_label",
  description: "Update a project label's name or color.",
  inputSchema,
  annotations: {
    idempotentHint: true,
  },
  handler: async (args, client) => {
    const { label_id, ...body } = args;
    return client.put(`/project-label/${label_id}`, body);
  },
};
