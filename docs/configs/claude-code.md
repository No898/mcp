# Claude Code Configuration

## Configuration Methods

Claude Code supports multiple ways to configure MCP servers.

### Method 1: Via Settings UI

1. Open Claude Code settings
2. Navigate to **MCP Servers**
3. Click **Add Server**
4. Enter the configuration details

### Method 2: Via Configuration File

Add to your Claude Code MCP settings file:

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

## Using Global Installation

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
