import { z } from "zod";
import type { ToolDefinition } from "../types.js";

const inputSchema = z.object({
  project_id: z.number().int().positive().describe("The project ID"),
  name: z.string().min(1).describe("Note name/title"),
  content: z.string().optional().describe("Note content (HTML supported)"),
});

export const createNoteTool: ToolDefinition<typeof inputSchema> = {
  name: "create_note",
  description: "Create a new note in a project.",
  inputSchema,
  annotations: {
    idempotentHint: false,
  },
  handler: async (args, client) => {
    const { project_id, ...body } = args;
    return client.post(`/project/${project_id}/notes`, body);
  },
};
