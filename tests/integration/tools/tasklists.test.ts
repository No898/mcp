import { describe, it, expect, beforeEach } from "vitest";
import { FreeloHttpClient } from "../../../src/client/http-client.js";
import {
  getAllTasklistsTool,
  getTasklistTool,
  getProjectTasklistsTool,
  createTasklistTool,
  createTasklistFromTemplateTool,
  getAssignableWorkersTool,
} from "../../../src/tools/tasklists/index.js";

describe("Tasklist Tools Integration", () => {
  let client: FreeloHttpClient;

  beforeEach(() => {
    client = FreeloHttpClient.fromBasicAuth("test@example.com", "test-api-key", "TestAgent/1.0", "https://api.freelo.io/v1");
  });

  describe("get_all_tasklists", () => {
    it("returns paginated response with tasklists", async () => {
      const result = await getAllTasklistsTool.handler({}, client) as {
        total: number;
        count: number;
        page: number;
        per_page: number;
        data: { tasklists: Array<{ id: number; name: string }> };
      };
      expect(result).toHaveProperty("total");
      expect(result).toHaveProperty("data");
      expect(result.data).toHaveProperty("tasklists");
      expect(Array.isArray(result.data.tasklists)).toBe(true);
      expect(result.data.tasklists.length).toBeGreaterThan(0);
      expect(result.data.tasklists[0]).toHaveProperty("id");
      expect(result.data.tasklists[0]).toHaveProperty("name");
    });

    it("accepts pagination parameters", async () => {
      const result = await getAllTasklistsTool.handler(
        { page: 0 },
        client
      ) as { data: { tasklists: unknown[] } };
      expect(result).toHaveProperty("data");
      expect(Array.isArray(result.data.tasklists)).toBe(true);
    });
  });

  describe("get_tasklist", () => {
    it("returns tasklist details by ID", async () => {
      const result = await getTasklistTool.handler({ tasklist_id: 1 }, client);
      expect(result).toHaveProperty("id", 1);
      expect(result).toHaveProperty("name");
      expect(result).toHaveProperty("state");
    });

    it("throws error for non-existent tasklist", async () => {
      await expect(
        getTasklistTool.handler({ tasklist_id: 404 }, client)
      ).rejects.toThrow();
    });
  });

  describe("get_project_tasklists", () => {
    it("returns tasklists for a project", async () => {
      const result = await getProjectTasklistsTool.handler(
        { project_id: 1 },
        client
      ) as Array<{ id: number; name: string }>;
      expect(Array.isArray(result)).toBe(true);
      expect(result.length).toBeGreaterThan(0);
      expect(result[0]).toHaveProperty("id");
      expect(result[0]).toHaveProperty("name");
    });
  });

  describe("create_tasklist", () => {
    it("creates a new tasklist", async () => {
      const result = await createTasklistTool.handler(
        { project_id: 1, name: "New Tasklist" },
        client
      );
      expect(result).toHaveProperty("id");
      expect(result).toHaveProperty("name");
    });
  });

  describe("create_tasklist_from_template", () => {
    it("creates a tasklist from a template", async () => {
      const result = await createTasklistFromTemplateTool.handler(
        { template_tasklist_id: 1, project_id: 1 },
        client
      );
      expect(result).toHaveProperty("id");
      expect(result).toHaveProperty("name");
    });
  });

  describe("get_assignable_workers", () => {
    it("returns assignable workers for a tasklist", async () => {
      const result = await getAssignableWorkersTool.handler(
        { project_id: 1, tasklist_id: 1 },
        client
      ) as Array<{ id: number; fullname: string }>;
      expect(Array.isArray(result)).toBe(true);
      expect(result.length).toBeGreaterThan(0);
      expect(result[0]).toHaveProperty("id");
      expect(result[0]).toHaveProperty("fullname");
    });
  });
});
