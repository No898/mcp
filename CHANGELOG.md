# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - 2026-01-23

### Added

- Initial release of Freelo MCP Server
- **104 tools** covering the complete Freelo API v1:
  - Projects (15 tools): list, create, update, archive, delete projects
  - Tasks (24 tools): CRUD operations, time estimates, reminders, public links
  - Tasklists (6 tools): list, create, template support
  - Subtasks (2 tools): list and create subtasks
  - Comments (3 tools): add, update, list comments
  - Time Tracking (3 tools): start, stop, edit time tracking
  - Work Reports (4 tools): CRUD operations for work reports
  - Users (6 tools): list users, invitations, out-of-office management
  - Files (3 tools): upload, download, list files
  - Custom Fields (13 tools): create, update, delete custom fields and values
  - Search (1 tool): full-text search across Freelo
  - Notifications (3 tools): list and manage notifications
  - Events (1 tool): activity log access
  - Notes (4 tools): CRUD operations for notes
  - Project Labels (5 tools): manage project labels
  - Task Labels (3 tools): manage task labels
  - Invoicing (4 tools): invoice management
  - Pinned Items (3 tools): manage pinned shortcuts
  - States (1 tool): list task states
- Behavioral annotations for safe AI usage:
  - `readOnlyHint` for read-only operations
  - `idempotentHint` for safe-to-retry operations
  - `destructiveHint` for irreversible operations
- Zod schema validation for all input parameters
- Rate limiting awareness (25 requests/minute)
- Comprehensive documentation:
  - README with installation and configuration instructions
  - Complete tool reference documentation
  - Configuration examples for Claude Desktop, Claude Code, Cline, and n8n
- TypeScript support with full type definitions
- Stdio transport for MCP communication

### Security

- HTTP Basic Authentication with email and API key
- Required User-Agent header for API identification
- No sensitive data stored locally

## [2.0.0] - 2026-04-XX

### Added

- HTTP/SSE transport for remote server deployment
- OAuth 2.0 authentication via identity.freelo.io proxy
- JWT (RS256) token verification with JWKS key rotation support
- Session management with configurable idle timeout and max session limit
- Health check endpoint (`GET /health`)
- OAuth discovery endpoints (`.well-known/oauth-authorization-server`, `.well-known/oauth-protected-resource`)
- Rate limiting per user on MCP endpoint
- Structured JSON request logging with request ID, latency, and user tracking
- CORS support with configurable origins
- Graceful shutdown with timeout
- Claude Code marketplace plugin packaging
- Security test suite (algorithm confusion, token replay, error leaking)
- E2E OAuth flow tests
- Multi-user isolation tests
- HTTP transport integration tests with supertest
- Deployment documentation with Docker, reverse proxy, and monitoring guides

### Changed

- Replaced custom HTTP client with official `@freeloapp/js-sdk` wrapper
- Refactored architecture: client factory pattern for per-user isolation
- Extracted `createApp()` for testable HTTP server setup
- Version bumped to 2.0.0

### Deprecated

- Stdio mode remains supported for self-hosted deployments, but HTTP mode is now the primary transport

## [Unreleased]

### Planned

- Resource support for Freelo entities
- Prompt templates for common workflows
- Webhook integration for real-time updates
