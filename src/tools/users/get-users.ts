import { z } from "zod";
import type { ToolDefinition } from "../types.js";

const inputSchema = z.object({});

export const getUsersTool: ToolDefinition<typeof inputSchema> = {
  name: "get_users",
  description: "Get all users the current user has access to (colleagues and collaborators).",
  inputSchema,
  annotations: {
    readOnlyHint: true,
  },
  handler: async (_args, client) => {
    return client.get("/users");
  },
};
