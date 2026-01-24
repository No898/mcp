import { z } from "zod";
import type { ToolDefinition } from "../types.js";

const inputSchema = z.object({
  note_id: z.number().int().positive().describe("The note ID"),
  name: z.string().min(1).optional().describe("Updated note name/title"),
  content: z.string().optional().describe("Updated note content (HTML supported)"),
});

export const updateNoteTool: ToolDefinition<typeof inputSchema> = {
  name: "update_note",
  description: "Update an existing note.",
  inputSchema,
  annotations: {
    idempotentHint: true,
  },
  handler: async (args, client) => {
    const { note_id, ...body } = args;
    return client.put(`/note/${note_id}`, body);
  },
};
