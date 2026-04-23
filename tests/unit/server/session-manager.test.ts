import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { SessionManager } from "../../../src/server/session-manager.js";
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import { initializeRealMcpSession } from "../../helpers/real-mcp-transport.js";

function createMockTransport(): StreamableHTTPServerTransport {
  return {
    close: vi.fn(),
    sessionId: "mock-session-id",
  } as unknown as StreamableHTTPServerTransport;
}

function createMockServer(): McpServer {
  return {
    close: vi.fn().mockResolvedValue(undefined),
  } as unknown as McpServer;
}

describe("SessionManager", () => {
  let manager: SessionManager;

  beforeEach(() => {
    vi.useFakeTimers();
    manager = new SessionManager(1800000, 1000); // 30min idle timeout, max 1000
  });

  afterEach(() => {
    manager.stopCleanup();
    vi.useRealTimers();
  });

  describe("createSession", () => {
    it("registers a new session", () => {
      const transport = createMockTransport();
      const server = createMockServer();

      manager.createSession("session-1", transport, server);

      expect(manager.activeCount).toBe(1);
      expect(manager.getSession("session-1")).toBeDefined();
    });

    it("stores session with correct properties", () => {
      const transport = createMockTransport();
      const server = createMockServer();

      manager.createSession("session-1", transport, server);

      const session = manager.getSession("session-1")!;
      expect(session.transport).toBe(transport);
      expect(session.server).toBe(server);
      expect(session.createdAt).toBeTypeOf("number");
      expect(session.lastActivity).toBeTypeOf("number");
      expect(session.createdAt).toBe(session.lastActivity);
    });

    it("registers multiple sessions", () => {
      manager.createSession("s1", createMockTransport(), createMockServer());
      manager.createSession("s2", createMockTransport(), createMockServer());
      manager.createSession("s3", createMockTransport(), createMockServer());

      expect(manager.activeCount).toBe(3);
    });
  });

  describe("getSession", () => {
    it("returns an existing session", () => {
      const transport = createMockTransport();
      const server = createMockServer();
      manager.createSession("session-1", transport, server);

      const session = manager.getSession("session-1");
      expect(session).toBeDefined();
      expect(session!.transport).toBe(transport);
    });

    it("returns undefined for non-existent session", () => {
      expect(manager.getSession("non-existent")).toBeUndefined();
    });
  });

  describe("touchSession", () => {
    it("updates lastActivity timestamp", () => {
      manager.createSession(
        "session-1",
        createMockTransport(),
        createMockServer()
      );

      const sessionBefore = manager.getSession("session-1")!;
      const originalActivity = sessionBefore.lastActivity;

      // Advance time
      vi.advanceTimersByTime(5000);
      manager.touchSession("session-1");

      const sessionAfter = manager.getSession("session-1")!;
      expect(sessionAfter.lastActivity).toBeGreaterThan(originalActivity);
    });

    it("does nothing for non-existent session", () => {
      // Should not throw
      manager.touchSession("non-existent");
    });
  });

  describe("closeSession", () => {
    it("removes the session and calls transport.close() and server.close()", () => {
      const transport = createMockTransport();
      const server = createMockServer();
      manager.createSession("session-1", transport, server);

      manager.closeSession("session-1");

      expect(manager.activeCount).toBe(0);
      expect(manager.getSession("session-1")).toBeUndefined();
      expect(transport.close).toHaveBeenCalled();
      expect(server.close).toHaveBeenCalled();
    });

    it("does not recurse when transport.close() triggers onclose", () => {
      const close = vi.fn(() => {
        if (close.mock.calls.length > 1) {
          throw new Error("recursive close");
        }
        manager.closeSession("session-1");
      });
      const transport = {
        close,
        sessionId: "session-1",
      } as unknown as StreamableHTTPServerTransport;
      const server = createMockServer();
      manager.createSession("session-1", transport, server);

      manager.closeSession("session-1");

      expect(manager.activeCount).toBe(0);
      expect(close).toHaveBeenCalledTimes(1);
      expect(server.close).toHaveBeenCalledTimes(1);
    });

    it("does nothing for non-existent session", () => {
      // Should not throw
      manager.closeSession("non-existent");
      expect(manager.activeCount).toBe(0);
    });
  });

  describe("real MCP transport lifecycle", () => {
    it("initializes and closes a real MCP HTTP transport without recursion", async () => {
      const harness = await initializeRealMcpSession({
        manager,
        sessionId: "real-session-1",
      });

      expect(harness.initResponse.status).toBe(200);
      expect(harness.initResponse.headers.get("mcp-session-id")).toBe(
        "real-session-1"
      );
      expect(harness.sessionId).toBe("real-session-1");
      expect(manager.activeCount).toBe(1);

      manager.closeSession(harness.sessionId);

      expect(manager.activeCount).toBe(0);
      expect(manager.getSession(harness.sessionId)).toBeUndefined();
    });
  });

  describe("idle timeout cleanup", () => {
    it("removes expired sessions", () => {
      const transport1 = createMockTransport();
      const transport2 = createMockTransport();
      manager.createSession("s1", transport1, createMockServer());
      manager.createSession("s2", transport2, createMockServer());

      // Start cleanup with 1-second interval
      manager.startCleanup(1000);

      // Advance past idle timeout (30 min)
      vi.advanceTimersByTime(1800001);

      // Trigger the cleanup interval
      vi.advanceTimersByTime(1000);

      expect(manager.activeCount).toBe(0);
      expect(transport1.close).toHaveBeenCalled();
      expect(transport2.close).toHaveBeenCalled();
    });

    it("keeps sessions that were recently active", () => {
      manager.createSession("s1", createMockTransport(), createMockServer());
      manager.createSession("s2", createMockTransport(), createMockServer());

      manager.startCleanup(1000);

      // Advance time but touch s1
      vi.advanceTimersByTime(1700000); // 28m20s
      manager.touchSession("s1");

      // Advance past idle timeout for s2 but not for s1
      vi.advanceTimersByTime(200000); // another 3m20s (total 31m40s)

      // Trigger cleanup
      vi.advanceTimersByTime(1000);

      expect(manager.activeCount).toBe(1);
      expect(manager.getSession("s1")).toBeDefined();
      expect(manager.getSession("s2")).toBeUndefined();
    });
  });

  describe("closeAll", () => {
    it("closes all sessions", async () => {
      const transport1 = createMockTransport();
      const transport2 = createMockTransport();
      const server1 = createMockServer();
      const server2 = createMockServer();

      manager.createSession("s1", transport1, server1);
      manager.createSession("s2", transport2, server2);

      await manager.closeAll();

      expect(manager.activeCount).toBe(0);
      expect(transport1.close).toHaveBeenCalled();
      expect(transport2.close).toHaveBeenCalled();
      expect(server1.close).toHaveBeenCalled();
      expect(server2.close).toHaveBeenCalled();
    });

    it("does not recurse when closeAll triggers transport onclose", async () => {
      const close = vi.fn(() => {
        if (close.mock.calls.length > 1) {
          throw new Error("recursive close");
        }
        manager.closeSession("s1");
      });
      const transport = {
        close,
        sessionId: "s1",
      } as unknown as StreamableHTTPServerTransport;
      const server = createMockServer();
      manager.createSession("s1", transport, server);

      await manager.closeAll();

      expect(manager.activeCount).toBe(0);
      expect(close).toHaveBeenCalledTimes(1);
      expect(server.close).toHaveBeenCalledTimes(1);
    });

    it("handles errors during close gracefully", async () => {
      const transport = createMockTransport();
      const server = {
        close: vi.fn().mockRejectedValue(new Error("close failed")),
      } as unknown as McpServer;

      manager.createSession("s1", transport, server);

      // Should not throw
      await manager.closeAll();
      expect(manager.activeCount).toBe(0);
    });
  });

  describe("max sessions limit", () => {
    it("rejects new session when limit is reached", () => {
      const limitedManager = new SessionManager(1800000, 2);

      limitedManager.createSession(
        "s1",
        createMockTransport(),
        createMockServer()
      );
      limitedManager.createSession(
        "s2",
        createMockTransport(),
        createMockServer()
      );

      expect(() => {
        limitedManager.createSession(
          "s3",
          createMockTransport(),
          createMockServer()
        );
      }).toThrow("Maximum session limit reached");

      expect(limitedManager.activeCount).toBe(2);
    });

    it("allows new session after closing one", () => {
      const limitedManager = new SessionManager(1800000, 2);

      limitedManager.createSession(
        "s1",
        createMockTransport(),
        createMockServer()
      );
      limitedManager.createSession(
        "s2",
        createMockTransport(),
        createMockServer()
      );

      limitedManager.closeSession("s1");

      // Should not throw
      limitedManager.createSession(
        "s3",
        createMockTransport(),
        createMockServer()
      );
      expect(limitedManager.activeCount).toBe(2);
    });
  });

  describe("stopCleanup", () => {
    it("stops the cleanup interval", () => {
      manager.startCleanup(1000);
      manager.createSession("s1", createMockTransport(), createMockServer());

      manager.stopCleanup();

      // Advance past timeout and cleanup interval — session should persist
      vi.advanceTimersByTime(1800001 + 2000);
      expect(manager.activeCount).toBe(1);
    });
  });
});
