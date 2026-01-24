import { getPinnedItemsTool } from "./get-pinned-items.js";
import { createPinnedItemTool } from "./create-pinned-item.js";
import { deletePinnedItemTool } from "./delete-pinned-item.js";

export const pinnedItemTools = [
  getPinnedItemsTool,
  createPinnedItemTool,
  deletePinnedItemTool,
];

export { getPinnedItemsTool, createPinnedItemTool, deletePinnedItemTool };
