# HTTP API Reference

## Endpoints

### `POST /mcp` — MCP Protocol Endpoint

Main endpoint for MCP protocol communication. Handles `initialize`, `tools/list`, `tools/call`, and other MCP methods.

**Authentication:** Bearer token (JWT) required.

**Headers:**
- `Authorization: Bearer <access_token>` — Required
- `Content-Type: application/json` — Required
- `Mcp-Session-Id: <session-id>` — Required for requests after initialization

**Request body:** JSON-RPC 2.0 message per the MCP specification.

**Response:** JSON-RPC 2.0 response. The `Mcp-Session-Id` header is returned on initialization.

---

### `GET /mcp` — SSE Stream

Retrieves server-sent events for an existing session.

**Authentication:** Bearer token required.

**Headers:**
- `Authorization: Bearer <access_token>`
- `Mcp-Session-Id: <session-id>` — Required

---

### `DELETE /mcp` — Close Session

Closes an existing MCP session.

**Authentication:** Bearer token required.

**Headers:**
- `Authorization: Bearer <access_token>`
- `Mcp-Session-Id: <session-id>` — Required

---

### `GET /health` — Health Check

Returns server status. No authentication required.

**Response:**
```json
{
  "status": "ok",
  "version": "2.0.0",
  "uptime": 12345.67,
  "sessions": 42,
  "timestamp": "2026-04-10T12:00:00.000Z"
}
```

---

### `GET /.well-known/oauth-authorization-server` — OAuth AS Metadata

Returns OAuth 2.0 Authorization Server metadata per [RFC 8414](https://datatracker.ietf.org/doc/html/rfc8414).

**Response:**
```json
{
  "issuer": "https://identity.freelo.io",
  "authorization_endpoint": "https://mcp.freelo.io/authorize",
  "token_endpoint": "https://mcp.freelo.io/token",
  "revocation_endpoint": "https://mcp.freelo.io/revoke",
  "response_types_supported": ["code"],
  "grant_types_supported": ["authorization_code", "refresh_token"],
  "scopes_supported": ["read", "write", "projects", "tasks", "users", "profile"]
}
```

---

### `GET /.well-known/oauth-protected-resource` — OAuth RS Metadata

Returns OAuth 2.0 Protected Resource metadata per [RFC 9728](https://datatracker.ietf.org/doc/html/rfc9728).

**Response:**
```json
{
  "resource": "https://mcp.freelo.io",
  "authorization_servers": ["https://identity.freelo.io"],
  "scopes_supported": ["read", "write", "projects", "tasks", "users", "profile"]
}
```

---

### `GET /authorize` — OAuth Authorization (Proxy)

Redirects the client to the identity server's authorization endpoint. Proxies the OAuth 2.0 Authorization Code flow.

**Query parameters:**
- `client_id` — OAuth client ID
- `redirect_uri` — Callback URL
- `response_type` — Must be `code`
- `state` — CSRF protection state
- `scope` — Requested scopes (space-separated)
- `code_challenge` — PKCE code challenge
- `code_challenge_method` — PKCE method (`S256`)

**Response:** 302 redirect to the identity server.

---

### `POST /token` — OAuth Token Exchange (Proxy)

Proxies token requests to the identity server. Supports authorization code exchange and token refresh.

**Request body (authorization code):**
```json
{
  "grant_type": "authorization_code",
  "code": "<auth_code>",
  "redirect_uri": "<callback_url>",
  "client_id": "<client_id>",
  "code_verifier": "<pkce_verifier>"
}
```

**Request body (refresh token):**
```json
{
  "grant_type": "refresh_token",
  "refresh_token": "<refresh_token>",
  "client_id": "<client_id>"
}
```

**Response:**
```json
{
  "access_token": "<jwt>",
  "refresh_token": "<token>",
  "token_type": "Bearer",
  "expires_in": 3600,
  "scope": "read write"
}
```

---

### `POST /revoke` — OAuth Token Revocation (Proxy)

Proxies token revocation requests to the identity server per [RFC 7009](https://datatracker.ietf.org/doc/html/rfc7009).

**Request body:**
```json
{
  "token": "<access_or_refresh_token>",
  "token_type_hint": "access_token"
}
```

**Response:** 200 OK (empty body on success).
