# Freelo MCP Server

Official MCP (Model Context Protocol) server for the [Freelo](https://www.freelo.io) project management API. This server enables AI assistants like Claude to interact with Freelo for automated project management tasks.

## Quick Start

1. **Get your API key** — Log in to [Freelo](https://app.freelo.io), go to **Settings** > **API**, and copy your API key
2. **Configure your MCP client** — Add this to your Claude Desktop config (`claude_desktop_config.json`):

```json
{
  "mcpServers": {
    "freelo": {
      "command": "npx",
      "args": ["@freeloapp/mcp"],
      "env": {
        "FREELO_EMAIL": "your@email.com",
        "FREELO_API_KEY": "your_api_key"
      }
    }
  }
}
```

3. **Restart your client** and ask: *"List my Freelo projects"*

> For other clients (Claude Code, Cline, n8n), see [Integration Guides](#integration-guides) below.

## Prerequisites

- **Freelo account** with an API key ([get one here](https://app.freelo.io/settings/api))
- **One of the following:**
  - Node.js 18+ (for npx or npm install)
  - Docker (for containerized setup — no Node.js needed)

## Features

- **104 tools** covering the complete Freelo API v1
- **Full TypeScript support** with type-safe schemas
- **Behavioral annotations** for safe AI usage (readOnly, destructive, idempotent)
- **Zod validation** for all input parameters
- **Rate limiting aware** - handles API constraints gracefully

## Installation

### Via npx (Recommended)

No installation needed. Configure directly in your MCP client:

```bash
npx @freeloapp/mcp
```

### Via npm (Global)

```bash
npm install -g @freeloapp/mcp
```

### Local Development

```bash
git clone https://github.com/freeloapp/mcp.git
cd mcp
npm install
npm run build
```

### Via Docker

For enhanced security (no npm supply chain risk):

```bash
docker run -i --rm \
  -e FREELO_EMAIL=your@email.com \
  -e FREELO_API_KEY=your_api_key \
  ghcr.io/freeloapp/mcp
```

> **Note:** The `-i` flag is required — MCP uses stdio transport (stdin/stdout), so stdin must remain connected.

### Via Make (no Node.js required)

```bash
make init   # copies .env.example → .env and builds the Docker image
# edit .env with your credentials
make up     # starts the server
make down   # stops the server
```

## Configuration

### Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `FREELO_EMAIL` | Yes | Your Freelo account email |
| `FREELO_API_KEY` | Yes | API key from [Freelo settings](https://app.freelo.io/settings/api) |
| `FREELO_USER_AGENT` | No | Application identifier (default: `FreeloMCP/1.0`) |

## Integration Guides

### Claude Desktop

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

Or using Docker:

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

> For more options (global install, local dev, version pinning, troubleshooting), see [Claude Desktop Configuration](docs/configs/claude-desktop.md).

### Claude Code

Add to your MCP settings:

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

Or using Docker:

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

> For more options (CLI setup, project-level config, environment variables), see [Claude Code Configuration](docs/configs/claude-code.md).

> For Cline (VS Code) setup, see [Cline Configuration](docs/configs/cline.md). For n8n integration, see [n8n Configuration](docs/configs/n8n.md).

### Using Environment File

For local development, copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

Then fill in your credentials:

```env
FREELO_EMAIL=your@email.com
FREELO_API_KEY=your_api_key
FREELO_USER_AGENT=FreeloMCP/1.0
```

## Verifying the Setup

After configuring your MCP client:

1. **Restart** the client application (Claude Desktop, Claude Code, Cline)
2. **Look for the MCP server indicator** in the client interface
3. **Test** by asking: *"List my Freelo projects"*

If the server fails to start, check:
- Your `FREELO_EMAIL` and `FREELO_API_KEY` are correct
- Node.js 18+ is installed (`node --version`) or Docker is running
- The JSON configuration is valid (no trailing commas, correct quotes)

## Available Tools

### Projects (15 tools)
| Tool | Description |
|------|-------------|
| `get_projects` | List projects with pagination |
| `get_all_projects` | Get all projects (auto-paginated) |
| `get_project` | Get project details by ID |
| `create_project` | Create a new project |
| `delete_project` | Delete a project |
| `archive_project` | Archive a project |
| `activate_project` | Activate an archived project |
| `get_invited_projects` | Get projects you're invited to |
| `get_archived_projects` | Get archived projects |
| `get_template_projects` | Get template projects |
| `get_user_projects` | Get projects by user ID |
| `create_project_from_template` | Create project from template |
| `get_project_workers` | Get project team members |
| `remove_project_workers_by_ids` | Remove workers by IDs |
| `remove_project_workers_by_emails` | Remove workers by emails |

### Tasks (24 tools)
| Tool | Description |
|------|-------------|
| `get_all_tasks` | Get all tasks (auto-paginated) |
| `get_task` | Get task details by ID |
| `get_tasks_by_project` | Get tasks in a project |
| `get_tasks_by_tasklist` | Get tasks in a tasklist |
| `get_tasks_by_worker` | Get tasks assigned to worker |
| `get_overdue_tasks` | Get overdue tasks |
| `get_finished_tasks` | Get completed tasks |
| `create_task` | Create a new task |
| `create_task_from_template` | Create task from template |
| `update_task` | Update task properties |
| `delete_task` | Delete a task |
| `finish_task` | Mark task as complete |
| `activate_task` | Reactivate a finished task |
| `move_task` | Move task to another tasklist |
| `get_task_description` | Get task description |
| `set_task_description` | Set task description |
| `set_task_total_time_estimate` | Set total time estimate |
| `delete_task_total_time_estimate` | Remove total time estimate |
| `set_task_user_time_estimate` | Set user time estimate |
| `delete_task_user_time_estimate` | Remove user time estimate |
| `create_task_reminder` | Create task reminder |
| `delete_task_reminder` | Delete task reminder |
| `get_task_public_link` | Get task public link |
| `delete_task_public_link` | Delete task public link |

### Tasklists (6 tools)
| Tool | Description |
|------|-------------|
| `get_all_tasklists` | Get all tasklists |
| `get_tasklist` | Get tasklist by ID |
| `get_project_tasklists` | Get tasklists in a project |
| `create_tasklist` | Create a new tasklist |
| `create_tasklist_from_template` | Create tasklist from template |
| `get_assignable_workers` | Get workers assignable to tasklist |

### Subtasks (2 tools)
| Tool | Description |
|------|-------------|
| `get_subtasks` | Get subtasks of a task |
| `create_subtask` | Create a new subtask |

### Comments (3 tools)
| Tool | Description |
|------|-------------|
| `get_all_comments` | Get comments on a task |
| `add_comment` | Add comment to task |
| `update_comment` | Update existing comment |

### Time Tracking (3 tools)
| Tool | Description |
|------|-------------|
| `start_time_tracking` | Start tracking time on task |
| `stop_time_tracking` | Stop tracking time |
| `edit_time_tracking` | Edit time tracking entry |

### Work Reports (4 tools)
| Tool | Description |
|------|-------------|
| `get_work_reports` | Get work reports |
| `create_work_report` | Create work report |
| `update_work_report` | Update work report |
| `delete_work_report` | Delete work report |

### Users (6 tools)
| Tool | Description |
|------|-------------|
| `get_users` | Get all users |
| `get_project_manager_of` | Get projects user manages |
| `invite_users_to_projects` | Invite users to projects |
| `get_user_out_of_office` | Get out-of-office status |
| `enable_out_of_office` | Enable out-of-office |
| `disable_out_of_office` | Disable out-of-office |

### Files (3 tools)
| Tool | Description |
|------|-------------|
| `get_files` | Get files attached to task |
| `upload_file` | Upload file to task |
| `download_file` | Download file |

### Custom Fields (13 tools)
| Tool | Description |
|------|-------------|
| `get_custom_field_types` | Get available field types |
| `get_project_custom_fields` | Get project custom fields |
| `create_custom_field` | Create custom field |
| `rename_custom_field` | Rename custom field |
| `delete_custom_field` | Delete custom field |
| `restore_custom_field` | Restore deleted field |
| `set_custom_field_value` | Set field value on task |
| `set_custom_field_enum_value` | Set enum field value |
| `delete_custom_field_value` | Remove field value |
| `get_enum_options` | Get enum field options |
| `create_enum_option` | Create enum option |
| `update_enum_option` | Update enum option |

### Search (1 tool)
| Tool | Description |
|------|-------------|
| `search` | Search across Freelo |

### Notifications (3 tools)
| Tool | Description |
|------|-------------|
| `get_notifications` | Get notifications |
| `mark_notification_read` | Mark notification as read |
| `mark_all_notifications_read` | Mark all as read |

### Events (1 tool)
| Tool | Description |
|------|-------------|
| `get_events` | Get calendar events |

### Notes (4 tools)
| Tool | Description |
|------|-------------|
| `get_notes` | Get notes |
| `create_note` | Create a note |
| `update_note` | Update a note |
| `delete_note` | Delete a note |

### Project Labels (5 tools)
| Tool | Description |
|------|-------------|
| `get_project_labels` | Get project labels |
| `create_project_label` | Create label |
| `update_project_label` | Update label |
| `delete_project_label` | Delete label |
| `assign_project_label` | Assign label to project |

### Task Labels (3 tools)
| Tool | Description |
|------|-------------|
| `get_task_labels` | Get task labels |
| `assign_task_label` | Assign label to task |
| `remove_task_label` | Remove label from task |

### Invoicing (4 tools)
| Tool | Description |
|------|-------------|
| `get_invoices` | Get invoices |
| `create_invoice` | Create invoice |
| `update_invoice` | Update invoice |
| `delete_invoice` | Delete invoice |

### Pinned Items (3 tools)
| Tool | Description |
|------|-------------|
| `get_pinned_items` | Get pinned items |
| `pin_item` | Pin an item |
| `unpin_item` | Unpin an item |

### States (1 tool)
| Tool | Description |
|------|-------------|
| `get_states` | Get task states |

## API Constraints

- **Rate Limit**: 25 requests per minute
- **Rate Limit Response**: HTTP 429 - wait 60 seconds
- **Currency Format**: Cents as string (e.g., `"100025"` = 1000.25 CZK)
- **Pagination**: 0-indexed `page` parameter

## Development

```bash
# Install dependencies
npm install

# Build TypeScript
npm run build

# Watch mode
npm run dev

# Run tests
npm test

# Run tests with coverage
npm run test:coverage

# Type checking
npm run typecheck

# Linting
npm run lint

# Format code
npm run format
```

## API Reference

For complete API documentation, see the [Freelo API Documentation](https://freelo.io/developer/api-documentation).

## License

MIT - See [LICENSE](LICENSE) for details.

## Contributing

Contributions are welcome! Please see [CONTRIBUTING.md](CONTRIBUTING.md) for guidelines.
