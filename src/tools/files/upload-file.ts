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
    .describe("Task ID to attach the file to (creates a comment with the file)"),
  comment_id: z
    .number()
    .int()
    .positive()
    .optional()
    .describe("Comment ID to attach the file to"),
});

interface FileUploadResponse {
  uuid: string;
}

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

    // Step 1: Upload the file to get a UUID
    const uploadResult = await client.uploadFile<FileUploadResponse>(
      "/file/upload",
      fileBuffer,
      filename,
    );

    const fileLink = `<a data-freelo-uuid="${uploadResult.uuid}">${filename}</a>`;

    // Step 2: If task_id is provided, create a comment with the file attached
    if (task_id) {
      const comment = await client.post(`/task/${task_id}/comments`, {
        content: fileLink,
      });
      return comment;
    }

    // Step 3: If comment_id is provided, update the comment to include the file
    if (comment_id) {
      const comment = await client.put(`/comment/${comment_id}`, {
        content: fileLink,
      });
      return comment;
    }

    return uploadResult;
  },
};