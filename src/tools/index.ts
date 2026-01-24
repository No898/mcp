import { projectTools } from "./projects/index.js";
import { taskTools } from "./tasks/index.js";
import { tasklistTools } from "./tasklists/index.js";
import { subtaskTools } from "./subtasks/index.js";
import { commentTools } from "./comments/index.js";
import { timeTrackingTools } from "./time-tracking/index.js";
import { workReportTools } from "./work-reports/index.js";
import { userTools } from "./users/index.js";
import { fileTools } from "./files/index.js";
import { customFieldTools } from "./custom-fields/index.js";
import { searchTools } from "./search/index.js";
import { notificationTools } from "./notifications/index.js";
import { eventTools } from "./events/index.js";
import { noteTools } from "./notes/index.js";
import { projectLabelTools } from "./project-labels/index.js";
import { taskLabelTools } from "./task-labels/index.js";
import { invoicingTools } from "./invoicing/index.js";
import { pinnedItemTools } from "./pinned-items/index.js";
import { stateTools } from "./states/index.js";
import type { ToolDefinition } from "./types.js";

/**
 * All available tools, combined from all categories
 */
export const allTools: ToolDefinition[] = [
  ...projectTools,
  ...taskTools,
  ...tasklistTools,
  ...subtaskTools,
  ...commentTools,
  ...timeTrackingTools,
  ...workReportTools,
  ...userTools,
  ...fileTools,
  ...customFieldTools,
  ...searchTools,
  ...notificationTools,
  ...eventTools,
  ...noteTools,
  ...projectLabelTools,
  ...taskLabelTools,
  ...invoicingTools,
  ...pinnedItemTools,
  ...stateTools,
];

// Re-export individual tool categories
export {
  projectTools,
  taskTools,
  tasklistTools,
  subtaskTools,
  commentTools,
  timeTrackingTools,
  workReportTools,
  userTools,
  fileTools,
  customFieldTools,
  searchTools,
  notificationTools,
  eventTools,
  noteTools,
  projectLabelTools,
  taskLabelTools,
  invoicingTools,
  pinnedItemTools,
  stateTools,
};

// Re-export types
export * from "./types.js";
