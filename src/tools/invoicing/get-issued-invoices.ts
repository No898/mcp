import { z } from "zod";
import type { ToolDefinition } from "../types.js";

const inputSchema = z.object({
  project_id: z
    .number()
    .int()
    .positive()
    .optional()
    .describe("Filter by project ID"),
  page: z
    .number()
    .int()
    .min(0)
    .optional()
    .describe("Page number (0-indexed) for pagination"),
});

export const getIssuedInvoicesTool: ToolDefinition<typeof inputSchema> = {
  name: "get_issued_invoices",
  description: "Get issued invoices with optional filters.",
  inputSchema,
  annotations: {
    readOnlyHint: true,
  },
  handler: async (args, client) => {
    const params: Record<string, string> = {};
    if (args.project_id) params.project_id = String(args.project_id);
    if (args.page !== undefined) params.p = String(args.page);
    return client.get("/issued-invoices", params);
  },
};
