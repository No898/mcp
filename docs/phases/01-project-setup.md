# Phase 1: Project Setup & Architecture

## Objective

Initialize the project structure, configure TypeScript, and establish the foundational architecture for the MCP server.

## Tasks

### 1.1 Initialize Node.js Project

```bash
npm init -y
```

Configure `package.json`:
- Set `"type": "module"` for ES modules
- Set `"engines": { "node": ">=18.0.0" }`
- Add required scripts (build, start, test, lint)

### 1.2 Install Dependencies

**Production Dependencies:**
```bash
npm install @modelcontextprotocol/sdk zod
```

**Development Dependencies:**
```bash
npm install -D typescript @types/node vitest eslint prettier
```

### 1.3 Configure TypeScript

Create `tsconfig.json`:
```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "NodeNext",
    "moduleResolution": "NodeNext",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "outDir": "./dist",
    "rootDir": "./src",
    "declaration": true,
    "declarationMap": true,
    "sourceMap": true
  },
  "include": ["src/**/*"],
  "exclude": ["node_modules", "dist"]
}
```

### 1.4 Create Project Structure

```
freelo-mcp/
├── src/
│   ├── index.ts              # Main entry point (Stdio transport)
│   ├── server.ts             # MCP server setup
│   ├── config.ts             # Configuration management
│   ├── client/
│   │   ├── http-client.ts    # HTTP client for Freelo API
│   │   └── types.ts          # API response types
│   ├── tools/
│   │   ├── index.ts          # Tool registry
│   │   ├── projects/         # Project tools
│   │   ├── tasks/            # Task tools
│   │   ├── tasklists/        # Tasklist tools
│   │   ├── users/            # User tools
│   │   └── ...               # Other tool categories
│   ├── schemas/
│   │   ├── common.ts         # Shared Zod schemas
│   │   ├── projects.ts       # Project schemas
│   │   ├── tasks.ts          # Task schemas
│   │   └── ...               # Other schemas
│   └── utils/
│       ├── pagination.ts     # Pagination helpers
│       ├── currency.ts       # Currency formatting
│       └── errors.ts         # Error handling
├── bin/
│   └── freelo-mcp.js         # CLI entry point
├── tests/
│   ├── unit/
│   └── integration/
├── docs/
├── package.json
├── tsconfig.json
├── .env.example
├── .gitignore
└── README.md
```

### 1.5 Create Configuration Files

**.gitignore:**
```
node_modules/
dist/
.env
*.log
.DS_Store
coverage/
```

**.env.example:**
```
FREELO_EMAIL=your@email.com
FREELO_API_KEY=your_api_key
FREELO_USER_AGENT=YourApp/1.0 (contact@example.com)
```

### 1.6 Setup ESLint & Prettier

Create basic linting and formatting configuration for code quality.

## Deliverables

- [ ] Initialized npm project with correct configuration
- [ ] TypeScript configured with strict mode
- [ ] Project directory structure created
- [ ] All dependencies installed
- [ ] Git repository initialized with .gitignore
- [ ] Basic README.md with project description

## Dependencies

None (first phase)

## Estimated Complexity

Low - Standard project scaffolding
