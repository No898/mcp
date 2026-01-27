import { z } from "zod";
import { addOrderParams } from "../../utils/params.js";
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
    addOrderParams(params, args.order_by, args.order);
    return client.get("/template-projects", params);
  },
};
