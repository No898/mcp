import { getUsersTool } from "./get-users.js";
import { getProjectManagerOfTool } from "./get-project-manager-of.js";
import { inviteUsersToProjectsTool } from "./invite-users-to-projects.js";
import { getUserOutOfOfficeTool } from "./get-user-out-of-office.js";
import { enableOutOfOfficeTool } from "./enable-out-of-office.js";
import { disableOutOfOfficeTool } from "./disable-out-of-office.js";

export const userTools = [
  getUsersTool,
  getProjectManagerOfTool,
  inviteUsersToProjectsTool,
  getUserOutOfOfficeTool,
  enableOutOfOfficeTool,
  disableOutOfOfficeTool,
];

export {
  getUsersTool,
  getProjectManagerOfTool,
  inviteUsersToProjectsTool,
  getUserOutOfOfficeTool,
  enableOutOfOfficeTool,
  disableOutOfOfficeTool,
};
