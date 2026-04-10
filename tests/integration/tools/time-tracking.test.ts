import { describe, it, expect, beforeEach } from "vitest";
import { FreeloHttpClient } from "../../../src/client/http-client.js";
import {
  startTimeTrackingTool,
  stopTimeTrackingTool,
  editTimeTrackingTool,
} from "../../../src/tools/time-tracking/index.js";

describe("Time Tracking Tools Integration", () => {
  let client: FreeloHttpClient;

  beforeEach(() => {
    client = FreeloHttpClient.fromBasicAuth("test@example.com", "test-api-key", "TestAgent/1.0", "https://api.freelo.io/v1");
  });

  describe("start_time_tracking", () => {
    it("starts tracking time on a task", async () => {
      const result = await startTimeTrackingTool.handler({ task_id: 1 }, client);
      expect(result).toHaveProperty("task_id", 1);
      expect(result).toHaveProperty("running", true);
    });

    it("starts tracking with a note", async () => {
      const result = await startTimeTrackingTool.handler(
        { task_id: 1, note: "Working on feature" },
        client
      );
      expect(result).toHaveProperty("task_id", 1);
      expect(result).toHaveProperty("note", "Working on feature");
    });
  });

  describe("stop_time_tracking", () => {
    it("stops the active time tracker", async () => {
      const result = await stopTimeTrackingTool.handler({}, client);
      expect(result).toHaveProperty("running", false);
      expect(result).toHaveProperty("date_to");
    });
  });

  describe("edit_time_tracking", () => {
    it("creates a time entry with specific times", async () => {
      const result = await editTimeTrackingTool.handler(
        {
          task_id: 1,
          date_from: "2024-01-15T10:00:00",
          date_to: "2024-01-15T12:00:00",
          note: "Retrospective entry",
        },
        client
      );
      expect(result).toHaveProperty("task_id", 1);
      expect(result).toHaveProperty("date_from", "2024-01-15T10:00:00");
      expect(result).toHaveProperty("date_to", "2024-01-15T12:00:00");
      expect(result).toHaveProperty("note", "Retrospective entry");
    });
  });
});
