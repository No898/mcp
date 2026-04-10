import { describe, it, expect, beforeEach } from "vitest";
import { FreeloHttpClient } from "../../../src/client/http-client.js";
import {
  getNotificationsTool,
  markNotificationReadTool,
  markNotificationUnreadTool,
} from "../../../src/tools/notifications/index.js";

describe("Notification Tools Integration", () => {
  let client: FreeloHttpClient;

  beforeEach(() => {
    client = FreeloHttpClient.fromBasicAuth("test@example.com", "test-api-key", "TestAgent/1.0", "https://api.freelo.io/v1");
  });

  describe("get_notifications", () => {
    it("returns paginated notifications", async () => {
      const result = await getNotificationsTool.handler({}, client);
      expect(result).toHaveProperty("total");
      expect(result).toHaveProperty("data");
      expect(result.data).toHaveProperty("notifications");
      expect(result.data.notifications).toHaveLength(1);
    });

    it("accepts optional filters", async () => {
      const result = await getNotificationsTool.handler(
        { projects_ids: [1], only_unread: true, order: "desc", page: 0 },
        client
      );
      expect(result).toHaveProperty("data");
    });
  });

  describe("mark_notification_read", () => {
    it("marks a notification as read", async () => {
      const result = await markNotificationReadTool.handler(
        { notification_id: 1 },
        client
      );
      expect(result).toHaveProperty("id", 1);
      expect(result).toHaveProperty("read", true);
    });
  });

  describe("mark_notification_unread", () => {
    it("marks a notification as unread", async () => {
      const result = await markNotificationUnreadTool.handler(
        { notification_id: 1 },
        client
      );
      expect(result).toHaveProperty("id", 1);
      expect(result).toHaveProperty("read", false);
    });
  });
});
