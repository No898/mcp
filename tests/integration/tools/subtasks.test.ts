import { describe, it, expect, beforeEach } from "vitest";
import { FreeloHttpClient } from "../../../src/client/http-client.js";
import {
  getSubtasksTool,
  createSubtaskTool,
} from "../../../src/tools/subtasks/index.js";

describe("Subtask Tools Integration", () => {
  let client: FreeloHttpClient;

  beforeEach(() => {
    client = FreeloHttpClient.fromBasicAuth("test@example.com", "test-api-key", "TestAgent/1.0", "https://api.freelo.io/v1");
  });

  describe("get_subtasks", () => {
    it("returns subtasks for a task", async () => {
      const result = await getSubtasksTool.handler(
        { task_id: 1 },
        client
      ) as Array<{ id: number; name: string; finished: boolean }>;
      expect(Array.isArray(result)).toBe(true);
      expect(result.length).toBeGreaterThan(0);
      expect(result[0]).toHaveProperty("id");
      expect(result[0]).toHaveProperty("name");
      expect(result[0]).toHaveProperty("finished");
    });
  });

  describe("create_subtask", () => {
    it("creates a new subtask", async () => {
      const result = await createSubtaskTool.handler(
        { task_id: 1, name: "New Subtask" },
        client
      );
      expect(result).toHaveProperty("id");
      expect(result).toHaveProperty("name");
    });

    it("creates a subtask with finished flag", async () => {
      const result = await createSubtaskTool.handler(
        { task_id: 1, name: "Finished Subtask", finished: true },
        client
      );
      expect(result).toHaveProperty("id");
      expect(result).toHaveProperty("name");
    });
  });
});
