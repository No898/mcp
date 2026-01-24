import { z } from "zod";
import type { ToolDefinition } from "../types.js";

const inputSchema = z.object({
  name: z.string().min(1).describe("Project name"),
  currency_iso: z.enum(["CZK", "EUR", "USD"]).describe("Project currency"),
  project_owner_id: z
    .number()
    .int()
    .positive()
    .optional()
    .describe("ID of user to assign as project owner"),
});

export const createProjectTool: ToolDefinition<typeof inputSchema> = {
  name: "create_project",
  description: "Create a new project with the specified name and currency.",
  inputSchema,
  annotations: {
    idempotentHint: false,
  },
  handler: async (args, client) => {
    return client.post("/projects", args);
  },
};
