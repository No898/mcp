import { describe, it, expect, beforeEach } from "vitest";
import { FreeloHttpClient } from "../../../src/client/http-client.js";
import {
  createTaskLabelsTool,
  addLabelsToTaskTool,
  removeLabelsFromTaskTool,
} from "../../../src/tools/task-labels/index.js";

describe("Task Label Tools Integration", () => {
  let client: FreeloHttpClient;

  beforeEach(() => {
    client = FreeloHttpClient.fromBasicAuth("test@example.com", "test-api-key", "TestAgent/1.0", "https://api.freelo.io/v1");
  });

  describe("create_task_labels", () => {
    it("creates a new task label", async () => {
      const result = await createTaskLabelsTool.handler(
        { name: "Bug", color: "#ff0000" },
        client
      );
      expect(result).toBeInstanceOf(Array);
      expect(result[0]).toHaveProperty("uuid");
      expect(result[0]).toHaveProperty("name", "Bug");
    });

    it("creates a label without color", async () => {
      const result = await createTaskLabelsTool.handler(
        { name: "Feature" },
        client
      );
      expect(result).toBeInstanceOf(Array);
      expect(result[0]).toHaveProperty("name", "Feature");
    });
  });

  describe("add_labels_to_task", () => {
    it("adds labels to a task", async () => {
      const result = await addLabelsToTaskTool.handler(
        { task_id: 1, labels: [{ name: "Bug" }] },
        client
      );
      expect(result).toHaveProperty("id", 1);
      expect(result).toHaveProperty("labels");
    });
  });

  describe("remove_labels_from_task", () => {
    it("removes labels from a task", async () => {
      const result = await removeLabelsFromTaskTool.handler(
        { task_id: 1, labels: [{ name: "Bug" }] },
        client
      );
      expect(result).toHaveProperty("id", 1);
      expect(result).toHaveProperty("labels");
      expect(result.labels).toHaveLength(0);
    });
  });
});
