import { getAllCommentsTool } from "./get-all-comments.js";
import { addCommentTool } from "./add-comment.js";
import { updateCommentTool } from "./update-comment.js";

export const commentTools = [
  getAllCommentsTool,
  addCommentTool,
  updateCommentTool,
];

export { getAllCommentsTool, addCommentTool, updateCommentTool };
