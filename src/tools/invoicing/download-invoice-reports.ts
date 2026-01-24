import { z } from "zod";
import type { ToolDefinition } from "../types.js";

const inputSchema = z.object({
  invoice_id: z.number().int().positive().describe("The invoice ID"),
});

export const downloadInvoiceReportsTool: ToolDefinition<typeof inputSchema> = {
  name: "download_invoice_reports",
  description: "Download reports for an issued invoice as a ZIP file (base64 encoded).",
  inputSchema,
  annotations: {
    readOnlyHint: true,
  },
  handler: async (args, client) => {
    const fileBuffer = await client.downloadFile(
      `/issued-invoice/${args.invoice_id}/download-reports`
    );
    return {
      invoice_id: args.invoice_id,
      content_base64: fileBuffer.toString("base64"),
      size_bytes: fileBuffer.length,
      content_type: "application/zip",
    };
  },
};
