import { z } from "zod";
import type { ToolDefinition } from "../types.js";

const inputSchema = z.object({});

export const getProjectManagerOfTool: ToolDefinition<typeof inputSchema> = {
  name: "get_project_manager_of",
  description: "Get list of projects where the current user is a project manager.",
  inputSchema,
  annotations: {
    readOnlyHint: true,
  },
  handler: async (_args, client) => {
    return client.get("/users/project-manager-of");
  },
};
