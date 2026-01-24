import { z } from "zod";
import type { ToolDefinition } from "../types.js";

const inputSchema = z.object({
  project_id: z.number().int().positive().describe("The project ID"),
  label_id: z.number().int().positive().describe("The label ID to add"),
});

export const addLabelToProjectTool: ToolDefinition<typeof inputSchema> = {
  name: "add_label_to_project",
  description: "Add a label to a project.",
  inputSchema,
  annotations: {
    idempotentHint: false,
  },
  handler: async (args, client) => {
    const { project_id, label_id } = args;
    return client.post(`/project/${project_id}/label`, { label_id });
  },
};
