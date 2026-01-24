import { z } from "zod";
import type { ToolDefinition } from "../types.js";

const inputSchema = z.object({
  project_id: z.number().int().positive().describe("The project ID"),
  emails: z
    .array(z.string().email())
    .min(1)
    .describe("Array of email addresses of workers to remove from the project"),
});

export const removeProjectWorkersByEmailsTool: ToolDefinition<typeof inputSchema> = {
  name: "remove_project_workers_by_emails",
  description: "Remove workers from a project by their email addresses.",
  inputSchema,
  annotations: {
    destructiveHint: true,
  },
  handler: async (args, client) => {
    return client.post(`/project/${args.project_id}/remove-workers/by-emails`, {
      emails: args.emails,
    });
  },
};
