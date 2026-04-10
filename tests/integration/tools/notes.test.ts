import { describe, it, expect, beforeEach } from "vitest";
import { FreeloHttpClient } from "../../../src/client/http-client.js";
import {
  createNoteTool,
  getNoteTool,
  updateNoteTool,
  deleteNoteTool,
} from "../../../src/tools/notes/index.js";

describe("Note Tools Integration", () => {
  let client: FreeloHttpClient;

  beforeEach(() => {
    client = FreeloHttpClient.fromBasicAuth("test@example.com", "test-api-key", "TestAgent/1.0", "https://api.freelo.io/v1");
  });

  describe("get_note", () => {
    it("returns note details by ID", async () => {
      const result = await getNoteTool.handler({ note_id: 1 }, client);
      expect(result).toHaveProperty("id", 1);
      expect(result).toHaveProperty("name");
      expect(result).toHaveProperty("content");
    });

    it("throws error for non-existent note", async () => {
      await expect(
        getNoteTool.handler({ note_id: 404 }, client)
      ).rejects.toThrow();
    });
  });

  describe("create_note", () => {
    it("creates a new note", async () => {
      const result = await createNoteTool.handler(
        { project_id: 1, name: "New Note" },
        client
      );
      expect(result).toHaveProperty("id");
      expect(result).toHaveProperty("name");
    });

    it("creates a note with content", async () => {
      const result = await createNoteTool.handler(
        {
          project_id: 1,
          name: "Note with Content",
          content: "<p>Some HTML content</p>",
        },
        client
      );
      expect(result).toHaveProperty("id");
      expect(result).toHaveProperty("name");
    });
  });

  describe("update_note", () => {
    it("updates an existing note", async () => {
      const result = await updateNoteTool.handler(
        { note_id: 1, name: "Updated Note", content: "<p>Updated</p>" },
        client
      );
      expect(result).toHaveProperty("id", 1);
      expect(result).toHaveProperty("name", "Updated Note");
    });
  });

  describe("delete_note", () => {
    it("deletes a note", async () => {
      const result = await deleteNoteTool.handler({ note_id: 1 }, client);
      expect(result).toHaveProperty("success", true);
      expect(result).toHaveProperty("message");
    });
  });
});
