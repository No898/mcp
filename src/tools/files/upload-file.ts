import { z } from "zod";
import type { FreeloHttpClient } from "../../client/http-client.js";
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
    .describe(
      "Task ID to attach the file to (creates a comment with the file)"
    ),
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

interface CommentsResponse {
  count?: number;
  data?: {
    comments?: Array<{
      content?: string;
      id?: number | null;
    }>;
  };
  per_page?: number;
  total?: number;
}

async function getCommentContent(
  client: FreeloHttpClient,
  commentId: number
): Promise<string> {
  for (let page = 0; page < 100; page++) {
    const response = await client.get<CommentsResponse>("/all-comments", {
      type: "all",
      order_by: "date_add",
      order: "desc",
      p: String(page),
    });
    const comments = response.data?.comments ?? [];
    const comment = comments.find((item) => item.id === commentId);
    if (comment) {
      return comment.content ?? "";
    }

    const count = response.count ?? comments.length;
    const perPage = response.per_page ?? comments.length;
    const total = response.total;
    if (count === 0 || perPage === 0) break;
    if (typeof total === "number" && (page + 1) * perPage >= total) break;
  }

  throw new Error(
    `Comment ${commentId} was not found; refusing to attach file without preserving existing content`
  );
}

function appendFileLink(content: string, fileLink: string): string {
  const trimmed = content.trimEnd();
  return trimmed ? `${trimmed}\n${fileLink}` : fileLink;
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
    const existingCommentContent =
      comment_id && !task_id
        ? await getCommentContent(client, comment_id)
        : undefined;

    // Step 1: Upload the file to get a UUID
    const uploadResult = await client.uploadFile<FileUploadResponse>(
      "/file/upload",
      fileBuffer,
      filename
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
      const comment = await client.post(`/comment/${comment_id}`, {
        content: appendFileLink(existingCommentContent ?? "", fileLink),
      });
      return comment;
    }

    return uploadResult;
  },
};
