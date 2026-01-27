# Cline Configuration

[Cline](https://github.com/clinebot/cline) is a VS Code extension that supports MCP servers.

## Configuration

### Step 1: Install Cline

Install the Cline extension in VS Code from the marketplace.

### Step 2: Configure MCP Server

Open Cline settings and add the Freelo MCP server configuration:

```json
{
  "mcpServers": {
    "freelo": {
      "command": "npx",
      "args": ["@freeloapp/mcp"],
      "env": {
        "FREELO_EMAIL": "your@email.com",
        "FREELO_API_KEY": "your_api_key",
        "FREELO_USER_AGENT": "Cline/1.0"
      }
    }
  }
}
```

### Alternative: Global Installation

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
        "FREELO_USER_AGENT": "Cline/1.0"
      }
    }
  }
}
```

### Alternative: Docker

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
        "-e", "FREELO_USER_AGENT=Cline/1.0",
        "ghcr.io/freeloapp/mcp"
      ]
    }
  }
}
```

> **Note:** Docker must be installed and running. The `-i` flag is required for MCP stdio transport.

## Getting Your API Key

1. Log in to [Freelo](https://app.freelo.io)
2. Go to **Settings** > **API**
3. Copy your API key

## Usage

Once configured, you can interact with Freelo through Cline:

- Ask Cline to list your projects
- Create and manage tasks
- Track time on tasks
- Search across your Freelo workspace

## Example Prompts

- "List all my active Freelo projects"
- "Create a new task called 'Review PR' in the Development project"
- "Show me all tasks assigned to me"
- "What's the status of the Website Redesign project?"
