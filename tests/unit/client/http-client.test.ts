import { describe, it, expect, beforeEach } from "vitest";
import { http, HttpResponse } from "msw";
import { mockServer } from "../../mocks/server.js";
import { FreeloHttpClient } from "../../../src/client/http-client.js";
import {
  AuthenticationError,
  NotFoundError,
  RateLimitError,
  ValidationError,
  FreeloApiError,
} from "../../../src/utils/errors.js";

const BASE_URL = "https://api.freelo.io/v1";

function createClient(maxRetries?: number): FreeloHttpClient {
  return FreeloHttpClient.fromBasicAuth(
    "test@example.com",
    "test-api-key",
    "TestAgent/1.0",
    BASE_URL,
    maxRetries,
  );
}

describe("FreeloHttpClient", () => {
  let client: FreeloHttpClient;

  beforeEach(() => {
    client = createClient();
  });

  describe("GET requests", () => {
    it("makes GET requests and returns JSON response", async () => {
      mockServer.use(
        http.get(`${BASE_URL}/test`, () => {
          return HttpResponse.json({ id: 1, name: "Test" });
        })
      );

      const result = await client.get<{ id: number; name: string }>("/test");
      expect(result).toEqual({ id: 1, name: "Test" });
    });

    it("includes query parameters in the URL", async () => {
      mockServer.use(
        http.get(`${BASE_URL}/test`, ({ request }) => {
          const url = new URL(request.url);
          const order = url.searchParams.get("order");
          const page = url.searchParams.get("page");
          return HttpResponse.json({ order, page });
        })
      );

      const result = await client.get<{ order: string; page: string }>(
        "/test",
        { order: "asc", page: "1" }
      );
      expect(result).toEqual({ order: "asc", page: "1" });
    });

    it("includes authentication header", async () => {
      mockServer.use(
        http.get(`${BASE_URL}/test`, ({ request }) => {
          const authHeader = request.headers.get("Authorization");
          expect(authHeader).toBeDefined();
          expect(authHeader?.startsWith("Basic ")).toBe(true);
          return HttpResponse.json({ authenticated: true });
        })
      );

      await client.get("/test");
    });

    it("includes User-Agent header", async () => {
      mockServer.use(
        http.get(`${BASE_URL}/test`, ({ request }) => {
          const userAgent = request.headers.get("User-Agent");
          expect(userAgent).toBeDefined();
          return HttpResponse.json({ success: true });
        })
      );

      await client.get("/test");
    });
  });

  describe("POST requests", () => {
    it("makes POST requests with JSON body", async () => {
      mockServer.use(
        http.post(`${BASE_URL}/test`, async ({ request }) => {
          const body = await request.json();
          return HttpResponse.json({ received: body }, { status: 201 });
        })
      );

      const result = await client.post<{ received: unknown }>("/test", {
        name: "Test",
      });
      expect(result).toEqual({ received: { name: "Test" } });
    });

    it("makes POST requests without body", async () => {
      mockServer.use(
        http.post(`${BASE_URL}/test`, () => {
          return HttpResponse.json({ success: true });
        })
      );

      const result = await client.post<{ success: boolean }>("/test");
      expect(result).toEqual({ success: true });
    });
  });

  describe("PUT requests", () => {
    it("makes PUT requests with JSON body", async () => {
      mockServer.use(
        http.put(`${BASE_URL}/test/1`, async ({ request }) => {
          const body = await request.json();
          return HttpResponse.json({ id: 1, ...body as object });
        })
      );

      const result = await client.put<{ id: number; name: string }>(
        "/test/1",
        { name: "Updated" }
      );
      expect(result).toEqual({ id: 1, name: "Updated" });
    });
  });

  describe("PATCH requests", () => {
    it("makes PATCH requests with JSON body", async () => {
      mockServer.use(
        http.patch(`${BASE_URL}/test/1`, async ({ request }) => {
          const body = await request.json();
          return HttpResponse.json({ id: 1, ...body as object });
        })
      );

      const result = await client.patch<{ id: number; name: string }>(
        "/test/1",
        { name: "Patched" }
      );
      expect(result).toEqual({ id: 1, name: "Patched" });
    });
  });

  describe("DELETE requests", () => {
    it("makes DELETE requests", async () => {
      mockServer.use(
        http.delete(`${BASE_URL}/test/1`, () => {
          return new HttpResponse(null, { status: 204 });
        })
      );

      const result = await client.delete("/test/1");
      expect(result).toBeUndefined();
    });

    it("makes DELETE requests with body", async () => {
      mockServer.use(
        http.delete(`${BASE_URL}/test/batch`, async ({ request }) => {
          const body = await request.json();
          return HttpResponse.json({ deleted: body });
        })
      );

      const result = await client.delete<{ deleted: number[] }>("/test/batch", {
        ids: [1, 2, 3],
      });
      expect(result).toEqual({ deleted: { ids: [1, 2, 3] } });
    });
  });

  describe("Error handling", () => {
    it("throws AuthenticationError for 401 responses", async () => {
      mockServer.use(
        http.get(`${BASE_URL}/test`, () => {
          return HttpResponse.json(
            { message: "Invalid credentials" },
            { status: 401 }
          );
        })
      );

      await expect(client.get("/test")).rejects.toThrow(AuthenticationError);
    });

    it("throws NotFoundError for 404 responses", async () => {
      mockServer.use(
        http.get(`${BASE_URL}/test`, () => {
          return HttpResponse.json(
            { message: "Not found" },
            { status: 404 }
          );
        })
      );

      await expect(client.get("/test")).rejects.toThrow(NotFoundError);
    });

    it("throws ValidationError for 422 responses with errors", async () => {
      mockServer.use(
        http.get(`${BASE_URL}/test`, () => {
          return HttpResponse.json(
            {
              message: "Validation failed",
              errors: { name: ["Name is required"] },
            },
            { status: 422 }
          );
        })
      );

      try {
        await client.get("/test");
        expect.fail("Should have thrown ValidationError");
      } catch (error) {
        expect(error).toBeInstanceOf(ValidationError);
        expect((error as ValidationError).errors).toEqual({
          name: ["Name is required"],
        });
      }
    });

    it("throws RateLimitError for 429 responses with Retry-After header", async () => {
      const noRetryClient = createClient(0);
      mockServer.use(
        http.get(`${BASE_URL}/test`, () => {
          return new HttpResponse(
            JSON.stringify({ message: "Rate limited" }),
            {
              status: 429,
              headers: {
                "Content-Type": "application/json",
                "Retry-After": "30",
              },
            }
          );
        })
      );

      try {
        await noRetryClient.get("/test");
        expect.fail("Should have thrown RateLimitError");
      } catch (error) {
        expect(error).toBeInstanceOf(RateLimitError);
      }
    });

    it("throws FreeloApiError for 500 responses", async () => {
      mockServer.use(
        http.get(`${BASE_URL}/test`, () => {
          return HttpResponse.json(
            { message: "Internal server error" },
            { status: 500 }
          );
        })
      );

      await expect(client.get("/test")).rejects.toThrow(FreeloApiError);
    });

    it("uses fallback message when no message in response", async () => {
      mockServer.use(
        http.get(`${BASE_URL}/test`, () => {
          return new HttpResponse(null, { status: 500, statusText: "Server Error" });
        })
      );

      try {
        await client.get("/test");
        expect.fail("Should have thrown FreeloApiError");
      } catch (error) {
        expect(error).toBeInstanceOf(FreeloApiError);
      }
    });
  });

  describe("File operations", () => {
    it("downloads files as Buffer", async () => {
      const fileContent = new Uint8Array([0x89, 0x50, 0x4e, 0x47]); // PNG header
      mockServer.use(
        http.get(`${BASE_URL}/file/test.png`, () => {
          return new HttpResponse(fileContent, {
            headers: { "Content-Type": "image/png" },
          });
        })
      );

      const result = await client.downloadFile("/file/test.png");
      expect(result).toBeInstanceOf(Buffer);
      expect(result.length).toBe(4);
    });

    it("uploads files", async () => {
      mockServer.use(
        http.post(`${BASE_URL}/upload`, async ({ request }) => {
          const formData = await request.formData();
          const file = formData.get("file");
          expect(file).toBeDefined();
          return HttpResponse.json({ uuid: "uploaded-uuid" });
        })
      );

      const fileBuffer = Buffer.from("test content");
      const result = await client.uploadFile<{ uuid: string }>(
        "/upload",
        fileBuffer,
        "test.txt"
      );
      expect(result).toEqual({ uuid: "uploaded-uuid" });
    });
  });

  describe("Response handling", () => {
    it("handles non-JSON responses", async () => {
      mockServer.use(
        http.get(`${BASE_URL}/test`, () => {
          return new HttpResponse("OK", {
            status: 200,
            headers: { "Content-Type": "text/plain" },
          });
        })
      );

      const result = await client.get("/test");
      expect(result).toBeUndefined();
    });

    it("handles empty responses", async () => {
      mockServer.use(
        http.delete(`${BASE_URL}/test/1`, () => {
          return new HttpResponse(null, { status: 204 });
        })
      );

      const result = await client.delete("/test/1");
      expect(result).toBeUndefined();
    });
  });
});
