# n8n Configuration

[n8n](https://n8n.io) is a workflow automation platform that can integrate with MCP servers.

## Prerequisites

- n8n installed and running
- Node.js 18+ available on the n8n server

## Configuration

### Option 1: Using the MCP Node

If n8n has native MCP support, configure a new MCP connection:

**Server Command:**
```
npx @freeloapp/mcp
```

**Environment Variables:**
```
FREELO_EMAIL=your@email.com
FREELO_API_KEY=your_api_key
FREELO_USER_AGENT=n8n/1.0
```

### Option 2: Custom Execute Command

Use the Execute Command node to interact with the MCP server:

```bash
# Start the server (stdio transport)
npx @freeloapp/mcp
```

### Option 3: HTTP Transport (If Supported)

If using HTTP transport mode (when available):

**Base URL:** `http://localhost:3000`

Configure with standard HTTP Request nodes for direct API calls.

## Environment Variables

For self-hosted n8n, add these to your environment:

```bash
# Docker
docker run -e FREELO_EMAIL=your@email.com -e FREELO_API_KEY=your_api_key ...

# Docker Compose
environment:
  - FREELO_EMAIL=your@email.com
  - FREELO_API_KEY=your_api_key
  - FREELO_USER_AGENT=n8n/1.0

# systemd service
Environment="FREELO_EMAIL=your@email.com"
Environment="FREELO_API_KEY=your_api_key"
Environment="FREELO_USER_AGENT=n8n/1.0"
```

## Getting Your API Key

1. Log in to [Freelo](https://app.freelo.io)
2. Go to **Settings** > **API**
3. Copy your API key

## Example Workflows

### Sync Tasks to Notion

1. Trigger: Schedule (daily)
2. MCP: Get all tasks
3. Filter: Overdue tasks only
4. Notion: Create entries for each overdue task

### Slack Notifications for New Tasks

1. Trigger: Webhook (from Freelo)
2. MCP: Get task details
3. Slack: Send notification

### Time Report to Spreadsheet

1. Trigger: Schedule (weekly)
2. MCP: Get work reports
3. Google Sheets: Append rows

## Notes

- The MCP server uses stdio transport by default
- Consider running the server as a sidecar container for Docker deployments
- Rate limiting: Freelo API allows 25 requests per minute
