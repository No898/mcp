import { describe, it, expect, beforeEach } from "vitest";
import { FreeloHttpClient } from "../../../src/client/http-client.js";
import {
  getAvailableProjectLabelsTool,
  updateProjectLabelTool,
  deleteProjectLabelTool,
  addLabelToProjectTool,
  removeLabelFromProjectTool,
} from "../../../src/tools/project-labels/index.js";

describe("Project Label Tools Integration", () => {
  let client: FreeloHttpClient;

  beforeEach(() => {
    client = FreeloHttpClient.fromBasicAuth("test@example.com", "test-api-key", "TestAgent/1.0", "https://api.freelo.io/v1");
  });

  describe("get_available_project_labels", () => {
    it("returns all available labels", async () => {
      const result = await getAvailableProjectLabelsTool.handler({}, client);
      expect(result).toBeInstanceOf(Array);
      expect(result).toHaveLength(2);
      expect(result[0]).toHaveProperty("id");
      expect(result[0]).toHaveProperty("name");
      expect(result[0]).toHaveProperty("color");
    });
  });

  describe("update_project_label", () => {
    it("updates a label name and color", async () => {
      const result = await updateProjectLabelTool.handler(
        { label_id: 1, name: "Critical", color: "#cc0000" },
        client
      );
      expect(result).toHaveProperty("id", 1);
      expect(result).toHaveProperty("name", "Critical");
      expect(result).toHaveProperty("color", "#cc0000");
    });
  });

  describe("delete_project_label", () => {
    it("deletes a label", async () => {
      const result = await deleteProjectLabelTool.handler({ label_id: 1 }, client);
      expect(result).toHaveProperty("success", true);
      expect(result).toHaveProperty("message");
    });
  });

  describe("add_label_to_project", () => {
    it("adds a label to a project", async () => {
      const result = await addLabelToProjectTool.handler(
        { project_id: 1, label_id: 2 },
        client
      );
      expect(result).toHaveProperty("project_id", 1);
      expect(result).toHaveProperty("label_id", 2);
    });
  });

  describe("remove_label_from_project", () => {
    it("removes a label from a project", async () => {
      const result = await removeLabelFromProjectTool.handler(
        { project_id: 1, label_id: 2 },
        client
      );
      expect(result).toHaveProperty("success", true);
      expect(result).toHaveProperty("message");
    });
  });
});
