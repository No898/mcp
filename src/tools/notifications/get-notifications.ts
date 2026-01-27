import { z } from "zod";
import { addPageParam } from "../../utils/params.js";
import type { ToolDefinition } from "../types.js";

const inputSchema = z.object({
  page: z
    .number()
    .int()
    .min(0)
    .optional()
    .describe("Page number (0-indexed) for pagination"),
});

export const getNotificationsTool: ToolDefinition<typeof inputSchema> = {
  name: "get_notifications",
  description: "Get notifications for the current user.",
  inputSchema,
  annotations: {
    readOnlyHint: true,
  },
  handler: async (args, client) => {
    const params: Record<string, string> = {};
    addPageParam(params, args.page);
    return client.get("/notifications", params);
  },
};
