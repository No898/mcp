# Freelo MCP Tools Reference

Complete reference for all 104 tools available in the Freelo MCP Server.

## Table of Contents

- [Projects](#projects-15-tools)
- [Tasks](#tasks-24-tools)
- [Tasklists](#tasklists-6-tools)
- [Subtasks](#subtasks-2-tools)
- [Comments](#comments-3-tools)
- [Time Tracking](#time-tracking-3-tools)
- [Work Reports](#work-reports-4-tools)
- [Users](#users-6-tools)
- [Files](#files-3-tools)
- [Custom Fields](#custom-fields-13-tools)
- [Search](#search-1-tool)
- [Notifications](#notifications-3-tools)
- [Events](#events-1-tool)
- [Notes](#notes-4-tools)
- [Project Labels](#project-labels-5-tools)
- [Task Labels](#task-labels-3-tools)
- [Invoicing](#invoicing-4-tools)
- [Pinned Items](#pinned-items-3-tools)
- [States](#states-1-tool)

---

## Projects (15 tools)

### `get_projects`

Get all own active projects including their active tasklists.

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `order_by` | `"name"` \| `"date_add"` \| `"date_edited_at"` | No | Column to order by |
| `order` | `"asc"` \| `"desc"` | No | Order direction |

**Annotations:** `readOnlyHint: true`

---

### `get_all_projects`

Get all projects (both owned and invited) with filtering support.

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `order_by` | `"name"` \| `"date_add"` \| `"date_edited_at"` | No | Column to order by |
| `order` | `"asc"` \| `"desc"` | No | Order direction |
| `tags` | `string[]` | No | Filter by project tags. Use "without" for untagged |
| `states_ids` | `number[]` | No | Filter by state IDs (1=active, 2=archived, 3=template) |
| `users_ids` | `number[]` | No | Filter by project owner IDs |
| `page` | `number` | No | Page number (0-indexed) |

**Annotations:** `readOnlyHint: true`

---

### `get_project`

Get details of a specific project by ID.

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `project_id` | `number` | Yes | The project ID |

**Annotations:** `readOnlyHint: true`

---

### `create_project`

Create a new project.

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `name` | `string` | Yes | Project name |
| `currency_iso` | `"CZK"` \| `"EUR"` \| `"USD"` | Yes | Project currency |
| `project_owner_id` | `number` | No | ID of user to assign as owner |

**Annotations:** `idempotentHint: false`

---

### `delete_project`

Permanently delete a project. Cannot be undone.

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `project_id` | `number` | Yes | The project ID to delete |

**Annotations:** `destructiveHint: true`

---

### `archive_project`

Archive a project. Can be restored later.

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `project_id` | `number` | Yes | The project ID to archive |

**Annotations:** `destructiveHint: true`

---

### `activate_project`

Activate an archived project.

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `project_id` | `number` | Yes | The project ID to activate |

**Annotations:** `idempotentHint: true`

---

### `get_invited_projects`

Get projects where the current user is invited (not owner).

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `order_by` | `"name"` \| `"date_add"` \| `"date_edited_at"` | No | Column to order by |
| `order` | `"asc"` \| `"desc"` | No | Order direction |

**Annotations:** `readOnlyHint: true`

---

### `get_archived_projects`

Get all archived projects.

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `order_by` | `"name"` \| `"date_add"` \| `"date_edited_at"` | No | Column to order by |
| `order` | `"asc"` \| `"desc"` | No | Order direction |

**Annotations:** `readOnlyHint: true`

---

### `get_template_projects`

Get all template projects.

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `order_by` | `"name"` \| `"date_add"` \| `"date_edited_at"` | No | Column to order by |
| `order` | `"asc"` \| `"desc"` | No | Order direction |

**Annotations:** `readOnlyHint: true`

---

### `get_user_projects`

Get all projects for a specific user.

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `user_id` | `number` | Yes | The user ID |
| `order_by` | `"name"` \| `"date_add"` \| `"date_edited_at"` | No | Column to order by |
| `order` | `"asc"` \| `"desc"` | No | Order direction |

**Annotations:** `readOnlyHint: true`

---

### `create_project_from_template`

Create a new project based on a template.

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `template_project_id` | `number` | Yes | The template project ID |
| `name` | `string` | Yes | Name for the new project |

**Annotations:** `idempotentHint: false`

---

### `get_project_workers`

Get all workers assigned to a project.

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `project_id` | `number` | Yes | The project ID |

**Annotations:** `readOnlyHint: true`

---

### `remove_project_workers_by_ids`

Remove workers from a project by user IDs.

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `project_id` | `number` | Yes | The project ID |
| `user_ids` | `number[]` | Yes | Array of user IDs to remove |

**Annotations:** `destructiveHint: true`

---

### `remove_project_workers_by_emails`

Remove workers from a project by email addresses.

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `project_id` | `number` | Yes | The project ID |
| `emails` | `string[]` | Yes | Array of email addresses |

**Annotations:** `destructiveHint: true`

---

## Tasks (24 tools)

### `get_all_tasks`

Get all tasks across all projects.

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `order_by` | `"name"` \| `"date_add"` \| `"date_edited_at"` \| `"due_date"` | No | Column to order by |
| `order` | `"asc"` \| `"desc"` | No | Order direction |
| `page` | `number` | No | Page number (0-indexed) |

**Annotations:** `readOnlyHint: true`

---

### `get_task`

Get details of a specific task.

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `task_id` | `number` | Yes | The task ID |

**Annotations:** `readOnlyHint: true`

---

### `get_tasks_by_project`

Get all tasks for a specific project.

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `project_id` | `number` | Yes | The project ID |
| `order_by` | `"name"` \| `"date_add"` \| `"date_edited_at"` \| `"due_date"` | No | Column to order by |
| `order` | `"asc"` \| `"desc"` | No | Order direction |
| `page` | `number` | No | Page number (0-indexed) |

**Annotations:** `readOnlyHint: true`

---

### `get_tasks_by_tasklist`

Get all tasks in a specific tasklist.

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `project_id` | `number` | Yes | The project ID |
| `tasklist_id` | `number` | Yes | The tasklist ID |
| `order_by` | `"name"` \| `"date_add"` \| `"date_edited_at"` \| `"due_date"` | No | Column to order by |
| `order` | `"asc"` \| `"desc"` | No | Order direction |
| `page` | `number` | No | Page number (0-indexed) |

**Annotations:** `readOnlyHint: true`

---

### `get_tasks_by_worker`

Get all tasks assigned to a specific worker.

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `user_id` | `number` | Yes | The user/worker ID |
| `order_by` | `"name"` \| `"date_add"` \| `"date_edited_at"` \| `"due_date"` | No | Column to order by |
| `order` | `"asc"` \| `"desc"` | No | Order direction |
| `page` | `number` | No | Page number (0-indexed) |

**Annotations:** `readOnlyHint: true`

---

### `get_overdue_tasks`

Get all tasks past their due date.

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `page` | `number` | No | Page number (0-indexed) |

**Annotations:** `readOnlyHint: true`

---

### `get_finished_tasks`

Get all completed tasks in a tasklist.

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `tasklist_id` | `number` | Yes | The tasklist ID |
| `page` | `number` | No | Page number (0-indexed) |

**Annotations:** `readOnlyHint: true`

---

### `create_task`

Create a new task in a tasklist.

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `project_id` | `number` | Yes | The project ID |
| `tasklist_id` | `number` | Yes | The tasklist ID |
| `name` | `string` | Yes | Task name |
| `worker_id` | `number` | No | ID of user to assign |
| `due_date` | `string` | No | Due date (YYYY-MM-DD) |
| `due_date_end` | `string` | No | End of due date range (YYYY-MM-DD) |
| `priority` | `"h"` \| `"m"` \| `"l"` | No | Priority: high/medium/low |

**Annotations:** `idempotentHint: false`

---

### `create_task_from_template`

Create a task from a template task.

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `template_task_id` | `number` | Yes | The template task ID |
| `tasklist_id` | `number` | Yes | Target tasklist ID |

**Annotations:** `idempotentHint: false`

---

### `update_task`

Update an existing task.

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `task_id` | `number` | Yes | The task ID |
| `name` | `string` | No | New task name |
| `worker_id` | `number \| null` | No | ID of user to assign (null to unassign) |
| `due_date` | `string \| null` | No | Due date (YYYY-MM-DD, null to clear) |
| `due_date_end` | `string \| null` | No | End of due date range |
| `priority` | `"h"` \| `"m"` \| `"l"` | No | Priority |

**Annotations:** `idempotentHint: true`

---

### `delete_task`

Permanently delete a task.

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `task_id` | `number` | Yes | The task ID to delete |

**Annotations:** `destructiveHint: true`

---

### `finish_task`

Mark a task as completed.

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `task_id` | `number` | Yes | The task ID |

**Annotations:** `idempotentHint: true`

---

### `activate_task`

Reactivate a finished task.

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `task_id` | `number` | Yes | The task ID |

**Annotations:** `idempotentHint: true`

---

### `move_task`

Move a task to another tasklist.

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `task_id` | `number` | Yes | The task ID |
| `tasklist_id` | `number` | Yes | Target tasklist ID |

**Annotations:** `idempotentHint: true`

---

### `get_task_description`

Get the task description.

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `task_id` | `number` | Yes | The task ID |

**Annotations:** `readOnlyHint: true`

---

### `set_task_description`

Set or update the task description.

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `task_id` | `number` | Yes | The task ID |
| `content` | `string` | Yes | Description content (HTML allowed) |

**Annotations:** `idempotentHint: true`

---

### `set_task_total_time_estimate`

Set the total time estimate for a task.

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `task_id` | `number` | Yes | The task ID |
| `minutes` | `number` | Yes | Time estimate in minutes |

**Annotations:** `idempotentHint: true`

---

### `delete_task_total_time_estimate`

Remove the total time estimate.

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `task_id` | `number` | Yes | The task ID |

**Annotations:** `destructiveHint: true`

---

### `set_task_user_time_estimate`

Set a time estimate for a specific user.

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `task_id` | `number` | Yes | The task ID |
| `user_id` | `number` | Yes | The user ID |
| `minutes` | `number` | Yes | Time estimate in minutes |

**Annotations:** `idempotentHint: true`

---

### `delete_task_user_time_estimate`

Remove a user's time estimate.

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `task_id` | `number` | Yes | The task ID |
| `user_id` | `number` | Yes | The user ID |

**Annotations:** `destructiveHint: true`

---

### `create_task_reminder`

Create a reminder for a task.

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `task_id` | `number` | Yes | The task ID |
| `remind_at` | `string` | Yes | Reminder datetime (YYYY-MM-DDTHH:mm:ss) |

**Annotations:** `idempotentHint: false`

---

### `delete_task_reminder`

Remove a task reminder.

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `task_id` | `number` | Yes | The task ID |

**Annotations:** `destructiveHint: true`

---

### `get_task_public_link`

Get or create a public link for a task.

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `task_id` | `number` | Yes | The task ID |

**Annotations:** `readOnlyHint: true`

---

### `delete_task_public_link`

Remove the public link from a task.

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `task_id` | `number` | Yes | The task ID |

**Annotations:** `destructiveHint: true`

---

## Tasklists (6 tools)

### `get_all_tasklists`

Get all tasklists across all projects.

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `page` | `number` | No | Page number (0-indexed) |

**Annotations:** `readOnlyHint: true`

---

### `get_tasklist`

Get details of a specific tasklist.

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `tasklist_id` | `number` | Yes | The tasklist ID |

**Annotations:** `readOnlyHint: true`

---

### `get_project_tasklists`

Get all tasklists in a project.

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `project_id` | `number` | Yes | The project ID |

**Annotations:** `readOnlyHint: true`

---

### `create_tasklist`

Create a new tasklist in a project.

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `project_id` | `number` | Yes | The project ID |
| `name` | `string` | Yes | Tasklist name |

**Annotations:** `idempotentHint: false`

---

### `create_tasklist_from_template`

Create a tasklist from a template.

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `template_tasklist_id` | `number` | Yes | Template tasklist ID |
| `project_id` | `number` | Yes | Target project ID |

**Annotations:** `idempotentHint: false`

---

### `get_assignable_workers`

Get workers that can be assigned to a tasklist.

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `project_id` | `number` | Yes | The project ID |
| `tasklist_id` | `number` | Yes | The tasklist ID |

**Annotations:** `readOnlyHint: true`

---

## Subtasks (2 tools)

### `get_subtasks`

Get all subtasks of a task.

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `task_id` | `number` | Yes | The task ID |

**Annotations:** `readOnlyHint: true`

---

### `create_subtask`

Create a new subtask.

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `task_id` | `number` | Yes | The parent task ID |
| `name` | `string` | Yes | Subtask name |
| `finished` | `boolean` | No | Whether finished (default: false) |

**Annotations:** `idempotentHint: false`

---

## Comments (3 tools)

### `get_all_comments`

Get all comments across all projects.

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `page` | `number` | No | Page number (0-indexed) |

**Annotations:** `readOnlyHint: true`

---

### `add_comment`

Add a comment to a task.

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `task_id` | `number` | Yes | The task ID |
| `content` | `string` | Yes | Comment content |

**Annotations:** `idempotentHint: false`

---

### `update_comment`

Update an existing comment.

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `comment_id` | `number` | Yes | The comment ID |
| `content` | `string` | Yes | Updated content |

**Annotations:** `idempotentHint: true`

---

## Time Tracking (3 tools)

### `start_time_tracking`

Start tracking time on a task.

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `task_id` | `number` | Yes | The task ID |
| `note` | `string` | No | Optional note |

**Annotations:** `idempotentHint: false`

---

### `stop_time_tracking`

Stop the currently active time tracker.

*No parameters*

**Annotations:** `idempotentHint: true`

---

### `edit_time_tracking`

Edit or create a time tracking entry.

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `task_id` | `number` | Yes | The task ID |
| `date_from` | `string` | Yes | Start time (ISO format) |
| `date_to` | `string` | Yes | End time (ISO format) |
| `note` | `string` | No | Optional note |

**Annotations:** `idempotentHint: true`

---

## Work Reports (4 tools)

### `get_work_reports`

Get work reports with optional filters.

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `date_from` | `string` | No | Filter by start date (YYYY-MM-DD) |
| `date_to` | `string` | No | Filter by end date (YYYY-MM-DD) |
| `project_id` | `number` | No | Filter by project |
| `user_id` | `number` | No | Filter by user |
| `page` | `number` | No | Page number (0-indexed) |

**Annotations:** `readOnlyHint: true`

---

### `create_work_report`

Create a new work report.

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `task_id` | `number` | Yes | The task ID |
| `date_from` | `string` | Yes | Start time (ISO format) |
| `date_to` | `string` | Yes | End time (ISO format) |
| `note` | `string` | No | Optional note |
| `cost_money` | `string` | No | Cost in cents (e.g., "100025" = 1000.25) |

**Annotations:** `idempotentHint: false`

---

### `update_work_report`

Update an existing work report.

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `work_report_id` | `number` | Yes | The work report ID |
| `date_from` | `string` | No | Start time (ISO format) |
| `date_to` | `string` | No | End time (ISO format) |
| `note` | `string` | No | Optional note |
| `cost_money` | `string` | No | Cost in cents |

**Annotations:** `idempotentHint: true`

---

### `delete_work_report`

Delete a work report.

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `work_report_id` | `number` | Yes | The work report ID |

**Annotations:** `destructiveHint: true`

---

## Users (6 tools)

### `get_users`

Get all users the current user has access to.

*No parameters*

**Annotations:** `readOnlyHint: true`

---

### `get_project_manager_of`

Get projects where the current user is manager.

*No parameters*

**Annotations:** `readOnlyHint: true`

---

### `invite_users_to_projects`

Invite users by email to projects.

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `project_ids` | `number[]` | Yes | Array of project IDs |
| `emails` | `string[]` | Yes | Array of email addresses |

**Annotations:** `idempotentHint: false`

---

### `get_user_out_of_office`

Get out-of-office status for a user.

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `user_id` | `number` | Yes | The user ID |

**Annotations:** `readOnlyHint: true`

---

### `enable_out_of_office`

Enable out-of-office status.

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `user_id` | `number` | Yes | The user ID |
| `date_to` | `string` | Yes | End date (YYYY-MM-DD) |
| `message` | `string` | No | Out-of-office message |

**Annotations:** `idempotentHint: true`

---

### `disable_out_of_office`

Disable out-of-office status.

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `user_id` | `number` | Yes | The user ID |

**Annotations:** `idempotentHint: true`

---

## Files (3 tools)

### `get_files`

Get files with optional filters.

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `project_id` | `number` | No | Filter by project |
| `task_id` | `number` | No | Filter by task |
| `page` | `number` | No | Page number (0-indexed) |

**Annotations:** `readOnlyHint: true`

---

### `upload_file`

Upload a file.

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `file_content_base64` | `string` | Yes | File content (base64) |
| `filename` | `string` | Yes | File name |
| `task_id` | `number` | No | Task to attach to |
| `comment_id` | `number` | No | Comment to attach to |

**Annotations:** `idempotentHint: false`

---

### `download_file`

Download a file by UUID.

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `file_uuid` | `string` | Yes | The file UUID |

**Annotations:** `readOnlyHint: true`

---

## Custom Fields (13 tools)

### `get_custom_field_types`

Get available custom field types.

*No parameters*

**Annotations:** `readOnlyHint: true`

---

### `get_project_custom_fields`

Get custom fields for a project.

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `project_id` | `number` | Yes | The project ID |

**Annotations:** `readOnlyHint: true`

---

### `create_custom_field`

Create a new custom field.

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `project_id` | `number` | Yes | The project ID |
| `name` | `string` | Yes | Field name |
| `type` | `string` | Yes | Field type (text, number, date, enum) |

**Annotations:** `idempotentHint: false`

---

### `rename_custom_field`

Rename a custom field.

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `custom_field_uuid` | `string` | Yes | The custom field UUID |
| `name` | `string` | Yes | New name |

**Annotations:** `idempotentHint: true`

---

### `delete_custom_field`

Delete a custom field.

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `custom_field_uuid` | `string` | Yes | The custom field UUID |

**Annotations:** `destructiveHint: true`

---

### `restore_custom_field`

Restore a deleted custom field.

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `custom_field_uuid` | `string` | Yes | The custom field UUID |

**Annotations:** `idempotentHint: true`

---

### `set_custom_field_value`

Set a custom field value on a task.

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `custom_field_uuid` | `string` | Yes | The custom field UUID |
| `task_id` | `number` | Yes | The task ID |
| `value` | `string` | Yes | The value to set |

**Annotations:** `idempotentHint: true`

---

### `set_custom_field_enum_value`

Set an enum custom field value.

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `custom_field_uuid` | `string` | Yes | The custom field UUID |
| `task_id` | `number` | Yes | The task ID |
| `enum_option_uuid` | `string` | Yes | The enum option UUID |

**Annotations:** `idempotentHint: true`

---

### `delete_custom_field_value`

Remove a custom field value from a task.

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `value_uuid` | `string` | Yes | The custom field value UUID |

**Annotations:** `destructiveHint: true`

---

### `get_enum_options`

Get enum options for a custom field.

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `custom_field_uuid` | `string` | Yes | The custom field UUID |

**Annotations:** `readOnlyHint: true`

---

### `create_enum_option`

Create an enum option.

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `custom_field_uuid` | `string` | Yes | The custom field UUID |
| `name` | `string` | Yes | Option name |
| `color` | `string` | No | Option color (hex code) |

**Annotations:** `idempotentHint: false`

---

### `update_enum_option`

Update an enum option.

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `custom_field_uuid` | `string` | Yes | The custom field UUID |
| `enum_option_uuid` | `string` | Yes | The enum option UUID |
| `name` | `string` | No | New name |
| `color` | `string` | No | New color (hex code) |

**Annotations:** `idempotentHint: true`

---

## Search (1 tool)

### `search`

Search across tasks, projects, users, and comments.

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `query` | `string` | Yes | Search query |
| `type` | `"task"` \| `"project"` \| `"user"` \| `"comment"` | No | Filter by result type |
| `project_id` | `number` | No | Filter by project |

**Annotations:** `readOnlyHint: true`

---

## Notifications (3 tools)

### `get_notifications`

Get notifications for the current user.

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `page` | `number` | No | Page number (0-indexed) |

**Annotations:** `readOnlyHint: true`

---

### `mark_notification_read`

Mark a notification as read.

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `notification_id` | `number` | Yes | The notification ID |

**Annotations:** `idempotentHint: true`

---

### `mark_notification_unread`

Mark a notification as unread.

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `notification_id` | `number` | Yes | The notification ID |

**Annotations:** `idempotentHint: true`

---

## Events (1 tool)

### `get_events`

Get activity events (audit log).

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `date_from` | `string` | No | Filter by start date (YYYY-MM-DD) |
| `date_to` | `string` | No | Filter by end date (YYYY-MM-DD) |
| `project_id` | `number` | No | Filter by project |
| `page` | `number` | No | Page number (0-indexed) |

**Annotations:** `readOnlyHint: true`

---

## Notes (4 tools)

### `get_notes`

Get notes with optional project filter.

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `project_id` | `number` | No | Filter by project |
| `page` | `number` | No | Page number (0-indexed) |

**Annotations:** `readOnlyHint: true`

---

### `create_note`

Create a new note.

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `project_id` | `number` | Yes | The project ID |
| `name` | `string` | Yes | Note name/title |
| `content` | `string` | No | Note content (HTML supported) |

**Annotations:** `idempotentHint: false`

---

### `update_note`

Update an existing note.

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `note_id` | `number` | Yes | The note ID |
| `name` | `string` | No | Updated name |
| `content` | `string` | No | Updated content |

**Annotations:** `idempotentHint: true`

---

### `delete_note`

Delete a note.

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `note_id` | `number` | Yes | The note ID |

**Annotations:** `destructiveHint: true`

---

## Project Labels (5 tools)

### `get_project_labels`

Get available project labels.

*No parameters*

**Annotations:** `readOnlyHint: true`

---

### `create_project_label`

Create a new project label.

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `name` | `string` | Yes | Label name |
| `color` | `string` | No | Label color (hex code) |

**Annotations:** `idempotentHint: false`

---

### `update_project_label`

Update a project label.

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `label_id` | `number` | Yes | The label ID |
| `name` | `string` | No | New name |
| `color` | `string` | No | New color |

**Annotations:** `idempotentHint: true`

---

### `delete_project_label`

Delete a project label.

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `label_id` | `number` | Yes | The label ID |

**Annotations:** `destructiveHint: true`

---

### `assign_project_label`

Assign a label to a project.

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `project_id` | `number` | Yes | The project ID |
| `label_id` | `number` | Yes | The label ID |

**Annotations:** `idempotentHint: false`

---

## Task Labels (3 tools)

### `get_task_labels`

Get available task labels.

*No parameters*

**Annotations:** `readOnlyHint: true`

---

### `assign_task_label`

Assign labels to a task.

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `task_id` | `number` | Yes | The task ID |
| `label_ids` | `number[]` | Yes | Array of label IDs |

**Annotations:** `idempotentHint: false`

---

### `remove_task_label`

Remove labels from a task.

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `task_id` | `number` | Yes | The task ID |
| `label_ids` | `number[]` | Yes | Array of label IDs |

**Annotations:** `destructiveHint: true`

---

## Invoicing (4 tools)

### `get_invoices`

Get issued invoices.

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `project_id` | `number` | No | Filter by project |
| `page` | `number` | No | Page number (0-indexed) |

**Annotations:** `readOnlyHint: true`

---

### `create_invoice`

Create an invoice.

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `project_id` | `number` | Yes | The project ID |
| `name` | `string` | Yes | Invoice name |

**Annotations:** `idempotentHint: false`

---

### `update_invoice`

Update an invoice.

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `invoice_id` | `number` | Yes | The invoice ID |
| `name` | `string` | No | Updated name |

**Annotations:** `idempotentHint: true`

---

### `delete_invoice`

Delete an invoice.

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `invoice_id` | `number` | Yes | The invoice ID |

**Annotations:** `destructiveHint: true`

---

## Pinned Items (3 tools)

### `get_pinned_items`

Get pinned items for a project.

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `project_id` | `number` | Yes | The project ID |

**Annotations:** `readOnlyHint: true`

---

### `pin_item`

Create a pinned item (URL shortcut).

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `project_id` | `number` | Yes | The project ID |
| `url` | `string` | Yes | URL to pin |
| `name` | `string` | Yes | Display name |

**Annotations:** `idempotentHint: false`

---

### `unpin_item`

Delete a pinned item.

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `pinned_item_id` | `number` | Yes | The pinned item ID |

**Annotations:** `destructiveHint: true`

---

## States (1 tool)

### `get_states`

Get available task states.

*No parameters*

**Annotations:** `readOnlyHint: true`

---

## Behavioral Annotations

Tools are annotated with behavioral hints to help AI agents understand their effects:

| Annotation | Meaning |
|------------|---------|
| `readOnlyHint: true` | Tool only reads data, no modifications |
| `idempotentHint: true` | Safe to retry, same result on multiple calls |
| `idempotentHint: false` | May create duplicates if called multiple times |
| `destructiveHint: true` | Irreversible action, use with caution |
