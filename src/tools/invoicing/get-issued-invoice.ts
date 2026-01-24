import { z } from "zod";
import type { ToolDefinition } from "../types.js";

const inputSchema = z.object({
  invoice_id: z.number().int().positive().describe("The invoice ID"),
});

export const getIssuedInvoiceTool: ToolDefinition<typeof inputSchema> = {
  name: "get_issued_invoice",
  description: "Get details of a specific issued invoice.",
  inputSchema,
  annotations: {
    readOnlyHint: true,
  },
  handler: async (args, client) => {
    return client.get(`/issued-invoice/${args.invoice_id}`);
  },
};
