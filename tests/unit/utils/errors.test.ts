import { describe, it, expect } from "vitest";
import {
  FreeloApiError,
  AuthenticationError,
  NotFoundError,
  RateLimitError,
  ValidationError,
  isApiError,
  isAuthenticationError,
  isNotFoundError,
  isRateLimitError,
  isValidationError,
} from "../../../src/utils/errors.js";

describe("Error Classes", () => {
  describe("FreeloApiError", () => {
    it("creates error with message and status code", () => {
      const error = new FreeloApiError("Something went wrong", 500);
      expect(error.message).toBe("Something went wrong");
      expect(error.statusCode).toBe(500);
      expect(error.name).toBe("FreeloApiError");
    });

    it("stores response body", () => {
      const response = { detail: "error info" };
      const error = new FreeloApiError("Error", 500, response);
      expect(error.response).toEqual(response);
    });

    it("is an instance of Error", () => {
      const error = new FreeloApiError("Error", 500);
      expect(error).toBeInstanceOf(Error);
    });
  });

  describe("AuthenticationError", () => {
    it("creates error with default message", () => {
      const error = new AuthenticationError();
      expect(error.message).toBe("Authentication failed");
      expect(error.statusCode).toBe(401);
      expect(error.name).toBe("AuthenticationError");
    });

    it("creates error with custom message", () => {
      const error = new AuthenticationError("Invalid credentials");
      expect(error.message).toBe("Invalid credentials");
    });

    it("is an instance of FreeloApiError", () => {
      const error = new AuthenticationError();
      expect(error).toBeInstanceOf(FreeloApiError);
    });
  });

  describe("NotFoundError", () => {
    it("creates error with default message", () => {
      const error = new NotFoundError();
      expect(error.message).toBe("Resource not found");
      expect(error.statusCode).toBe(404);
      expect(error.name).toBe("NotFoundError");
    });

    it("creates error with custom message", () => {
      const error = new NotFoundError("Project not found");
      expect(error.message).toBe("Project not found");
    });

    it("is an instance of FreeloApiError", () => {
      const error = new NotFoundError();
      expect(error).toBeInstanceOf(FreeloApiError);
    });
  });

  describe("RateLimitError", () => {
    it("creates error with default values", () => {
      const error = new RateLimitError();
      expect(error.message).toBe("Rate limit exceeded");
      expect(error.statusCode).toBe(429);
      expect(error.retryAfter).toBe(60);
      expect(error.name).toBe("RateLimitError");
    });

    it("creates error with custom retry after", () => {
      const error = new RateLimitError("Too many requests", 30);
      expect(error.retryAfter).toBe(30);
    });

    it("is an instance of FreeloApiError", () => {
      const error = new RateLimitError();
      expect(error).toBeInstanceOf(FreeloApiError);
    });
  });

  describe("ValidationError", () => {
    it("creates error with default values", () => {
      const error = new ValidationError();
      expect(error.message).toBe("Validation failed");
      expect(error.statusCode).toBe(422);
      expect(error.errors).toEqual({});
      expect(error.name).toBe("ValidationError");
    });

    it("creates error with field errors", () => {
      const errors = {
        name: ["Name is required"],
        email: ["Email is invalid", "Email already exists"],
      };
      const error = new ValidationError("Invalid input", errors);
      expect(error.errors).toEqual(errors);
    });

    it("is an instance of FreeloApiError", () => {
      const error = new ValidationError();
      expect(error).toBeInstanceOf(FreeloApiError);
    });
  });
});

describe("Type Guard Functions", () => {
  describe("isApiError", () => {
    it("returns true for FreeloApiError", () => {
      expect(isApiError(new FreeloApiError("Error", 500))).toBe(true);
    });

    it("returns true for subclasses", () => {
      expect(isApiError(new AuthenticationError())).toBe(true);
      expect(isApiError(new NotFoundError())).toBe(true);
      expect(isApiError(new RateLimitError())).toBe(true);
      expect(isApiError(new ValidationError())).toBe(true);
    });

    it("returns false for standard Error", () => {
      expect(isApiError(new Error("Error"))).toBe(false);
    });

    it("returns false for non-errors", () => {
      expect(isApiError("error")).toBe(false);
      expect(isApiError(null)).toBe(false);
      expect(isApiError(undefined)).toBe(false);
      expect(isApiError({})).toBe(false);
    });
  });

  describe("isAuthenticationError", () => {
    it("returns true for AuthenticationError", () => {
      expect(isAuthenticationError(new AuthenticationError())).toBe(true);
    });

    it("returns false for other API errors", () => {
      expect(isAuthenticationError(new NotFoundError())).toBe(false);
      expect(isAuthenticationError(new FreeloApiError("Error", 401))).toBe(false);
    });

    it("returns false for non-errors", () => {
      expect(isAuthenticationError(null)).toBe(false);
    });
  });

  describe("isNotFoundError", () => {
    it("returns true for NotFoundError", () => {
      expect(isNotFoundError(new NotFoundError())).toBe(true);
    });

    it("returns false for other API errors", () => {
      expect(isNotFoundError(new AuthenticationError())).toBe(false);
    });

    it("returns false for non-errors", () => {
      expect(isNotFoundError(null)).toBe(false);
    });
  });

  describe("isRateLimitError", () => {
    it("returns true for RateLimitError", () => {
      expect(isRateLimitError(new RateLimitError())).toBe(true);
    });

    it("returns false for other API errors", () => {
      expect(isRateLimitError(new AuthenticationError())).toBe(false);
    });

    it("returns false for non-errors", () => {
      expect(isRateLimitError(null)).toBe(false);
    });
  });

  describe("isValidationError", () => {
    it("returns true for ValidationError", () => {
      expect(isValidationError(new ValidationError())).toBe(true);
    });

    it("returns false for other API errors", () => {
      expect(isValidationError(new AuthenticationError())).toBe(false);
    });

    it("returns false for non-errors", () => {
      expect(isValidationError(null)).toBe(false);
    });
  });
});
