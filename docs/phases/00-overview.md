# Freelo MCP Server - Implementation Overview

## Project Goal

Create an MCP (Model Context Protocol) server that exposes the Freelo API to LLM agents like Claude, enabling AI-powered project management automation.

## Reference Implementation

Based on analysis of [karlost/FreeloMCP](https://github.com/karlost/FreeloMCP):
- 98 MCP tools covering the complete Freelo API v1
- Node.js runtime with multiple transport protocols (Stdio, HTTP, SSE)
- Zod schema validation
- Behavioral annotations (readOnly, destructive, idempotent)

## Source Materials

1. **PHP SDK** (`~/projects/freelo/php-sdk/`) - Full API coverage with 20+ resources
2. **JS SDK** (`~/projects/freelo/js-sdk/`) - TypeScript implementation with type definitions
3. **OpenAPI Spec** (`~/projects/freelo/php-sdk/.openapi/freelo-api-openapi.yaml`) - Complete API specification

## API Categories & Tools (Estimated ~95-100 tools)

| Category | Tools | Priority |
|----------|-------|----------|
| Projects | ~18 | High |
| Tasks | ~19 | High |
| Tasklists | ~6 | High |
| Subtasks | ~3 | Medium |
| Comments | ~3 | Medium |
| Time Tracking | ~4 | Medium |
| Work Reports | ~5 | Medium |
| Users | ~6 | Medium |
| Files | ~3 | Medium |
| Custom Fields | ~11 | Medium |
| Notifications | ~3 | Low |
| Events | ~2 | Low |
| Search | ~2 | Medium |
| Notes | ~4 | Low |
| Labels (Project) | ~5 | Low |
| Labels (Task) | ~3 | Low |
| Invoicing | ~4 | Low |
| Pinned Items | ~3 | Low |
| States | ~1 | Low |

## Technology Stack

- **Runtime**: Node.js 18+
- **Language**: TypeScript
- **MCP SDK**: @modelcontextprotocol/sdk
- **Validation**: Zod
- **HTTP Client**: Native fetch
- **Testing**: Jest/Vitest

## Phase Structure

1. **Phase 1**: Project Setup & Architecture
2. **Phase 2**: Core Infrastructure
3. **Phase 3**: MCP Protocol Integration
4. **Phase 4**: Tool Implementation
5. **Phase 5**: Testing & Quality Assurance
6. **Phase 6**: Documentation & Deployment

## Authentication

HTTP Basic Authentication:
- Email (username)
- API Key (password)
- User-Agent header (required)

## API Constraints

- Rate limit: 25 requests/minute
- On 429: Wait 60 seconds
- Currency format: Cents as string (e.g., "100025" = 1000.25)
- Pagination: `p` parameter, 0-indexed
