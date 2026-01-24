import { z } from "zod";
import type { ToolDefinition } from "../types.js";

const inputSchema = z.object({
  project_id: z.number().int().positive().describe("The project ID to archive"),
});

export const archiveProjectTool: ToolDefinition<typeof inputSchema> = {
  name: "archive_project",
  description:
    "Archive a project. Archived projects are hidden from default views but can be restored.",
  inputSchema,
  annotations: {
    destructiveHint: true,
  },
  handler: async (args, client) => {
    return client.post(`/project/${args.project_id}/archive`);
  },
};
