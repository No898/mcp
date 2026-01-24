import { afterAll, afterEach, beforeAll } from "vitest";
import { mockServer } from "./mocks/server.js";

// Set required environment variables for testing
process.env.FREELO_EMAIL = "test@example.com";
process.env.FREELO_API_KEY = "test-api-key";
process.env.FREELO_BASE_URL = "https://api.freelo.io/v1";

// Start mock server before all tests
beforeAll(() => {
  mockServer.listen({ onUnhandledRequest: "error" });
});

// Reset handlers after each test
afterEach(() => {
  mockServer.resetHandlers();
});

// Close mock server after all tests
afterAll(() => {
  mockServer.close();
});
