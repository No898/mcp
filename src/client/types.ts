// ============================================================================
// Core Types
// ============================================================================

export type CurrencyCode = "CZK" | "EUR" | "USD";
export type StateType = "active" | "archived" | "finished" | "deleted" | "template";
export type Priority = "h" | "m" | "l"; // high, medium, low
export type FileItemType = "directory" | "link" | "file" | "document";

export interface Currency {
  amount: string; // Cents as string (e.g., "100025" = 1000.25)
  currency: CurrencyCode;
}

export interface State {
  id: number;
  state: StateType;
}

// ============================================================================
// User Types
// ============================================================================

export interface UserBasic {
  id: number;
  fullname: string;
}

export interface User extends UserBasic {
  email?: string;
  hour_rate?: HourRate | null;
}

export interface HourRate {
  amount: string; // Cents as string
  currency: CurrencyCode;
  is_fixed?: boolean | null;
}

export interface ProjectWorker extends UserBasic {
  hour_rate?: HourRate | null;
}

// ============================================================================
// Project Types
// ============================================================================

export interface ProjectBasic {
  id: number;
  name: string;
}

export interface Project extends ProjectBasic {
  date_add?: string;
  date_edited_at?: string;
  owner?: UserBasic;
  state?: State;
  minutes_budget?: number | null;
  budget?: Currency | null;
  real_minutes_spent?: number;
  real_cost?: Currency;
  client?: Client | null;
}

export interface ProjectFull extends Project {
  tasklists?: Tasklist[];
  workers?: ProjectWorker[];
}

export interface ProjectWithTasklists extends Project {
  tasklists: TasklistWithTasks[];
}

export interface Client {
  id: number;
  name: string;
}

// ============================================================================
// Tasklist Types
// ============================================================================

export interface TasklistBasic {
  id: number;
  name: string;
}

export interface Tasklist extends TasklistBasic {
  date_add?: string;
  date_edited_at?: string;
  state?: State;
  project?: ProjectBasic & { state?: State };
  budget?: Currency | null;
  real_minutes_spent?: number;
  real_cost?: Currency;
  labels?: TaskLabel[];
}

export interface TasklistFull extends Tasklist {
  tasks?: Task[];
}

export interface TasklistWithTasks extends Tasklist {
  tasks: Task[];
}

// ============================================================================
// Task Types
// ============================================================================

export interface TaskBasic {
  id: number;
  name: string;
}

export interface Task extends TaskBasic {
  date_add?: string;
  date_edited_at?: string;
  due_date?: string | null;
  due_date_end?: string | null;
  date_finished?: string | null;
  minutes?: number;
  priority_enum?: Priority;
  count_comments?: number;
  count_subtasks?: number;
  finished_subtasks_count?: number;
  parent_task_id?: number | null;
  cost?: Currency;
  author?: UserBasic;
  worker?: UserBasic | null;
  finished_by?: UserBasic | null;
  state?: State;
  project?: ProjectBasic & { state?: State };
  tasklist?: TasklistBasic & { state?: State };
  labels?: TaskLabel[];
  total_time_estimate?: TimeEstimate | null;
  users_time_estimates?: UserTimeEstimate[];
}

export interface TaskFull extends Task {
  comments?: CommentWithFiles[];
  custom_fields?: CustomFieldWithValue[];
}

export interface TaskDetail extends TaskFull {
  subtasks?: Task[];
}

export interface TaskLabel {
  uuid: string;
  name: string;
  color: string;
}

export interface TimeEstimate {
  minutes: number;
  cost?: Currency;
}

export interface UserTimeEstimate {
  user: UserBasic;
  minutes: number;
  cost?: Currency;
}

// ============================================================================
// Comment Types
// ============================================================================

export interface Comment {
  id: number | null;
  uuid?: string | null;
  content: string;
  date_add?: string;
  date_edited_at?: string;
  author?: UserBasic;
  is_description?: boolean;
}

export interface CommentFull extends Comment {
  task?: { id: number; name: string } | null;
  tasklist?: TasklistBasic;
  project?: ProjectBasic;
  document?: { uuid: string; name: string } | null;
  link?: { uuid: string; name: string } | null;
  file?: { uuid: string } | null;
}

export interface CommentWithFiles extends CommentFull {
  files?: FileFull[];
}

// ============================================================================
// Work Report Types
// ============================================================================

export interface WorkReport {
  id: number;
  date_add?: string;
  date_edited_at?: string;
  date_reported?: string;
  note?: string | null;
  minutes?: number;
  cost?: Currency;
  author?: UserBasic;
  worker?: UserBasic;
}

export interface WorkReportFull extends WorkReport {
  task?: WorkReportTask;
  tasklist?: TasklistBasic;
  project?: WorkReportProject;
}

export interface WorkReportTask {
  id: number;
  name: string;
  minutes?: number;
  parent_task_id?: number | null;
  cost?: Currency;
  labels?: TaskLabel[];
  total_time_estimate?: TimeEstimate;
  users_time_estimates?: UserTimeEstimate[];
}

export interface WorkReportProject {
  id: number;
  name: string;
  labels?: string[];
}

// ============================================================================
// File Types
// ============================================================================

export interface FileBasic {
  uuid: string;
  filename: string;
}

export interface FileFull extends FileBasic {
  id?: number;
  caption?: string | null;
  description?: string | null;
  size?: number;
  date_add?: string;
  date_edited_at?: string;
  state?: State;
  mime_type?: string | null;
  extension?: string | null;
  type?: FileItemType;
  author?: UserBasic;
  project?: ProjectBasic;
  directory_uuid?: string | null;
  order?: number;
  color?: string | null;
  items_count?: number | null;
  link?: string | null;
  link_type?: string | null;
  note?: string | null;
}

// ============================================================================
// Custom Field Types
// ============================================================================

export interface CustomField {
  uuid: string;
  name: string;
  type: string;
  is_required?: boolean;
  options?: CustomFieldOption[];
}

export interface CustomFieldOption {
  uuid: string;
  value: string;
}

export interface CustomFieldWithValue extends CustomField {
  value?: string | null;
  selected_options?: CustomFieldOption[];
}

// ============================================================================
// Label Types
// ============================================================================

export interface ProjectLabel {
  uuid: string;
  name: string;
  color: string;
}

// ============================================================================
// Note Types
// ============================================================================

export interface Note {
  id: number;
  uuid?: string;
  name: string;
  content?: string;
  date_add?: string;
  date_edited_at?: string;
  author?: UserBasic;
  project?: ProjectBasic;
}

// ============================================================================
// Event Types
// ============================================================================

export interface Event {
  id: number;
  uuid?: string;
  name: string;
  description?: string;
  date_start?: string;
  date_end?: string;
  all_day?: boolean;
  author?: UserBasic;
  project?: ProjectBasic;
}

// ============================================================================
// Invoice Types
// ============================================================================

export interface Invoice {
  id: number;
  uuid?: string;
  number?: string;
  amount?: Currency;
  date_issue?: string;
  date_due?: string;
  state?: string;
  project?: ProjectBasic;
}

// ============================================================================
// Pagination Types
// ============================================================================

export interface PaginatedResult<T> {
  data: T[];
  total: number;
  page: number;
  perPage: number;
  hasMore: boolean;
}

// ============================================================================
// API Response Types
// ============================================================================

export interface ApiResponse<T> {
  data: T;
}

export interface ApiListResponse<T> {
  data: T[];
  total?: number;
}
