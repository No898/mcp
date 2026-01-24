import { z } from "zod";
import type { ToolDefinition } from "../types.js";

const inputSchema = z.object({
  note_id: z.number().int().positive().describe("The note ID"),
});

export const getNoteTool: ToolDefinition<typeof inputSchema> = {
  name: "get_note",
  description: "Get a specific note by ID.",
  inputSchema,
  annotations: {
    readOnlyHint: true,
  },
  handler: async (args, client) => {
    return client.get(`/note/${args.note_id}`);
  },
};
