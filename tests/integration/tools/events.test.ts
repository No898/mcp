import { describe, it, expect, beforeEach } from "vitest";
import { FreeloHttpClient } from "../../../src/client/http-client.js";
import { getEventsTool } from "../../../src/tools/events/index.js";

describe("Event Tools Integration", () => {
  let client: FreeloHttpClient;

  beforeEach(() => {
    client = FreeloHttpClient.fromBasicAuth("test@example.com", "test-api-key", "TestAgent/1.0", "https://api.freelo.io/v1");
  });

  describe("get_events", () => {
    it("returns paginated events", async () => {
      const result = await getEventsTool.handler({}, client);
      expect(result).toHaveProperty("total");
      expect(result).toHaveProperty("data");
      expect(result.data).toHaveProperty("events");
      expect(result.data.events).toHaveLength(1);
    });

    it("accepts optional filters", async () => {
      const result = await getEventsTool.handler(
        {
          projects_ids: [1],
          users_ids: [1],
          order: "asc",
          date_from: "2024-01-01",
          date_to: "2024-12-31",
          page: 0,
        },
        client
      );
      expect(result).toHaveProperty("data");
    });
  });
});
