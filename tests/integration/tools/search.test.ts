import { describe, it, expect, beforeEach } from "vitest";
import { FreeloHttpClient } from "../../../src/client/http-client.js";
import { searchTool } from "../../../src/tools/search/index.js";

describe("Search Tools Integration", () => {
  let client: FreeloHttpClient;

  beforeEach(() => {
    client = FreeloHttpClient.fromBasicAuth("test@example.com", "test-api-key", "TestAgent/1.0", "https://api.freelo.io/v1");
  });

  describe("search", () => {
    it("returns search results", async () => {
      const result = await searchTool.handler(
        { search_query: "test" },
        client
      );
      expect(result).toHaveProperty("total", 2);
      expect(result).toHaveProperty("data");
      expect(result.data).toHaveProperty("items");
      expect(result.data.items).toHaveLength(2);
    });

    it("accepts optional filters", async () => {
      const result = await searchTool.handler(
        {
          search_query: "test",
          entity_type: "task",
          projects_ids: [1],
          page: 0,
          limit: 10,
        },
        client
      );
      expect(result).toHaveProperty("data");
    });
  });
});
