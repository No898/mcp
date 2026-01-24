import { getAllTasklistsTool } from "./get-all-tasklists.js";
import { getTasklistTool } from "./get-tasklist.js";
import { getProjectTasklistsTool } from "./get-project-tasklists.js";
import { createTasklistTool } from "./create-tasklist.js";
import { createTasklistFromTemplateTool } from "./create-tasklist-from-template.js";
import { getAssignableWorkersTool } from "./get-assignable-workers.js";

export const tasklistTools = [
  getAllTasklistsTool,
  getTasklistTool,
  getProjectTasklistsTool,
  createTasklistTool,
  createTasklistFromTemplateTool,
  getAssignableWorkersTool,
];

export {
  getAllTasklistsTool,
  getTasklistTool,
  getProjectTasklistsTool,
  createTasklistTool,
  createTasklistFromTemplateTool,
  getAssignableWorkersTool,
};
