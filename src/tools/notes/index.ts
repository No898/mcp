import { createNoteTool } from "./create-note.js";
import { getNoteTool } from "./get-note.js";
import { updateNoteTool } from "./update-note.js";
import { deleteNoteTool } from "./delete-note.js";

export const noteTools = [
  createNoteTool,
  getNoteTool,
  updateNoteTool,
  deleteNoteTool,
];

export { createNoteTool, getNoteTool, updateNoteTool, deleteNoteTool };
