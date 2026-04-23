import { describe, it, expect, beforeEach } from "vitest";
import { FreeloHttpClient } from "../../../src/client/http-client.js";
import {
  getFilesTool,
  uploadFileTool,
  downloadFileTool,
} from "../../../src/tools/files/index.js";

const TEST_UUID = "00000000-0000-0000-0000-000000000001";

describe("File Tools Integration", () => {
  let client: FreeloHttpClient;

  beforeEach(() => {
    client = FreeloHttpClient.fromBasicAuth("test@example.com", "test-api-key", "TestAgent/1.0", "https://api.freelo.io/v1");
  });

  describe("get_files", () => {
    it("returns paginated files", async () => {
      const result = await getFilesTool.handler({}, client);
      expect(result).toHaveProperty("total");
      expect(result).toHaveProperty("data");
    });

    it("accepts optional filters", async () => {
      const result = await getFilesTool.handler(
        { project_id: 1, task_id: 1, page: 0 },
        client
      );
      expect(result).toHaveProperty("data");
    });
  });

  describe("upload_file", () => {
    it("uploads a file and returns uuid", async () => {
      const base64Content = Buffer.from("Hello World").toString("base64");
      const result = await uploadFileTool.handler(
        { file_content_base64: base64Content, filename: "test.txt" },
        client
      );
      expect(result).toHaveProperty("uuid");
    });

    it("uploads a file and attaches to a task", async () => {
      const base64Content = Buffer.from("Hello World").toString("base64");
      const result = await uploadFileTool.handler(
        { file_content_base64: base64Content, filename: "test.txt", task_id: 1 },
        client
      );
      expect(result).toHaveProperty("id");
      expect(result).toHaveProperty("content");
    });

    it("uploads a file and attaches to a comment", async () => {
      const base64Content = Buffer.from("Hello World").toString("base64");
      const result = await uploadFileTool.handler(
        { file_content_base64: base64Content, filename: "test.txt", comment_id: 1 },
        client
      ) as { content: string; id: number };
      expect(result).toHaveProperty("id");
      expect(result).toHaveProperty("content");
      expect(result.content).toContain("Test comment content");
      expect(result.content).toContain(
        '<a data-freelo-uuid="file-uuid-new">test.txt</a>'
      );
    });
  });

  describe("download_file", () => {
    it("returns base64-encoded file content", async () => {
      const result = await downloadFileTool.handler({ file_uuid: TEST_UUID }, client);
      expect(result).toHaveProperty("file_uuid", TEST_UUID);
      expect(result).toHaveProperty("content_base64");
      expect(result).toHaveProperty("size_bytes");
      expect(result.size_bytes).toBeGreaterThan(0);
    });
  });
});
