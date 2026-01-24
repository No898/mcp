# Phase 4: Tool Implementation

## Objective

Implement all MCP tools covering the complete Freelo API. Tools are organized by resource category and prioritized by usage frequency.

## Implementation Order

### 4.1 Projects Tools (High Priority)

Location: `src/tools/projects/`

| Tool Name | Method | Endpoint | Annotation |
|-----------|--------|----------|------------|
| `get_projects` | GET | /projects | readOnly |
| `get_all_projects` | GET | /all-projects | readOnly |
| `get_project` | GET | /project/{id} | readOnly |
| `create_project` | POST | /projects | - |
| `delete_project` | DELETE | /project/{id} | destructive |
| `archive_project` | POST | /project/{id}/archive | destructive |
| `activate_project` | POST | /project/{id}/activate | idempotent |
| `get_invited_projects` | GET | /invited-projects | readOnly |
| `get_archived_projects` | GET | /archived-projects | readOnly |
| `get_template_projects` | GET | /template-projects | readOnly |
| `get_user_projects` | GET | /user/{id}/all-projects | readOnly |
| `create_project_from_template` | POST | /template-project/{id}/replicate | - |
| `get_project_workers` | GET | /project/{id}/workers | readOnly |
| `remove_project_workers_by_ids` | POST | /project/{id}/remove-workers/by-ids | destructive |
| `remove_project_workers_by_emails` | POST | /project/{id}/remove-workers/by-emails | destructive |

### 4.2 Tasks Tools (High Priority)

Location: `src/tools/tasks/`

| Tool Name | Method | Endpoint | Annotation |
|-----------|--------|----------|------------|
| `get_all_tasks` | GET | /all-tasks | readOnly |
| `get_task` | GET | /task/{id} | readOnly |
| `get_tasks_by_project` | GET | /project/{id}/tasks | readOnly |
| `get_tasks_by_tasklist` | GET | /project/{pid}/tasklist/{tid}/tasks | readOnly |
| `get_tasks_by_worker` | GET | /user/{id}/tasks | readOnly |
| `get_overdue_tasks` | GET | /overdue-tasks | readOnly |
| `get_finished_tasks` | GET | /tasklist/{id}/finished-tasks | readOnly |
| `create_task` | POST | /project/{pid}/tasklist/{tid}/tasks | - |
| `create_task_from_template` | POST | /template-task/{id}/replicate | - |
| `update_task` | PUT | /task/{id} | idempotent |
| `delete_task` | DELETE | /task/{id} | destructive |
| `finish_task` | POST | /task/{id}/finish | idempotent |
| `activate_task` | POST | /task/{id}/activate | idempotent |
| `move_task` | POST | /task/{id}/move/{tasklist_id} | idempotent |
| `get_task_description` | GET | /task/{id}/description | readOnly |
| `set_task_description` | POST | /task/{id}/description | idempotent |
| `set_task_total_time_estimate` | POST | /task/{id}/total-time-estimate | idempotent |
| `delete_task_total_time_estimate` | DELETE | /task/{id}/total-time-estimate | destructive |
| `set_task_user_time_estimate` | POST | /task/{id}/user/{uid}/time-estimate | idempotent |
| `delete_task_user_time_estimate` | DELETE | /task/{id}/user/{uid}/time-estimate | destructive |
| `create_task_reminder` | POST | /task/{id}/reminder | - |
| `delete_task_reminder` | DELETE | /task/{id}/reminder | destructive |
| `get_task_public_link` | POST | /task/{id}/public-link | readOnly |
| `delete_task_public_link` | DELETE | /task/{id}/public-link | destructive |

### 4.3 Tasklists Tools (High Priority)

Location: `src/tools/tasklists/`

| Tool Name | Method | Endpoint | Annotation |
|-----------|--------|----------|------------|
| `get_all_tasklists` | GET | /all-tasklists | readOnly |
| `get_tasklist` | GET | /tasklist/{id} | readOnly |
| `get_project_tasklists` | GET | /project/{id}/tasklists | readOnly |
| `create_tasklist` | POST | /project/{id}/tasklists | - |
| `create_tasklist_from_template` | POST | /template-tasklist/{id}/replicate | - |
| `get_assignable_workers` | GET | /project/{pid}/tasklist/{tid}/assignable-workers | readOnly |

### 4.4 Subtasks Tools (Medium Priority)

Location: `src/tools/subtasks/`

| Tool Name | Method | Endpoint | Annotation |
|-----------|--------|----------|------------|
| `get_subtasks` | GET | /task/{id}/subtasks | readOnly |
| `create_subtask` | POST | /task/{id}/subtasks | - |

### 4.5 Comments Tools (Medium Priority)

Location: `src/tools/comments/`

| Tool Name | Method | Endpoint | Annotation |
|-----------|--------|----------|------------|
| `get_all_comments` | GET | /all-comments | readOnly |
| `add_comment` | POST | /task/{id}/comments | - |
| `update_comment` | PUT | /comment/{id} | idempotent |

### 4.6 Time Tracking Tools (Medium Priority)

Location: `src/tools/time-tracking/`

| Tool Name | Method | Endpoint | Annotation |
|-----------|--------|----------|------------|
| `start_time_tracking` | POST | /task/{id}/time-tracking/start | - |
| `stop_time_tracking` | POST | /time-tracking/stop | idempotent |
| `edit_time_tracking` | POST | /task/{id}/time-tracking/edit | idempotent |

### 4.7 Work Reports Tools (Medium Priority)

Location: `src/tools/work-reports/`

| Tool Name | Method | Endpoint | Annotation |
|-----------|--------|----------|------------|
| `get_work_reports` | GET | /work-reports | readOnly |
| `create_work_report` | POST | /task/{id}/work-reports | - |
| `update_work_report` | PUT | /work-report/{id} | idempotent |
| `delete_work_report` | DELETE | /work-report/{id} | destructive |

### 4.8 Users Tools (Medium Priority)

Location: `src/tools/users/`

| Tool Name | Method | Endpoint | Annotation |
|-----------|--------|----------|------------|
| `get_users` | GET | /users | readOnly |
| `get_project_manager_of` | GET | /users/project-manager-of | readOnly |
| `invite_users_to_projects` | POST | /invite-users-to-projects | - |
| `get_user_out_of_office` | GET | /user/{id}/out-of-office | readOnly |
| `enable_out_of_office` | POST | /user/{id}/out-of-office | idempotent |
| `disable_out_of_office` | DELETE | /user/{id}/out-of-office | idempotent |

### 4.9 Files Tools (Medium Priority)

Location: `src/tools/files/`

| Tool Name | Method | Endpoint | Annotation |
|-----------|--------|----------|------------|
| `get_files` | GET | /files | readOnly |
| `upload_file` | POST | /files | - |
| `download_file` | GET | /file/{uuid}/download | readOnly |

### 4.10 Custom Fields Tools (Medium Priority)

Location: `src/tools/custom-fields/`

| Tool Name | Method | Endpoint | Annotation |
|-----------|--------|----------|------------|
| `get_custom_field_types` | GET | /custom-field/types | readOnly |
| `get_project_custom_fields` | GET | /project/{id}/custom-fields | readOnly |
| `create_custom_field` | POST | /project/{id}/custom-field | - |
| `rename_custom_field` | PUT | /custom-field/{uuid}/rename | idempotent |
| `delete_custom_field` | DELETE | /custom-field/{uuid} | destructive |
| `restore_custom_field` | POST | /custom-field/{uuid}/restore | idempotent |
| `set_custom_field_value` | POST | /custom-field/value | idempotent |
| `set_custom_field_enum_value` | POST | /custom-field/enum-value | idempotent |
| `delete_custom_field_value` | DELETE | /custom-field/value/{uuid} | destructive |
| `get_enum_options` | GET | /custom-field/{uuid}/enum-options | readOnly |
| `create_enum_option` | POST | /custom-field/{uuid}/enum-option | - |
| `update_enum_option` | PUT | /custom-field/{uuid}/enum-option | idempotent |
| `delete_enum_option` | DELETE | /custom-field/{uuid}/enum-option | destructive |

### 4.11 Search Tools (Medium Priority)

Location: `src/tools/search/`

| Tool Name | Method | Endpoint | Annotation |
|-----------|--------|----------|------------|
| `search` | GET | /search | readOnly |

### 4.12 Notifications Tools (Low Priority)

Location: `src/tools/notifications/`

| Tool Name | Method | Endpoint | Annotation |
|-----------|--------|----------|------------|
| `get_notifications` | GET | /notifications | readOnly |
| `mark_notification_read` | POST | /notification/{id}/mark-read | idempotent |
| `mark_notification_unread` | POST | /notification/{id}/mark-unread | idempotent |

### 4.13 Events Tools (Low Priority)

Location: `src/tools/events/`

| Tool Name | Method | Endpoint | Annotation |
|-----------|--------|----------|------------|
| `get_events` | GET | /events | readOnly |

### 4.14 Notes Tools (Low Priority)

Location: `src/tools/notes/`

| Tool Name | Method | Endpoint | Annotation |
|-----------|--------|----------|------------|
| `create_note` | POST | /project/{id}/notes | - |
| `get_note` | GET | /note/{id} | readOnly |
| `update_note` | PUT | /note/{id} | idempotent |
| `delete_note` | DELETE | /note/{id} | destructive |

### 4.15 Project Labels Tools (Low Priority)

Location: `src/tools/project-labels/`

| Tool Name | Method | Endpoint | Annotation |
|-----------|--------|----------|------------|
| `get_available_project_labels` | GET | /project-labels | readOnly |
| `update_project_label` | PUT | /project-label/{id} | idempotent |
| `delete_project_label` | DELETE | /project-label/{id} | destructive |
| `add_label_to_project` | POST | /project/{id}/label | - |
| `remove_label_from_project` | DELETE | /project/{id}/label | destructive |

### 4.16 Task Labels Tools (Low Priority)

Location: `src/tools/task-labels/`

| Tool Name | Method | Endpoint | Annotation |
|-----------|--------|----------|------------|
| `create_task_labels` | POST | /labels | - |
| `add_labels_to_task` | POST | /task/{id}/labels | - |
| `remove_labels_from_task` | DELETE | /task/{id}/labels | destructive |

### 4.17 Invoicing Tools (Low Priority)

Location: `src/tools/invoicing/`

| Tool Name | Method | Endpoint | Annotation |
|-----------|--------|----------|------------|
| `get_issued_invoices` | GET | /issued-invoices | readOnly |
| `get_issued_invoice` | GET | /issued-invoice/{id} | readOnly |
| `download_invoice_reports` | GET | /issued-invoice/{id}/download-reports | readOnly |
| `mark_as_invoiced` | POST | /issued-invoice/{id}/invoiced | idempotent |

### 4.18 Pinned Items Tools (Low Priority)

Location: `src/tools/pinned-items/`

| Tool Name | Method | Endpoint | Annotation |
|-----------|--------|----------|------------|
| `get_pinned_items` | GET | /project/{id}/pinned-items | readOnly |
| `create_pinned_item` | POST | /project/{id}/pinned-item | - |
| `delete_pinned_item` | DELETE | /pinned-item/{id} | destructive |

### 4.19 States Tool (Low Priority)

Location: `src/tools/states/`

| Tool Name | Method | Endpoint | Annotation |
|-----------|--------|----------|------------|
| `get_states` | GET | /states | readOnly |

## Tool Implementation Template

Each tool follows this pattern:

```typescript
// src/tools/projects/get-project.ts
import { z } from 'zod';
import { ToolDefinition } from '../types';
import { FreeloClient } from '../../client/http-client';

const inputSchema = z.object({
  project_id: z.number().int().positive().describe('The project ID'),
});

export const getProjectTool: ToolDefinition = {
  name: 'get_project',
  description: 'Get details of a specific project by ID',
  inputSchema,
  annotations: {
    readOnlyHint: true,
  },
  handler: async (args, client: FreeloClient) => {
    const { project_id } = inputSchema.parse(args);
    return client.get(`/project/${project_id}`);
  },
};
```

## Deliverables

- [ ] All 95+ tools implemented
- [ ] Input schemas with Zod validation
- [ ] Proper behavioral annotations
- [ ] Consistent error handling
- [ ] Tool exports and registration

## Dependencies

- Phase 3 completed (MCP integration)

## Estimated Complexity

High - Largest phase, many tools to implement
