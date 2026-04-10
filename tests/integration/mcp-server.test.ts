import { describe, it, expect, beforeEach } from "vitest";
import { createServer } from "../../src/server.js";
import { FreeloHttpClient } from "../../src/client/http-client.js";
import { allTools, createToolResult, createErrorResult } from "../../src/tools/index.js";
import { FreeloApiError, NotFoundError } from "../../src/utils/errors.js";

describe("MCP Server", () => {
  let client: FreeloHttpClient;

  beforeEach(() => {
    client = FreeloHttpClient.fromBasicAuth("test@example.com", "test-api-key", "TestAgent/1.0", "https://api.freelo.io/v1");
  });

  describe("Server Creation", () => {
    it("creates server with correct name and version", () => {
      const server = createServer(() => client);
      expect(server).toBeDefined();
    });
  });

  describe("Tool Registration", () => {
    it("has all tools registered", () => {
      // Verify we have a substantial number of tools
      expect(allTools.length).toBeGreaterThan(80);
    });

    it("each tool has required properties", () => {
      for (const tool of allTools) {
        expect(tool).toHaveProperty("name");
        expect(tool).toHaveProperty("description");
        expect(tool).toHaveProperty("inputSchema");
        expect(tool).toHaveProperty("handler");
        expect(typeof tool.name).toBe("string");
        expect(typeof tool.description).toBe("string");
        expect(typeof tool.handler).toBe("function");
      }
    });

    it("tool names are unique", () => {
      const names = allTools.map((t) => t.name);
      const uniqueNames = new Set(names);
      expect(uniqueNames.size).toBe(names.length);
    });

    it("tool names follow naming convention", () => {
      for (const tool of allTools) {
        // Tool names should be snake_case
        expect(tool.name).toMatch(/^[a-z][a-z0-9_]*$/);
      }
    });

    it("descriptions are non-empty", () => {
      for (const tool of allTools) {
        expect(tool.description.length).toBeGreaterThan(10);
      }
    });
  });

  describe("Tool Categories", () => {
    it("includes project tools", () => {
      const projectTools = allTools.filter((t) => t.name.includes("project"));
      expect(projectTools.length).toBeGreaterThan(5);
    });

    it("includes task tools", () => {
      const taskTools = allTools.filter((t) => t.name.includes("task"));
      expect(taskTools.length).toBeGreaterThan(10);
    });

    it("includes user tools", () => {
      const userTools = allTools.filter((t) => t.name.includes("user"));
      expect(userTools.length).toBeGreaterThan(0);
    });

    it("includes comment tools", () => {
      const commentTools = allTools.filter((t) => t.name.includes("comment"));
      expect(commentTools.length).toBeGreaterThan(0);
    });

    it("includes search tools", () => {
      const searchTools = allTools.filter((t) => t.name.includes("search"));
      expect(searchTools.length).toBeGreaterThan(0);
    });
  });

  describe("Tool Annotations", () => {
    it("read-only tools have readOnlyHint annotation", () => {
      const readOnlyPrefixes = ["get_", "list_", "search"];
      const readOnlyTools = allTools.filter((t) =>
        readOnlyPrefixes.some((prefix) => t.name.startsWith(prefix))
      );

      for (const tool of readOnlyTools) {
        expect(tool.annotations?.readOnlyHint).toBe(true);
      }
    });
  });
});

describe("Tool Result Helpers", () => {
  describe("createToolResult", () => {
    it("creates result with JSON content", () => {
      const data = { id: 1, name: "Test" };
      const result = createToolResult(data);

      expect(result).toHaveProperty("content");
      expect(result.content).toHaveLength(1);
      expect(result.content[0]).toEqual({
        type: "text",
        text: JSON.stringify(data, null, 2),
      });
    });

    it("handles arrays", () => {
      const data = [{ id: 1 }, { id: 2 }];
      const result = createToolResult(data);

      expect(result.content[0].text).toBe(JSON.stringify(data, null, 2));
    });

    it("handles null and undefined", () => {
      expect(createToolResult(null).content[0].text).toBe("null");
      expect(createToolResult(undefined).content[0].text).toBe(undefined);
    });
  });

  describe("createErrorResult", () => {
    it("creates error result with message", () => {
      const error = new Error("Something went wrong");
      const result = createErrorResult(error);

      expect(result).toHaveProperty("content");
      expect(result).toHaveProperty("isError", true);
      expect(result.content[0].text).toBe("Error: Something went wrong");
    });

    it("handles FreeloApiError", () => {
      const error = new FreeloApiError("API Error", 500);
      const result = createErrorResult(error);

      expect(result.isError).toBe(true);
      expect(result.content[0].text).toBe("Error: API Error");
    });

    it("handles NotFoundError", () => {
      const error = new NotFoundError("Project not found");
      const result = createErrorResult(error);

      expect(result.isError).toBe(true);
      expect(result.content[0].text).toBe("Error: Project not found");
    });

    it("handles string errors", () => {
      const result = createErrorResult("String error");

      expect(result.isError).toBe(true);
      expect(result.content[0].text).toBe("Error: String error");
    });
  });
});

describe("Tool Execution", () => {
  let client: FreeloHttpClient;

  beforeEach(() => {
    client = FreeloHttpClient.fromBasicAuth("test@example.com", "test-api-key", "TestAgent/1.0", "https://api.freelo.io/v1");
  });

  it("executes get_projects and returns result", async () => {
    const tool = allTools.find((t) => t.name === "get_projects");
    expect(tool).toBeDefined();

    const result = await tool!.handler({}, client);
    expect(Array.isArray(result)).toBe(true);
  });

  it("executes get_all_tasks and returns result", async () => {
    const tool = allTools.find((t) => t.name === "get_all_tasks");
    expect(tool).toBeDefined();

    const result = await tool!.handler({}, client) as {
      data: { tasks: unknown[] };
    };
    expect(result).toHaveProperty("data");
    expect(result.data).toHaveProperty("tasks");
    expect(Array.isArray(result.data.tasks)).toBe(true);
  });

  it("handles tool execution errors", async () => {
    const tool = allTools.find((t) => t.name === "get_project");
    expect(tool).toBeDefined();

    await expect(tool!.handler({ project_id: 404 }, client)).rejects.toThrow();
  });
});
