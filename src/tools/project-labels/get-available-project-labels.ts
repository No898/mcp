import { z } from "zod";
import type { ToolDefinition } from "../types.js";

const inputSchema = z.object({});

export const getAvailableProjectLabelsTool: ToolDefinition<typeof inputSchema> = {
  name: "get_available_project_labels",
  description: "Get all available project labels that can be assigned to projects.",
  inputSchema,
  annotations: {
    readOnlyHint: true,
  },
  handler: async (_args, client) => {
    return client.get("/project-labels");
  },
};
