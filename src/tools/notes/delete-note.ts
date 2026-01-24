import { z } from "zod";
import type { ToolDefinition } from "../types.js";

const inputSchema = z.object({
  note_id: z.number().int().positive().describe("The note ID to delete"),
});

export const deleteNoteTool: ToolDefinition<typeof inputSchema> = {
  name: "delete_note",
  description: "Delete a note.",
  inputSchema,
  annotations: {
    destructiveHint: true,
  },
  handler: async (args, client) => {
    await client.delete(`/note/${args.note_id}`);
    return { success: true, message: "Note deleted successfully" };
  },
};
