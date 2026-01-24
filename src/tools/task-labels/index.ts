import { createTaskLabelsTool } from "./create-task-labels.js";
import { addLabelsToTaskTool } from "./add-labels-to-task.js";
import { removeLabelsFromTaskTool } from "./remove-labels-from-task.js";

export const taskLabelTools = [
  createTaskLabelsTool,
  addLabelsToTaskTool,
  removeLabelsFromTaskTool,
];

export { createTaskLabelsTool, addLabelsToTaskTool, removeLabelsFromTaskTool };
