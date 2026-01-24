import { z } from "zod";
import type { ToolDefinition } from "../types.js";

const inputSchema = z.object({});

export const stopTimeTrackingTool: ToolDefinition<typeof inputSchema> = {
  name: "stop_time_tracking",
  description: "Stop the currently active time tracker.",
  inputSchema,
  annotations: {
    idempotentHint: true,
  },
  handler: async (_args, client) => {
    return client.post("/time-tracking/stop");
  },
};
