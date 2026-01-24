import { z } from "zod";
import type { ToolDefinition } from "../types.js";

const inputSchema = z.object({});

export const getStatesTool: ToolDefinition<typeof inputSchema> = {
  name: "get_states",
  description: "Get available task states/statuses.",
  inputSchema,
  annotations: {
    readOnlyHint: true,
  },
  handler: async (_args, client) => {
    return client.get("/states");
  },
};
