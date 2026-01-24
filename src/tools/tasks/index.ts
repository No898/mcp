import { getAllTasksTool } from "./get-all-tasks.js";
import { getTaskTool } from "./get-task.js";
import { getTasksByProjectTool } from "./get-tasks-by-project.js";
import { getTasksByTasklistTool } from "./get-tasks-by-tasklist.js";
import { getTasksByWorkerTool } from "./get-tasks-by-worker.js";
import { getOverdueTasksTool } from "./get-overdue-tasks.js";
import { getFinishedTasksTool } from "./get-finished-tasks.js";
import { createTaskTool } from "./create-task.js";
import { createTaskFromTemplateTool } from "./create-task-from-template.js";
import { updateTaskTool } from "./update-task.js";
import { deleteTaskTool } from "./delete-task.js";
import { finishTaskTool } from "./finish-task.js";
import { activateTaskTool } from "./activate-task.js";
import { moveTaskTool } from "./move-task.js";
import { getTaskDescriptionTool } from "./get-task-description.js";
import { setTaskDescriptionTool } from "./set-task-description.js";
import { setTaskTotalTimeEstimateTool } from "./set-task-total-time-estimate.js";
import { deleteTaskTotalTimeEstimateTool } from "./delete-task-total-time-estimate.js";
import { setTaskUserTimeEstimateTool } from "./set-task-user-time-estimate.js";
import { deleteTaskUserTimeEstimateTool } from "./delete-task-user-time-estimate.js";
import { createTaskReminderTool } from "./create-task-reminder.js";
import { deleteTaskReminderTool } from "./delete-task-reminder.js";
import { getTaskPublicLinkTool } from "./get-task-public-link.js";
import { deleteTaskPublicLinkTool } from "./delete-task-public-link.js";

export const taskTools = [
  getAllTasksTool,
  getTaskTool,
  getTasksByProjectTool,
  getTasksByTasklistTool,
  getTasksByWorkerTool,
  getOverdueTasksTool,
  getFinishedTasksTool,
  createTaskTool,
  createTaskFromTemplateTool,
  updateTaskTool,
  deleteTaskTool,
  finishTaskTool,
  activateTaskTool,
  moveTaskTool,
  getTaskDescriptionTool,
  setTaskDescriptionTool,
  setTaskTotalTimeEstimateTool,
  deleteTaskTotalTimeEstimateTool,
  setTaskUserTimeEstimateTool,
  deleteTaskUserTimeEstimateTool,
  createTaskReminderTool,
  deleteTaskReminderTool,
  getTaskPublicLinkTool,
  deleteTaskPublicLinkTool,
];

export {
  getAllTasksTool,
  getTaskTool,
  getTasksByProjectTool,
  getTasksByTasklistTool,
  getTasksByWorkerTool,
  getOverdueTasksTool,
  getFinishedTasksTool,
  createTaskTool,
  createTaskFromTemplateTool,
  updateTaskTool,
  deleteTaskTool,
  finishTaskTool,
  activateTaskTool,
  moveTaskTool,
  getTaskDescriptionTool,
  setTaskDescriptionTool,
  setTaskTotalTimeEstimateTool,
  deleteTaskTotalTimeEstimateTool,
  setTaskUserTimeEstimateTool,
  deleteTaskUserTimeEstimateTool,
  createTaskReminderTool,
  deleteTaskReminderTool,
  getTaskPublicLinkTool,
  deleteTaskPublicLinkTool,
};
