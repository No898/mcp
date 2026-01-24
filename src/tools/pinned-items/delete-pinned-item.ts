import { z } from "zod";
import type { ToolDefinition } from "../types.js";

const inputSchema = z.object({
  pinned_item_id: z.number().int().positive().describe("The pinned item ID to delete"),
});

export const deletePinnedItemTool: ToolDefinition<typeof inputSchema> = {
  name: "delete_pinned_item",
  description: "Delete a pinned item.",
  inputSchema,
  annotations: {
    destructiveHint: true,
  },
  handler: async (args, client) => {
    await client.delete(`/pinned-item/${args.pinned_item_id}`);
    return { success: true, message: "Pinned item deleted successfully" };
  },
};
