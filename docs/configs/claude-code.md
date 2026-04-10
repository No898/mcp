# Claude Code Configuration

## Remote Server (Recommended)

The easiest way to use the Freelo MCP server is via the hosted remote server. No local installation or API keys required — authentication is handled via OAuth.

### Method 1: Marketplace Plugin

Install from the Claude Code marketplace:

```bash
claude plugin install @freeloapp/mcp
```

This automatically configures the remote MCP server with OAuth authentication.

### Method 2: Manual Remote Configuration

Add to your Claude Code MCP settings file (`~/.claude/mcp.json`):

```json
{
  "mcpServers": {
    "freelo": {
      "type": "url",
      "url": "https://mcp.freelo.io/mcp"
    }
  }
}
```

On first use, Claude Code will open a browser window for OAuth authentication with your Freelo account.

---

## Self-Hosted (Stdio Mode)

For local development or self-hosted deployments, you can run the MCP server in stdio mode with API key authentication.

### Method 1: Via CLI Command

```bash
claude mcp add freelo -- npx @freeloapp/mcp
```

Then set environment variables in your shell profile (see [Environment Variables](#environment-variables) below).

### Method 2: Via Configuration File

Add to `~/.claude/mcp.json`:

```json
{
  "mcpServers": {
    "freelo": {
      "command": "npx",
      "args": ["@freeloapp/mcp"],
      "env": {
        "FREELO_EMAIL": "your@email.com",
        "FREELO_API_KEY": "your_api_key",
        "FREELO_USER_AGENT": "ClaudeCode/1.0"
      }
    }
  }
}
```

### Method 3: Project-Level Configuration

Create a `.claude/mcp.json` file in your project root:

```json
{
  "mcpServers": {
    "freelo": {
      "command": "npx",
      "args": ["@freeloapp/mcp"],
      "env": {
        "FREELO_EMAIL": "your@email.com",
        "FREELO_API_KEY": "your_api_key",
        "FREELO_USER_AGENT": "ClaudeCode/1.0"
      }
    }
  }
}
```

### Using Global Installation

```bash
npm install -g @freeloapp/mcp
```

```json
{
  "mcpServers": {
    "freelo": {
      "command": "freelo-mcp",
      "env": {
        "FREELO_EMAIL": "your@email.com",
        "FREELO_API_KEY": "your_api_key",
        "FREELO_USER_AGENT": "ClaudeCode/1.0"
      }
    }
  }
}
```

### Using Docker

For enhanced security without npm supply chain risks:

```json
{
  "mcpServers": {
    "freelo": {
      "command": "docker",
      "args": [
        "run", "-i", "--rm",
        "-e", "FREELO_EMAIL=your@email.com",
        "-e", "FREELO_API_KEY=your_api_key",
        "-e", "FREELO_USER_AGENT=ClaudeCode/1.0",
        "ghcr.io/freeloapp/mcp"
      ]
    }
  }
}
```

> **Note:** The `-i` flag is required for MCP stdio transport. Docker must be installed and running.

## Environment Variables

You can also set environment variables in your shell profile:

```bash
# Add to ~/.bashrc, ~/.zshrc, or equivalent
export FREELO_EMAIL="your@email.com"
export FREELO_API_KEY="your_api_key"
export FREELO_USER_AGENT="ClaudeCode/1.0"
```

Then simplify your configuration:

```json
{
  "mcpServers": {
    "freelo": {
      "command": "npx",
      "args": ["@freeloapp/mcp"]
    }
  }
}
```

## Getting Your API Key

1. Log in to [Freelo](https://app.freelo.io)
2. Go to **Settings** > **API**
3. Copy your API key

## Verifying the Configuration

1. Restart Claude Code or reload the configuration
2. Check for the Freelo server in the MCP servers list
3. Ask Claude to "list my Freelo projects" to verify

## Usage Examples

Once configured, you can ask Claude Code to:

- "List all my Freelo projects"
- "Create a new task in the Marketing project"
- "Show overdue tasks"
- "Track time on task #123"
- "Search for tasks related to 'website redesign'"
