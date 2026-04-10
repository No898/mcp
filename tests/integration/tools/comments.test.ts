import { describe, it, expect, beforeEach } from "vitest";
import { FreeloHttpClient } from "../../../src/client/http-client.js";
import {
  getAllCommentsTool,
  addCommentTool,
  updateCommentTool,
} from "../../../src/tools/comments/index.js";

describe("Comment Tools Integration", () => {
  let client: FreeloHttpClient;

  beforeEach(() => {
    client = FreeloHttpClient.fromBasicAuth("test@example.com", "test-api-key", "TestAgent/1.0", "https://api.freelo.io/v1");
  });

  describe("get_all_comments", () => {
    it("returns paginated response with comments", async () => {
      const result = await getAllCommentsTool.handler({}, client) as {
        total: number;
        count: number;
        page: number;
        per_page: number;
        data: { comments: Array<{ id: number; content: string }> };
      };
      expect(result).toHaveProperty("total");
      expect(result).toHaveProperty("data");
      expect(result.data).toHaveProperty("comments");
      expect(Array.isArray(result.data.comments)).toBe(true);
      expect(result.data.comments.length).toBeGreaterThan(0);
      expect(result.data.comments[0]).toHaveProperty("id");
      expect(result.data.comments[0]).toHaveProperty("content");
    });

    it("accepts pagination parameters", async () => {
      const result = await getAllCommentsTool.handler(
        { page: 0 },
        client
      ) as { data: { comments: unknown[] } };
      expect(result).toHaveProperty("data");
      expect(Array.isArray(result.data.comments)).toBe(true);
    });
  });

  describe("add_comment", () => {
    it("adds a comment to a task", async () => {
      const result = await addCommentTool.handler(
        { task_id: 1, content: "New comment" },
        client
      );
      expect(result).toHaveProperty("id");
      expect(result).toHaveProperty("content");
    });
  });

  describe("update_comment", () => {
    it("updates an existing comment", async () => {
      const result = await updateCommentTool.handler(
        { comment_id: 1, content: "Updated comment content" },
        client
      );
      expect(result).toHaveProperty("id", 1);
      expect(result).toHaveProperty("content", "Updated comment content");
    });
  });
});
