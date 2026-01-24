import { z } from "zod";
import type { ToolDefinition } from "../types.js";

const inputSchema = z.object({
  project_ids: z
    .array(z.number().int().positive())
    .min(1)
    .describe("Array of project IDs to invite users to"),
  emails: z
    .array(z.string().email())
    .min(1)
    .describe("Array of email addresses to invite"),
});

export const inviteUsersToProjectsTool: ToolDefinition<typeof inputSchema> = {
  name: "invite_users_to_projects",
  description: "Invite users by email to one or more projects.",
  inputSchema,
  annotations: {
    idempotentHint: false,
  },
  handler: async (args, client) => {
    return client.post("/invite-users-to-projects", args);
  },
};
