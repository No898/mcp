import { getProjectsTool } from "./get-projects.js";
import { getAllProjectsTool } from "./get-all-projects.js";
import { getProjectTool } from "./get-project.js";
import { createProjectTool } from "./create-project.js";
import { deleteProjectTool } from "./delete-project.js";
import { archiveProjectTool } from "./archive-project.js";
import { activateProjectTool } from "./activate-project.js";
import { getInvitedProjectsTool } from "./get-invited-projects.js";
import { getArchivedProjectsTool } from "./get-archived-projects.js";
import { getTemplateProjectsTool } from "./get-template-projects.js";
import { getUserProjectsTool } from "./get-user-projects.js";
import { createProjectFromTemplateTool } from "./create-project-from-template.js";
import { getProjectWorkersTool } from "./get-project-workers.js";
import { removeProjectWorkersByIdsTool } from "./remove-project-workers-by-ids.js";
import { removeProjectWorkersByEmailsTool } from "./remove-project-workers-by-emails.js";

export const projectTools = [
  getProjectsTool,
  getAllProjectsTool,
  getProjectTool,
  createProjectTool,
  deleteProjectTool,
  archiveProjectTool,
  activateProjectTool,
  getInvitedProjectsTool,
  getArchivedProjectsTool,
  getTemplateProjectsTool,
  getUserProjectsTool,
  createProjectFromTemplateTool,
  getProjectWorkersTool,
  removeProjectWorkersByIdsTool,
  removeProjectWorkersByEmailsTool,
];

export {
  getProjectsTool,
  getAllProjectsTool,
  getProjectTool,
  createProjectTool,
  deleteProjectTool,
  archiveProjectTool,
  activateProjectTool,
  getInvitedProjectsTool,
  getArchivedProjectsTool,
  getTemplateProjectsTool,
  getUserProjectsTool,
  createProjectFromTemplateTool,
  getProjectWorkersTool,
  removeProjectWorkersByIdsTool,
  removeProjectWorkersByEmailsTool,
};
