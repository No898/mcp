import { z } from "zod";
import type { ToolDefinition } from "../types.js";

const inputSchema = z.object({
  order_by: z
    .enum(["name", "date_add", "date_edited_at"])
    .optional()
    .describe("Column to order by"),
  order: z.enum(["asc", "desc"]).optional().describe("Order direction"),
});

export const getTemplateProjectsTool: ToolDefinition<typeof inputSchema> = {
  name: "get_template_projects",
  description:
    "Get all template projects that can be used to create new projects.",
  inputSchema,
  annotations: {
    readOnlyHint: true,
  },
  handler: async (args, client) => {
    const params: Record<string, string> = {};
    if (args.order_by) params.order_by = args.order_by;
    if (args.order) params.order = args.order;
    return client.get("/template-projects", params);
  },
};
