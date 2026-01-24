import { getAvailableProjectLabelsTool } from "./get-available-project-labels.js";
import { updateProjectLabelTool } from "./update-project-label.js";
import { deleteProjectLabelTool } from "./delete-project-label.js";
import { addLabelToProjectTool } from "./add-label-to-project.js";
import { removeLabelFromProjectTool } from "./remove-label-from-project.js";

export const projectLabelTools = [
  getAvailableProjectLabelsTool,
  updateProjectLabelTool,
  deleteProjectLabelTool,
  addLabelToProjectTool,
  removeLabelFromProjectTool,
];

export {
  getAvailableProjectLabelsTool,
  updateProjectLabelTool,
  deleteProjectLabelTool,
  addLabelToProjectTool,
  removeLabelFromProjectTool,
};
