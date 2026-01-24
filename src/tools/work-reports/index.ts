import { getWorkReportsTool } from "./get-work-reports.js";
import { createWorkReportTool } from "./create-work-report.js";
import { updateWorkReportTool } from "./update-work-report.js";
import { deleteWorkReportTool } from "./delete-work-report.js";

export const workReportTools = [
  getWorkReportsTool,
  createWorkReportTool,
  updateWorkReportTool,
  deleteWorkReportTool,
];

export {
  getWorkReportsTool,
  createWorkReportTool,
  updateWorkReportTool,
  deleteWorkReportTool,
};
