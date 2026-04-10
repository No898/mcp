import { describe, it, expect, beforeEach } from "vitest";
import { FreeloHttpClient } from "../../../src/client/http-client.js";
import {
  getIssuedInvoicesTool,
  getIssuedInvoiceTool,
  downloadInvoiceReportsTool,
  markAsInvoicedTool,
} from "../../../src/tools/invoicing/index.js";

describe("Invoicing Tools Integration", () => {
  let client: FreeloHttpClient;

  beforeEach(() => {
    client = FreeloHttpClient.fromBasicAuth("test@example.com", "test-api-key", "TestAgent/1.0", "https://api.freelo.io/v1");
  });

  describe("get_issued_invoices", () => {
    it("returns paginated invoices", async () => {
      const result = await getIssuedInvoicesTool.handler({}, client);
      expect(result).toHaveProperty("total");
      expect(result).toHaveProperty("data");
      expect(result.data).toHaveProperty("reports");
    });

    it("accepts optional filters", async () => {
      const result = await getIssuedInvoicesTool.handler(
        { project_id: 1, page: 0 },
        client
      );
      expect(result).toHaveProperty("data");
    });
  });

  describe("get_issued_invoice", () => {
    it("returns a single invoice", async () => {
      const result = await getIssuedInvoiceTool.handler({ invoice_id: 1 }, client);
      expect(result).toHaveProperty("id", 1);
      expect(result).toHaveProperty("project");
    });

    it("throws error for non-existent invoice", async () => {
      await expect(
        getIssuedInvoiceTool.handler({ invoice_id: 404 }, client)
      ).rejects.toThrow();
    });
  });

  describe("download_invoice_reports", () => {
    it("returns base64-encoded zip content", async () => {
      const result = await downloadInvoiceReportsTool.handler({ invoice_id: 1 }, client);
      expect(result).toHaveProperty("invoice_id", 1);
      expect(result).toHaveProperty("content_base64");
      expect(result).toHaveProperty("size_bytes");
      expect(result).toHaveProperty("content_type", "application/zip");
      expect(result.size_bytes).toBeGreaterThan(0);
    });
  });

  describe("mark_as_invoiced", () => {
    it("marks an invoice as invoiced", async () => {
      const result = await markAsInvoicedTool.handler({ invoice_id: 1 }, client);
      expect(result).toHaveProperty("id", 1);
      expect(result).toHaveProperty("invoiced", true);
    });
  });
});
