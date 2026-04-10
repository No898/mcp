import { describe, it, expect, beforeEach } from "vitest";
import { FreeloHttpClient } from "../../../src/client/http-client.js";
import {
  getWorkReportsTool,
  createWorkReportTool,
  updateWorkReportTool,
  deleteWorkReportTool,
} from "../../../src/tools/work-reports/index.js";

describe("Work Report Tools Integration", () => {
  let client: FreeloHttpClient;

  beforeEach(() => {
    client = FreeloHttpClient.fromBasicAuth("test@example.com", "test-api-key", "TestAgent/1.0", "https://api.freelo.io/v1");
  });

  describe("get_work_reports", () => {
    it("returns paginated response with work reports", async () => {
      const result = await getWorkReportsTool.handler({}, client) as {
        total: number;
        count: number;
        page: number;
        per_page: number;
        data: { reports: Array<{ id: number; minutes: number }> };
      };
      expect(result).toHaveProperty("total");
      expect(result).toHaveProperty("data");
      expect(result.data).toHaveProperty("reports");
      expect(Array.isArray(result.data.reports)).toBe(true);
      expect(result.data.reports.length).toBeGreaterThan(0);
      expect(result.data.reports[0]).toHaveProperty("id");
      expect(result.data.reports[0]).toHaveProperty("minutes");
    });

    it("accepts filter parameters", async () => {
      const result = await getWorkReportsTool.handler(
        {
          projects_ids: [1],
          date_reported_from: "2024-01-01",
          date_reported_to: "2024-12-31",
          page: 0,
        },
        client
      ) as { data: { reports: unknown[] } };
      expect(result).toHaveProperty("data");
      expect(Array.isArray(result.data.reports)).toBe(true);
    });
  });

  describe("create_work_report", () => {
    it("creates a new work report", async () => {
      const result = await createWorkReportTool.handler(
        { task_id: 1, minutes: 90 },
        client
      );
      expect(result).toHaveProperty("id");
      expect(result).toHaveProperty("minutes");
    });

    it("creates a work report with all optional fields", async () => {
      const result = await createWorkReportTool.handler(
        {
          task_id: 1,
          minutes: 120,
          date_reported: "2024-06-15",
          worker_id: 1,
          cost: "150000",
          note: "Development work",
        },
        client
      );
      expect(result).toHaveProperty("id");
    });
  });

  describe("update_work_report", () => {
    it("updates an existing work report", async () => {
      const result = await updateWorkReportTool.handler(
        { work_report_id: 1, note: "Updated note" },
        client
      );
      expect(result).toHaveProperty("id", 1);
    });
  });

  describe("delete_work_report", () => {
    it("deletes a work report", async () => {
      const result = await deleteWorkReportTool.handler(
        { work_report_id: 1 },
        client
      );
      expect(result).toHaveProperty("success", true);
      expect(result).toHaveProperty("message");
    });
  });
});
