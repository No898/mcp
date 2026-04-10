# Deployment Guide

## Docker Deployment

### Build

```bash
docker build -t freelo-mcp .
```

### Run

```bash
docker run -d \
  --name freelo-mcp \
  -p 3000:3000 \
  -e OAUTH_SERVER_URL=https://identity.freelo.io \
  -e MCP_RESOURCE_URL=https://mcp.freelo.io \
  -e FREELO_USER_AGENT=FreeloMCP/2.0 \
  freelo-mcp
```

### Docker Compose

```yaml
services:
  freelo-mcp:
    build: .
    ports:
      - "3000:3000"
    environment:
      MCP_TRANSPORT: http
      OAUTH_SERVER_URL: https://identity.freelo.io
      MCP_RESOURCE_URL: https://mcp.freelo.io
      FREELO_USER_AGENT: FreeloMCP/2.0
      MCP_MAX_SESSIONS: "1000"
      MCP_SESSION_IDLE_TIMEOUT: "1800000"
      MCP_RATE_LIMIT_WINDOW: "60000"
      MCP_RATE_LIMIT_MAX: "100"
    healthcheck:
      test: ["CMD", "wget", "-q", "--spider", "http://localhost:3000/health"]
      interval: 30s
      timeout: 5s
      start_period: 10s
    restart: unless-stopped
```

## Environment Variables Reference

### Transport

| Variable | Default | Description |
|----------|---------|-------------|
| `MCP_TRANSPORT` | `stdio` | Transport mode: `stdio` or `http` |

### Stdio Mode (Basic Auth)

| Variable | Default | Description |
|----------|---------|-------------|
| `FREELO_EMAIL` | *(required)* | Freelo account email |
| `FREELO_API_KEY` | *(required)* | Freelo API key |

### HTTP Mode (OAuth 2.0)

| Variable | Default | Description |
|----------|---------|-------------|
| `MCP_HTTP_PORT` | `3000` | HTTP server port |
| `MCP_HTTP_HOST` | `0.0.0.0` | HTTP server bind address |
| `OAUTH_SERVER_URL` | `https://identity.freelo.io` | OAuth authorization server URL |
| `MCP_RESOURCE_URL` | `https://mcp.freelo.io` | OAuth resource server URL (public URL of this server) |

### Session Management

| Variable | Default | Description |
|----------|---------|-------------|
| `MCP_SESSION_IDLE_TIMEOUT` | `1800000` | Idle session timeout in ms (30 min) |
| `MCP_MAX_SESSIONS` | `1000` | Maximum concurrent sessions |

### Rate Limiting

| Variable | Default | Description |
|----------|---------|-------------|
| `MCP_RATE_LIMIT_WINDOW` | `60000` | Rate limit window in ms (1 min) |
| `MCP_RATE_LIMIT_MAX` | `100` | Max requests per window per user |

### Shared

| Variable | Default | Description |
|----------|---------|-------------|
| `FREELO_USER_AGENT` | `FreeloMCP/1.0 (freelo-mcp@example.com)` | User-Agent header for Freelo API |
| `FREELO_BASE_URL` | `https://api.freelo.io/v1` | Freelo API base URL |
| `MCP_SHUTDOWN_TIMEOUT` | `10000` | Graceful shutdown timeout in ms |

## OAuth Server Requirements

The HTTP transport requires an OAuth 2.0 authorization server (e.g., `identity.freelo.io`) that:

1. Supports the **Authorization Code** grant type
2. Issues **RS256-signed JWT** access tokens
3. Publishes a **JWKS endpoint** at `/.well-known/jwks.json`
4. Supports **token refresh** via `refresh_token` grant
5. Optionally supports **token revocation**

The MCP server acts as an OAuth proxy — it redirects `/authorize` requests to the identity server and proxies `/token` and `/revoke` requests.

## Reverse Proxy Configuration

### Nginx

```nginx
upstream freelo-mcp {
    server 127.0.0.1:3000;
}

server {
    listen 443 ssl http2;
    server_name mcp.freelo.io;

    ssl_certificate     /etc/ssl/certs/mcp.freelo.io.pem;
    ssl_certificate_key /etc/ssl/private/mcp.freelo.io.key;

    location / {
        proxy_pass http://freelo-mcp;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;

        # SSE support
        proxy_set_header Connection '';
        proxy_buffering off;
        proxy_cache off;
        chunked_transfer_encoding off;

        # Timeouts for long-lived SSE connections
        proxy_read_timeout 300s;
        proxy_send_timeout 300s;
    }

    location /health {
        proxy_pass http://freelo-mcp;
        access_log off;
    }
}
```

### Caddy

```caddy
mcp.freelo.io {
    reverse_proxy localhost:3000 {
        flush_interval -1
        transport http {
            read_timeout 300s
        }
    }
}
```

## Monitoring and Alerting

### Health Check

The `/health` endpoint returns:

```json
{
  "status": "ok",
  "version": "2.0.0",
  "uptime": 12345.67,
  "sessions": 42,
  "timestamp": "2026-04-10T12:00:00.000Z"
}
```

Use this for:
- Docker `HEALTHCHECK`
- Load balancer health probes
- Uptime monitoring (e.g., Pingdom, UptimeRobot)

### Structured Logs

The server outputs structured JSON logs to stderr. Each log entry includes:

```json
{
  "level": "info",
  "msg": "HTTP request",
  "ts": "2026-04-10T12:00:00.000Z",
  "requestId": "uuid",
  "method": "POST",
  "path": "/mcp",
  "status": 200,
  "latency": 45,
  "userId": "user-sub-claim"
}
```

Forward these to your log aggregation system (ELK, Grafana Loki, Datadog, etc.) for:

- **Request latency** monitoring (p50, p95, p99)
- **Error rate** alerting (5xx responses)
- **Rate limit** tracking (429 responses)
- **Session count** monitoring (active sessions from `/health`)
- **Per-user** usage analytics

### Recommended Alerts

| Metric | Threshold | Action |
|--------|-----------|--------|
| Error rate (5xx) | > 1% over 5 min | Investigate logs |
| Request latency p95 | > 5s | Check Freelo API status |
| Active sessions | > 80% of `MCP_MAX_SESSIONS` | Scale up or increase limit |
| Health check failure | 3 consecutive | Restart container |
| Rate limit hits (429) | Sustained | Review per-user limits |
