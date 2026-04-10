import { describe, it, expect, beforeEach } from "vitest";
import { http, HttpResponse } from "msw";
import { mockServer } from "../mocks/server.js";
import { FreeloHttpClient } from "../../src/client/http-client.js";
import {
  AuthenticationError,
  NotFoundError,
  RateLimitError,
  ValidationError,
  FreeloApiError,
} from "../../src/utils/errors.js";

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

describe("Error Handling", () => {
  let client: FreeloHttpClient;

  beforeEach(() => {
    client = createClient();
  });

  describe("401 Unauthorized", () => {
    it("throws AuthenticationError with message from response", async () => {
      mockServer.use(
        http.get(`${BASE_URL}/test-auth`, () => {
          return HttpResponse.json(
            { message: "Invalid credentials" },
            { status: 401 }
          );
        })
      );

      try {
        await client.get("/test-auth");
        expect.fail("Should have thrown AuthenticationError");
      } catch (error) {
        expect(error).toBeInstanceOf(AuthenticationError);
        expect((error as AuthenticationError).message).toBe("Invalid credentials");
        expect((error as AuthenticationError).statusCode).toBe(401);
      }
    });

    it("includes response body in error", async () => {
      const responseBody = { message: "Token expired", code: "TOKEN_EXPIRED" };
      mockServer.use(
        http.get(`${BASE_URL}/test-auth`, () => {
          return HttpResponse.json(responseBody, { status: 401 });
        })
      );

      try {
        await client.get("/test-auth");
        expect.fail("Should have thrown AuthenticationError");
      } catch (error) {
        expect((error as AuthenticationError).response).toEqual(responseBody);
      }
    });
  });

  describe("404 Not Found", () => {
    it("throws NotFoundError for missing resources", async () => {
      mockServer.use(
        http.get(`${BASE_URL}/project/999`, () => {
          return HttpResponse.json(
            { message: "Project not found" },
            { status: 404 }
          );
        })
      );

      try {
        await client.get("/project/999");
        expect.fail("Should have thrown NotFoundError");
      } catch (error) {
        expect(error).toBeInstanceOf(NotFoundError);
        expect((error as NotFoundError).message).toBe("Project not found");
        expect((error as NotFoundError).statusCode).toBe(404);
      }
    });
  });

  describe("422 Validation Error", () => {
    it("throws ValidationError with field errors", async () => {
      mockServer.use(
        http.post(`${BASE_URL}/test-validation`, () => {
          return HttpResponse.json(
            {
              message: "Validation failed",
              errors: {
                name: ["Name is required", "Name must be at least 3 characters"],
                email: ["Invalid email format"],
              },
            },
            { status: 422 }
          );
        })
      );

      try {
        await client.post("/test-validation", {});
        expect.fail("Should have thrown ValidationError");
      } catch (error) {
        expect(error).toBeInstanceOf(ValidationError);
        expect((error as ValidationError).message).toBe("Validation failed");
        expect((error as ValidationError).statusCode).toBe(422);
        expect((error as ValidationError).errors).toEqual({
          name: ["Name is required", "Name must be at least 3 characters"],
          email: ["Invalid email format"],
        });
      }
    });

    it("handles 422 without errors array", async () => {
      mockServer.use(
        http.post(`${BASE_URL}/test-validation`, () => {
          return HttpResponse.json(
            { message: "Validation failed" },
            { status: 422 }
          );
        })
      );

      try {
        await client.post("/test-validation", {});
        expect.fail("Should have thrown ValidationError");
      } catch (error) {
        expect(error).toBeInstanceOf(ValidationError);
        expect((error as ValidationError).errors).toEqual({});
      }
    });
  });

  describe("429 Rate Limit", () => {
    let noRetryClient: FreeloHttpClient;

    beforeEach(() => {
      noRetryClient = createClient(0);
    });

    it("throws RateLimitError with retryAfter", async () => {
      mockServer.use(
        http.get(`${BASE_URL}/test-rate-limit`, () => {
          return new HttpResponse(
            JSON.stringify({ message: "Too many requests" }),
            {
              status: 429,
              headers: {
                "Content-Type": "application/json",
                "Retry-After": "120",
              },
            }
          );
        })
      );

      try {
        await noRetryClient.get("/test-rate-limit");
        expect.fail("Should have thrown RateLimitError");
      } catch (error) {
        expect(error).toBeInstanceOf(RateLimitError);
        expect((error as RateLimitError).message).toBe("Too many requests");
        expect((error as RateLimitError).statusCode).toBe(429);
      }
    });

    it("uses default retryAfter when header missing", async () => {
      mockServer.use(
        http.get(`${BASE_URL}/test-rate-limit`, () => {
          return HttpResponse.json(
            { message: "Rate limited" },
            { status: 429 }
          );
        })
      );

      try {
        await noRetryClient.get("/test-rate-limit");
        expect.fail("Should have thrown RateLimitError");
      } catch (error) {
        expect(error).toBeInstanceOf(RateLimitError);
        expect((error as RateLimitError).retryAfter).toBe(60); // default
      }
    });
  });

  describe("500 Server Error", () => {
    it("throws FreeloApiError for server errors", async () => {
      mockServer.use(
        http.get(`${BASE_URL}/test-server-error`, () => {
          return HttpResponse.json(
            { message: "Internal server error" },
            { status: 500 }
          );
        })
      );

      try {
        await client.get("/test-server-error");
        expect.fail("Should have thrown FreeloApiError");
      } catch (error) {
        expect(error).toBeInstanceOf(FreeloApiError);
        expect((error as FreeloApiError).statusCode).toBe(500);
      }
    });
  });

  describe("Other HTTP errors", () => {
    it("throws FreeloApiError for 400 Bad Request", async () => {
      mockServer.use(
        http.get(`${BASE_URL}/test-bad-request`, () => {
          return HttpResponse.json(
            { message: "Bad request" },
            { status: 400 }
          );
        })
      );

      try {
        await client.get("/test-bad-request");
        expect.fail("Should have thrown FreeloApiError");
      } catch (error) {
        expect(error).toBeInstanceOf(FreeloApiError);
        expect((error as FreeloApiError).statusCode).toBe(400);
      }
    });

    it("throws FreeloApiError for 403 Forbidden", async () => {
      mockServer.use(
        http.get(`${BASE_URL}/test-forbidden`, () => {
          return HttpResponse.json(
            { message: "Access denied" },
            { status: 403 }
          );
        })
      );

      try {
        await client.get("/test-forbidden");
        expect.fail("Should have thrown FreeloApiError");
      } catch (error) {
        expect(error).toBeInstanceOf(FreeloApiError);
        expect((error as FreeloApiError).statusCode).toBe(403);
      }
    });

    it("handles responses without JSON body", async () => {
      mockServer.use(
        http.get(`${BASE_URL}/test-text-error`, () => {
          return new HttpResponse("Server Error", {
            status: 500,
            statusText: "Internal Server Error",
          });
        })
      );

      try {
        await client.get("/test-text-error");
        expect.fail("Should have thrown FreeloApiError");
      } catch (error) {
        expect(error).toBeInstanceOf(FreeloApiError);
      }
    });
  });
});
