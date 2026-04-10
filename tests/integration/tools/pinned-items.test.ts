import { describe, it, expect, beforeEach } from "vitest";
import { FreeloHttpClient } from "../../../src/client/http-client.js";
import {
  getPinnedItemsTool,
  createPinnedItemTool,
  deletePinnedItemTool,
} from "../../../src/tools/pinned-items/index.js";

describe("Pinned Item Tools Integration", () => {
  let client: FreeloHttpClient;

  beforeEach(() => {
    client = FreeloHttpClient.fromBasicAuth("test@example.com", "test-api-key", "TestAgent/1.0", "https://api.freelo.io/v1");
  });

  describe("get_pinned_items", () => {
    it("returns pinned items for a project", async () => {
      const result = await getPinnedItemsTool.handler({ project_id: 1 }, client);
      expect(result).toBeInstanceOf(Array);
      expect(result).toHaveLength(1);
      expect(result[0]).toHaveProperty("id");
      expect(result[0]).toHaveProperty("name");
      expect(result[0]).toHaveProperty("url");
    });
  });

  describe("create_pinned_item", () => {
    it("creates a new pinned item", async () => {
      const result = await createPinnedItemTool.handler(
        { project_id: 1, url: "https://docs.example.com", name: "Documentation" },
        client
      );
      expect(result).toHaveProperty("id");
      expect(result).toHaveProperty("name", "Documentation");
      expect(result).toHaveProperty("url", "https://docs.example.com");
      expect(result).toHaveProperty("project_id", 1);
    });
  });

  describe("delete_pinned_item", () => {
    it("deletes a pinned item", async () => {
      const result = await deletePinnedItemTool.handler({ pinned_item_id: 1 }, client);
      expect(result).toHaveProperty("success", true);
      expect(result).toHaveProperty("message");
    });
  });
});
