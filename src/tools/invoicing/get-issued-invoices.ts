import { z } from "zod";
import { addNumericParam, addPageParam } from "../../utils/params.js";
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
    addNumericParam(params, "project_id", args.project_id);
    addPageParam(params, args.page);
    return client.get("/issued-invoices", params);
  },
};
