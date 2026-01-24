import { getIssuedInvoicesTool } from "./get-issued-invoices.js";
import { getIssuedInvoiceTool } from "./get-issued-invoice.js";
import { downloadInvoiceReportsTool } from "./download-invoice-reports.js";
import { markAsInvoicedTool } from "./mark-as-invoiced.js";

export const invoicingTools = [
  getIssuedInvoicesTool,
  getIssuedInvoiceTool,
  downloadInvoiceReportsTool,
  markAsInvoicedTool,
];

export {
  getIssuedInvoicesTool,
  getIssuedInvoiceTool,
  downloadInvoiceReportsTool,
  markAsInvoicedTool,
};
