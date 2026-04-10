import { describe, it, expect, beforeEach } from "vitest";
import { FreeloHttpClient } from "../../../src/client/http-client.js";
import {
  getProjectsTool,
  getAllProjectsTool,
  getProjectTool,
  createProjectTool,
  deleteProjectTool,
  archiveProjectTool,
  activateProjectTool,
} from "../../../src/tools/projects/index.js";

describe("Project Tools Integration", () => {
  let client: FreeloHttpClient;

  beforeEach(() => {
    client = FreeloHttpClient.fromBasicAuth("test@example.com", "test-api-key", "TestAgent/1.0", "https://api.freelo.io/v1");
  });

  describe("get_projects", () => {
    it("returns array of projects with tasklists", async () => {
      const result = await getProjectsTool.handler({}, client);
      expect(Array.isArray(result)).toBe(true);
      expect(result.length).toBeGreaterThan(0);
      expect(result[0]).toHaveProperty("id");
      expect(result[0]).toHaveProperty("name");
      expect(result[0]).toHaveProperty("tasklists");
    });

    it("accepts ordering parameters", async () => {
      const result = await getProjectsTool.handler(
        { order_by: "name", order: "asc" },
        client
      );
      expect(Array.isArray(result)).toBe(true);
    });
  });

  describe("get_all_projects", () => {
    it("returns paginated response with projects", async () => {
      const result = await getAllProjectsTool.handler({}, client) as {
        total: number;
        count: number;
        page: number;
        per_page: number;
        data: { projects: Array<{ id: number; name: string }> };
      };
      expect(result).toHaveProperty("total");
      expect(result).toHaveProperty("data");
      expect(result.data).toHaveProperty("projects");
      expect(Array.isArray(result.data.projects)).toBe(true);
    });
  });

  describe("get_project", () => {
    it("returns project details by ID", async () => {
      const result = await getProjectTool.handler({ project_id: 1 }, client);
      expect(result).toHaveProperty("id", 1);
      expect(result).toHaveProperty("name");
    });

    it("throws error for non-existent project", async () => {
      await expect(
        getProjectTool.handler({ project_id: 404 }, client)
      ).rejects.toThrow();
    });
  });

  describe("create_project", () => {
    it("creates a new project", async () => {
      const result = await createProjectTool.handler(
        {
          name: "New Project",
          currency_iso: "CZK",
        },
        client
      );
      expect(result).toHaveProperty("id");
      expect(result).toHaveProperty("name");
    });
  });

  describe("delete_project", () => {
    it("deletes a project", async () => {
      // Should not throw
      await deleteProjectTool.handler({ project_id: 1 }, client);
    });
  });

  describe("archive_project", () => {
    it("archives a project", async () => {
      const result = await archiveProjectTool.handler({ project_id: 1 }, client);
      expect(result).toHaveProperty("state");
      expect(result.state).toHaveProperty("state", "archived");
    });
  });

  describe("activate_project", () => {
    it("activates a project", async () => {
      const result = await activateProjectTool.handler({ project_id: 1 }, client);
      expect(result).toHaveProperty("id", 1);
    });
  });
});
