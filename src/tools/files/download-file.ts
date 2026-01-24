import { z } from "zod";
import type { ToolDefinition } from "../types.js";

const inputSchema = z.object({
  file_uuid: z.string().uuid().describe("The file UUID"),
});

export const downloadFileTool: ToolDefinition<typeof inputSchema> = {
  name: "download_file",
  description: "Download a file by its UUID. Returns the file content as base64.",
  inputSchema,
  annotations: {
    readOnlyHint: true,
  },
  handler: async (args, client) => {
    const fileBuffer = await client.downloadFile(`/file/${args.file_uuid}/download`);
    return {
      file_uuid: args.file_uuid,
      content_base64: fileBuffer.toString("base64"),
      size_bytes: fileBuffer.length,
    };
  },
};
