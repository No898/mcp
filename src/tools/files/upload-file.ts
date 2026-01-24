import { z } from "zod";
import type { ToolDefinition } from "../types.js";

const inputSchema = z.object({
  file_content_base64: z
    .string()
    .describe("File content encoded as base64 string"),
  filename: z.string().min(1).describe("Name of the file"),
  task_id: z
    .number()
    .int()
    .positive()
    .optional()
    .describe("Task ID to attach the file to"),
  comment_id: z
    .number()
    .int()
    .positive()
    .optional()
    .describe("Comment ID to attach the file to"),
});

export const uploadFileTool: ToolDefinition<typeof inputSchema> = {
  name: "upload_file",
  description: "Upload a file. Can optionally attach to a task or comment.",
  inputSchema,
  annotations: {
    idempotentHint: false,
  },
  handler: async (args, client) => {
    const { file_content_base64, filename, task_id, comment_id } = args;
    const fileBuffer = Buffer.from(file_content_base64, "base64");

    let path = "/files";
    if (task_id) {
      path = `/task/${task_id}/files`;
    } else if (comment_id) {
      path = `/comment/${comment_id}/files`;
    }

    return client.uploadFile(path, fileBuffer, filename);
  },
};
