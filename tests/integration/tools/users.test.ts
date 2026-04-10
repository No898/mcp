import { describe, it, expect, beforeEach } from "vitest";
import { FreeloHttpClient } from "../../../src/client/http-client.js";
import {
  getUsersTool,
  getProjectManagerOfTool,
  inviteUsersToProjectsTool,
  getUserOutOfOfficeTool,
  enableOutOfOfficeTool,
  disableOutOfOfficeTool,
} from "../../../src/tools/users/index.js";

describe("User Tools Integration", () => {
  let client: FreeloHttpClient;

  beforeEach(() => {
    client = FreeloHttpClient.fromBasicAuth("test@example.com", "test-api-key", "TestAgent/1.0", "https://api.freelo.io/v1");
  });

  describe("get_users", () => {
    it("returns list of users", async () => {
      const result = await getUsersTool.handler({}, client) as Array<{
        id: number;
        fullname: string;
        email: string;
      }>;
      expect(Array.isArray(result)).toBe(true);
      expect(result.length).toBeGreaterThan(0);
      expect(result[0]).toHaveProperty("id");
      expect(result[0]).toHaveProperty("fullname");
      expect(result[0]).toHaveProperty("email");
    });
  });

  describe("get_project_manager_of", () => {
    it("returns list of projects where user is manager", async () => {
      const result = await getProjectManagerOfTool.handler({}, client) as Array<{
        id: number;
        name: string;
      }>;
      expect(Array.isArray(result)).toBe(true);
      expect(result.length).toBeGreaterThan(0);
      expect(result[0]).toHaveProperty("id");
      expect(result[0]).toHaveProperty("name");
    });
  });

  describe("invite_users_to_projects", () => {
    it("invites users to projects", async () => {
      const result = await inviteUsersToProjectsTool.handler(
        {
          project_ids: [1],
          emails: ["invited@example.com"],
        },
        client
      );
      expect(result).toHaveProperty("success", true);
    });
  });

  describe("get_user_out_of_office", () => {
    it("returns out-of-office status for a user", async () => {
      const result = await getUserOutOfOfficeTool.handler(
        { user_id: 1 },
        client
      );
      expect(result).toHaveProperty("enabled");
      expect(result).toHaveProperty("date_to");
    });

    it("throws error for non-existent user", async () => {
      await expect(
        getUserOutOfOfficeTool.handler({ user_id: 404 }, client)
      ).rejects.toThrow();
    });
  });

  describe("enable_out_of_office", () => {
    it("enables out-of-office for a user", async () => {
      const result = await enableOutOfOfficeTool.handler(
        { user_id: 1, date_to: "2024-02-01", message: "On vacation" },
        client
      );
      expect(result).toHaveProperty("enabled", true);
      expect(result).toHaveProperty("date_to");
    });
  });

  describe("disable_out_of_office", () => {
    it("disables out-of-office for a user", async () => {
      const result = await disableOutOfOfficeTool.handler(
        { user_id: 1 },
        client
      );
      expect(result).toHaveProperty("success", true);
      expect(result).toHaveProperty("message");
    });
  });
});
