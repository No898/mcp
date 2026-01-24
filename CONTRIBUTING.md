# Contributing to Freelo MCP Server

Thank you for your interest in contributing to the Freelo MCP Server! This document provides guidelines and instructions for contributing.

## Code of Conduct

Please be respectful and constructive in all interactions. We welcome contributions from everyone.

## Getting Started

### Prerequisites

- Node.js 18 or higher
- npm 9 or higher
- A Freelo account with API access

### Development Setup

1. **Clone the repository**

   ```bash
   git clone https://github.com/freeloapp/mcp.git
   cd mcp
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Set up environment variables**

   ```bash
   cp .env.example .env
   # Edit .env with your Freelo credentials
   ```

4. **Build the project**

   ```bash
   npm run build
   ```

5. **Run tests**

   ```bash
   npm test
   ```

## Development Workflow

### Branch Naming

- `feature/description` - New features
- `fix/description` - Bug fixes
- `docs/description` - Documentation updates
- `refactor/description` - Code refactoring

### Code Style

This project uses ESLint and Prettier for code formatting:

```bash
# Check formatting
npm run format:check

# Fix formatting
npm run format

# Run linter
npm run lint

# Fix lint issues
npm run lint:fix
```

### Type Checking

```bash
npm run typecheck
```

### Testing

```bash
# Run tests in watch mode
npm test

# Run tests once
npm run test:run

# Run tests with coverage
npm run test:coverage
```

## Adding New Tools

### Tool Structure

Each tool should be in its own file under `src/tools/<category>/`:

```typescript
import { z } from "zod";
import type { ToolDefinition } from "../types.js";

const inputSchema = z.object({
  // Define parameters with descriptions
  param_name: z.string().describe("Parameter description"),
});

export const myNewTool: ToolDefinition<typeof inputSchema> = {
  name: "my_new_tool",
  description: "Clear description of what this tool does.",
  inputSchema,
  annotations: {
    // Choose appropriate annotation(s)
    readOnlyHint: true,      // For read operations
    idempotentHint: true,    // For safe-to-retry operations
    destructiveHint: true,   // For irreversible operations
  },
  handler: async (args, client) => {
    // Implementation
    return client.get(`/endpoint/${args.param_name}`);
  },
};
```

### Registering Tools

1. Export from the category's `index.ts`
2. Tool is automatically registered via the main tools index

### Tool Guidelines

- Use clear, descriptive names in `snake_case`
- Provide detailed descriptions
- Use appropriate behavioral annotations
- Add Zod descriptions to all parameters
- Handle errors appropriately
- Follow existing patterns in similar tools

## Pull Request Process

1. **Create a feature branch**

   ```bash
   git checkout -b feature/my-feature
   ```

2. **Make your changes**

   - Write clean, documented code
   - Add tests for new functionality
   - Update documentation if needed

3. **Run quality checks**

   ```bash
   npm run format
   npm run lint
   npm run typecheck
   npm run test:run
   ```

4. **Commit your changes**

   Use clear, descriptive commit messages:

   ```
   feat: add new_tool_name tool for feature X
   fix: handle edge case in existing_tool
   docs: update README with new configuration option
   ```

5. **Push and create a Pull Request**

   ```bash
   git push origin feature/my-feature
   ```

6. **PR Requirements**

   - Clear description of changes
   - All tests passing
   - No linting errors
   - Documentation updated if needed

## Reporting Issues

### Bug Reports

Please include:

- Steps to reproduce
- Expected behavior
- Actual behavior
- Node.js version
- Operating system
- Error messages/logs

### Feature Requests

Please include:

- Clear description of the feature
- Use case / motivation
- Potential implementation approach (optional)

## Questions?

If you have questions, feel free to:

- Open a GitHub issue
- Check existing documentation

Thank you for contributing!
