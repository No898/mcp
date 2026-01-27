# Claude Desktop Configuration

## Configuration File Location

- **macOS**: `~/Library/Application Support/Claude/claude_desktop_config.json`
- **Windows**: `%APPDATA%\Claude\claude_desktop_config.json`
- **Linux**: `~/.config/Claude/claude_desktop_config.json`

## Using npx (Recommended)

Add to your `claude_desktop_config.json`:

```json
{
  "mcpServers": {
    "freelo": {
      "command": "npx",
      "args": ["@freeloapp/mcp"],
      "env": {
        "FREELO_EMAIL": "your@email.com",
        "FREELO_API_KEY": "your_api_key",
        "FREELO_USER_AGENT": "ClaudeDesktop/1.0"
      }
    }
  }
}
```

## Using Global npm Installation

First install globally:

```bash
npm install -g @freeloapp/mcp
```

Then add to your `claude_desktop_config.json`:

```json
{
  "mcpServers": {
    "freelo": {
      "command": "freelo-mcp",
      "env": {
        "FREELO_EMAIL": "your@email.com",
        "FREELO_API_KEY": "your_api_key",
        "FREELO_USER_AGENT": "ClaudeDesktop/1.0"
      }
    }
  }
}
```

## Using Local Development Build

If you're developing locally:

```json
{
  "mcpServers": {
    "freelo": {
      "command": "node",
      "args": ["/path/to/freelo-mcp/dist/index.js"],
      "env": {
        "FREELO_EMAIL": "your@email.com",
        "FREELO_API_KEY": "your_api_key",
        "FREELO_USER_AGENT": "ClaudeDesktop/1.0"
      }
    }
  }
}
```

## Using Docker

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
        "-e", "FREELO_USER_AGENT=ClaudeDesktop/1.0",
        "ghcr.io/freeloapp/mcp"
      ]
    }
  }
}
```

> **Note:** The `-i` flag is required for MCP stdio transport. Docker must be installed and running on your system.

### Pinning a specific version

```json
{
  "mcpServers": {
    "freelo": {
      "command": "docker",
      "args": [
        "run", "-i", "--rm",
        "-e", "FREELO_EMAIL=your@email.com",
        "-e", "FREELO_API_KEY=your_api_key",
        "ghcr.io/freeloapp/mcp:1.0.0"
      ]
    }
  }
}
```

## Getting Your API Key

1. Log in to [Freelo](https://app.freelo.io)
2. Go to **Settings** > **API**
3. Copy your API key

## Verifying the Configuration

After updating the configuration:

1. Restart Claude Desktop
2. Look for the MCP server indicator in the interface
3. Try asking Claude to "list my Freelo projects"

## Troubleshooting

### Server Not Starting

- Check that Node.js 18+ is installed: `node --version`
- Verify the configuration JSON is valid
- Check Claude Desktop logs for error messages

### Authentication Errors

- Verify your email and API key are correct
- Ensure there are no extra spaces in the credentials
- Try generating a new API key in Freelo settings

### Permission Issues

- Ensure Claude Desktop has network access
- Check if a firewall is blocking outgoing connections
