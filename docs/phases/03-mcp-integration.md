# Phase 3: MCP Protocol Integration

## Objective

Set up the MCP server infrastructure with proper tool registration, transport protocols, and behavioral annotations.

## Tasks

### 3.1 MCP Server Setup

Create `src/server.ts`:

```typescript
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';

export function createServer(client: FreeloClient): McpServer {
  const server = new McpServer({
    name: 'freelo-mcp',
    version: '1.0.0',
  });

  // Register all tools
  registerTools(server, client);

  return server;
}
```

### 3.2 Tool Registration System

Create `src/tools/index.ts`:

**Tool Definition Interface:**
```typescript
interface ToolDefinition {
  name: string;
  description: string;
  inputSchema: z.ZodType;
  annotations?: {
    readOnlyHint?: boolean;
    destructiveHint?: boolean;
    idempotentHint?: boolean;
    openWorldHint?: boolean;
  };
  handler: (args: any, client: FreeloClient) => Promise<any>;
}
```

**Registration Function:**
```typescript
function registerTools(server: McpServer, client: FreeloClient): void {
  const tools: ToolDefinition[] = [
    ...projectTools,
    ...taskTools,
    ...tasklistTools,
    // ... all other tools
  ];

  for (const tool of tools) {
    server.tool(
      tool.name,
      tool.description,
      zodToJsonSchema(tool.inputSchema),
      async (args) => tool.handler(args, client),
      tool.annotations
    );
  }
}
```

### 3.3 Behavioral Annotations Strategy

Categorize all tools with appropriate annotations:

**Read-Only Tools (readOnlyHint: true):**
- All `get*`, `list*`, `search*` operations
- Download operations
- Example: `get_project`, `list_tasks`, `search`

**Destructive Tools (destructiveHint: true):**
- Delete operations
- Archive operations (potentially destructive)
- Example: `delete_project`, `delete_task`

**Idempotent Tools (idempotentHint: true):**
- Update operations
- Activate operations
- Example: `update_task`, `activate_project`

**Non-idempotent Tools (default):**
- Create operations
- Example: `create_project`, `create_task`

### 3.4 Transport Protocols

**Primary: Stdio Transport (`src/index.ts`):**
```typescript
async function main() {
  const config = loadConfig();
  const client = new FreeloClient(config);
  const server = createServer(client);

  const transport = new StdioServerTransport();
  await server.connect(transport);
}
```

**Optional: HTTP Transport (`src/http-server.ts`):**
```typescript
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js';

// For web clients and n8n integration
```

**Optional: SSE Transport (`src/sse-server.ts`):**
```typescript
import { SSEServerTransport } from '@modelcontextprotocol/sdk/server/sse.js';

// Legacy support
```

### 3.5 CLI Entry Point

Create `bin/freelo-mcp.js`:
```javascript
#!/usr/bin/env node
import '../dist/index.js';
```

Update `package.json`:
```json
{
  "bin": {
    "freelo-mcp": "./bin/freelo-mcp.js"
  }
}
```

### 3.6 Tool Response Formatting

Create `src/utils/response.ts`:

```typescript
interface ToolResponse {
  content: Array<{
    type: 'text';
    text: string;
  }>;
  isError?: boolean;
}

function formatSuccess(data: any): ToolResponse {
  return {
    content: [{
      type: 'text',
      text: JSON.stringify(data, null, 2)
    }]
  };
}

function formatError(error: Error): ToolResponse {
  return {
    content: [{
      type: 'text',
      text: `Error: ${error.message}`
    }],
    isError: true
  };
}
```

### 3.7 Zod to JSON Schema Conversion

Utilize Zod's built-in JSON Schema generation for MCP tool definitions:

```typescript
import { zodToJsonSchema } from 'zod-to-json-schema';

// Convert Zod schema to JSON Schema for MCP
const jsonSchema = zodToJsonSchema(zodSchema, {
  $refStrategy: 'none'
});
```

## Deliverables

- [ ] MCP server instance creation
- [ ] Tool registration system
- [ ] Behavioral annotations for all tools
- [ ] Stdio transport (primary)
- [ ] HTTP transport (optional)
- [ ] SSE transport (optional)
- [ ] CLI entry point
- [ ] Response formatting utilities

## Dependencies

- Phase 2 completed (HTTP client, error handling)

## Estimated Complexity

Medium - MCP SDK integration, standard patterns
