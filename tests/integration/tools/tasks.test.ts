import { describe, it, expect, beforeEach } from "vitest";
import { FreeloHttpClient } from "../../../src/client/http-client.js";
import {
  getAllTasksTool,
  getTaskTool,
  createTaskTool,
  deleteTaskTool,
  finishTaskTool,
  activateTaskTool,
} from "../../../src/tools/tasks/index.js";

describe("Task Tools Integration", () => {
  let client: FreeloHttpClient;

  beforeEach(() => {
    client = FreeloHttpClient.fromBasicAuth("test@example.com", "test-api-key", "TestAgent/1.0", "https://api.freelo.io/v1");
  });

  describe("get_all_tasks", () => {
    it("returns paginated response with tasks", async () => {
      const result = await getAllTasksTool.handler({}, client) as {
        total: number;
        count: number;
        page: number;
        per_page: number;
        data: { tasks: Array<{ id: number; name: string }> };
      };
      expect(result).toHaveProperty("total");
      expect(result).toHaveProperty("data");
      expect(result.data).toHaveProperty("tasks");
      expect(Array.isArray(result.data.tasks)).toBe(true);
      expect(result.data.tasks.length).toBeGreaterThan(0);
      expect(result.data.tasks[0]).toHaveProperty("id");
      expect(result.data.tasks[0]).toHaveProperty("name");
    });

    it("accepts pagination parameters", async () => {
      const result = await getAllTasksTool.handler(
        { page: 0, order_by: "priority", order: "asc" },
        client
      ) as { data: { tasks: unknown[] } };
      expect(result).toHaveProperty("data");
      expect(Array.isArray(result.data.tasks)).toBe(true);
    });
  });

  describe("get_task", () => {
    it("returns task details by ID", async () => {
      const result = await getTaskTool.handler({ task_id: 1 }, client);
      expect(result).toHaveProperty("id", 1);
      expect(result).toHaveProperty("name");
      expect(result).toHaveProperty("state");
    });

    it("throws error for non-existent task", async () => {
      await expect(
        getTaskTool.handler({ task_id: 404 }, client)
      ).rejects.toThrow();
    });
  });

  describe("create_task", () => {
    it("creates a new task", async () => {
      const result = await createTaskTool.handler(
        {
          project_id: 1,
          tasklist_id: 1,
          name: "New Task",
        },
        client
      );
      expect(result).toHaveProperty("id");
      expect(result).toHaveProperty("name");
    });

    it("creates a task with all optional fields", async () => {
      const result = await createTaskTool.handler(
        {
          project_id: 1,
          tasklist_id: 1,
          name: "Full Task",
          worker_id: 1,
          due_date: "2024-12-31",
          priority: "h",
        },
        client
      );
      expect(result).toHaveProperty("id");
    });
  });

  describe("delete_task", () => {
    it("deletes a task", async () => {
      // Should not throw
      await deleteTaskTool.handler({ task_id: 1 }, client);
    });
  });

  describe("finish_task", () => {
    it("finishes a task", async () => {
      const result = await finishTaskTool.handler({ task_id: 1 }, client);
      expect(result).toHaveProperty("state");
      expect(result.state).toHaveProperty("state", "finished");
    });
  });

  describe("activate_task", () => {
    it("activates a task", async () => {
      const result = await activateTaskTool.handler({ task_id: 1 }, client);
      expect(result).toHaveProperty("id", 1);
    });
  });
});
