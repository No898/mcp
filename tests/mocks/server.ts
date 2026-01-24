import { setupServer } from "msw/node";
import { handlers } from "./handlers.js";

// Create the mock server with the default handlers
export const mockServer = setupServer(...handlers);

// Export handlers for custom test scenarios
export { handlers };
