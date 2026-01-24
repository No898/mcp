# Phase 5: Testing & Quality Assurance

## Objective

Ensure the MCP server is reliable, handles errors gracefully, and all tools work correctly with the Freelo API.

## Tasks

### 5.1 Unit Testing Setup

Configure Vitest:

```typescript
// vitest.config.ts
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    globals: true,
    environment: 'node',
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html'],
      exclude: ['node_modules', 'dist', 'tests'],
    },
  },
});
```

### 5.2 Unit Tests

**HTTP Client Tests (`tests/unit/client/`):**
- Authentication header generation
- Request URL building
- Query parameter serialization
- Error response parsing
- Rate limit handling

**Schema Tests (`tests/unit/schemas/`):**
- Valid input validation
- Invalid input rejection
- Edge cases (empty strings, negative numbers, etc.)

**Utility Tests (`tests/unit/utils/`):**
- Currency conversion (both directions)
- Date formatting
- Pagination parameter building

### 5.3 Integration Tests

**Tool Integration Tests (`tests/integration/tools/`):**

```typescript
// tests/integration/tools/projects.test.ts
describe('Project Tools', () => {
  let client: FreeloClient;

  beforeAll(() => {
    client = new FreeloClient(testConfig);
  });

  test('get_projects returns array of projects', async () => {
    const result = await getProjectsTool.handler({}, client);
    expect(Array.isArray(result)).toBe(true);
  });

  test('get_project returns project details', async () => {
    const result = await getProjectTool.handler(
      { project_id: TEST_PROJECT_ID },
      client
    );
    expect(result).toHaveProperty('id');
    expect(result).toHaveProperty('name');
  });
});
```

**API Integration Tests:**
- Test against real Freelo API (with test account)
- Verify response structure matches expected types
- Test pagination handling
- Test error responses

### 5.4 Mock Server for Testing

Create mock server for CI/CD:

```typescript
// tests/mocks/freelo-api.ts
import { setupServer } from 'msw/node';
import { http, HttpResponse } from 'msw';

export const handlers = [
  http.get('https://api.freelo.io/v1/projects', () => {
    return HttpResponse.json([
      { id: 1, name: 'Test Project' },
    ]);
  }),
  // ... more handlers
];

export const mockServer = setupServer(...handlers);
```

### 5.5 Error Handling Tests

Test error scenarios:
- 401 Unauthorized
- 404 Not Found
- 422 Validation Error
- 429 Rate Limit
- 500 Server Error
- Network errors

```typescript
describe('Error Handling', () => {
  test('handles 401 unauthorized', async () => {
    const client = new FreeloClient(invalidCredentials);
    await expect(client.get('/projects'))
      .rejects.toThrow(AuthenticationError);
  });

  test('handles rate limiting', async () => {
    // Mock 429 response
    await expect(client.get('/projects'))
      .rejects.toThrow(RateLimitError);
  });
});
```

### 5.6 MCP Protocol Tests

Test MCP server behavior:
- Tool registration
- Tool listing
- Tool execution
- Error propagation

```typescript
describe('MCP Server', () => {
  test('lists all registered tools', async () => {
    const server = createServer(mockClient);
    const tools = await server.listTools();
    expect(tools.length).toBeGreaterThan(90);
  });

  test('executes tool and returns result', async () => {
    const server = createServer(mockClient);
    const result = await server.callTool('get_projects', {});
    expect(result.content[0].type).toBe('text');
  });
});
```

### 5.7 End-to-End Testing

Manual testing checklist:
- [ ] Start server with Claude Desktop
- [ ] Execute read-only tools
- [ ] Execute create operations
- [ ] Execute update operations
- [ ] Execute delete operations
- [ ] Verify error messages are helpful

### 5.8 Code Quality

**Linting:**
```bash
npm run lint
```

**Type Checking:**
```bash
npm run typecheck
```

**Coverage Targets:**
- Statements: > 80%
- Branches: > 75%
- Functions: > 80%
- Lines: > 80%

### 5.9 CI/CD Pipeline

Create `.github/workflows/test.yml`:

```yaml
name: Test

on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: '20'
      - run: npm ci
      - run: npm run lint
      - run: npm run typecheck
      - run: npm run test:coverage
```

## Deliverables

- [ ] Unit test suite with >80% coverage
- [ ] Integration tests for all tool categories
- [ ] Mock server for offline testing
- [ ] Error handling test coverage
- [ ] MCP protocol tests
- [ ] CI/CD pipeline configuration
- [ ] E2E testing documentation

## Dependencies

- Phase 4 completed (all tools implemented)

## Estimated Complexity

Medium - Standard testing practices
