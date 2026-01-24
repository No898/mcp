import { getNotificationsTool } from "./get-notifications.js";
import { markNotificationReadTool } from "./mark-notification-read.js";
import { markNotificationUnreadTool } from "./mark-notification-unread.js";

export const notificationTools = [
  getNotificationsTool,
  markNotificationReadTool,
  markNotificationUnreadTool,
];

export {
  getNotificationsTool,
  markNotificationReadTool,
  markNotificationUnreadTool,
};
