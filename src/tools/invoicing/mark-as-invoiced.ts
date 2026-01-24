import { z } from "zod";
import type { ToolDefinition } from "../types.js";

const inputSchema = z.object({
  invoice_id: z.number().int().positive().describe("The invoice ID"),
});

export const markAsInvoicedTool: ToolDefinition<typeof inputSchema> = {
  name: "mark_as_invoiced",
  description: "Mark an issued invoice as invoiced (billed to client).",
  inputSchema,
  annotations: {
    idempotentHint: true,
  },
  handler: async (args, client) => {
    return client.post(`/issued-invoice/${args.invoice_id}/invoiced`);
  },
};
