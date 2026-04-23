import { http, HttpResponse } from "msw";

const BASE_URL = "https://api.freelo.io/v1";

// Sample mock data
export const mockSubtask = {
  id: 1,
  name: "Test Subtask",
  finished: false,
};

export const mockNote = {
  id: 1,
  name: "Test Note",
  content: "<p>Test note content</p>",
  date_add: "2024-01-15T10:00:00",
  date_edited_at: "2024-01-15T10:00:00",
  author: { id: 1, fullname: "Test User" },
};

export const mockOutOfOffice = {
  enabled: true,
  date_to: "2024-02-01",
  message: "On vacation",
};

export const mockProject = {
  id: 1,
  name: "Test Project",
  date_add: "2024-01-15T10:00:00",
  date_edited_at: "2024-01-15T10:00:00",
  owner: { id: 1, fullname: "Test User" },
  state: { id: 1, state: "active" },
};

export const mockTasklist = {
  id: 1,
  name: "Test Tasklist",
  date_add: "2024-01-15T10:00:00",
  date_edited_at: "2024-01-15T10:00:00",
  state: { id: 1, state: "active" },
  project: { id: 1, name: "Test Project" },
};

export const mockTask = {
  id: 1,
  name: "Test Task",
  date_add: "2024-01-15T10:00:00",
  date_edited_at: "2024-01-15T10:00:00",
  state: { id: 1, state: "active" },
  project: { id: 1, name: "Test Project" },
  tasklist: { id: 1, name: "Test Tasklist" },
  priority_enum: "m",
  worker: { id: 1, fullname: "Test User" },
};

export const mockUser = {
  id: 1,
  fullname: "Test User",
  email: "test@example.com",
};

export const mockComment = {
  id: 1,
  uuid: "test-uuid-1234",
  content: "Test comment content",
  date_add: "2024-01-15T10:00:00",
  author: { id: 1, fullname: "Test User" },
};

export const mockWorkReport = {
  id: 1,
  date_add: "2024-01-15T10:00:00",
  date_reported: "2024-01-15",
  minutes: 60,
  cost: { amount: "100000", currency: "CZK" },
  worker: { id: 1, fullname: "Test User" },
};

// Define handlers
export const handlers = [
  // Projects
  http.get(`${BASE_URL}/projects`, () => {
    return HttpResponse.json([
      { ...mockProject, tasklists: [mockTasklist] },
    ]);
  }),

  http.get(`${BASE_URL}/all-projects`, () => {
    return HttpResponse.json({
      total: 1,
      count: 1,
      page: 0,
      per_page: 50,
      data: {
        projects: [mockProject],
      },
    });
  }),

  http.get(`${BASE_URL}/project/:id`, ({ params }) => {
    const id = Number(params.id);
    if (id === 404) {
      return new HttpResponse(null, { status: 404 });
    }
    return HttpResponse.json({ ...mockProject, id });
  }),

  http.post(`${BASE_URL}/projects`, async ({ request }) => {
    const body = await request.json() as Record<string, unknown>;
    return HttpResponse.json(
      { ...mockProject, id: 2, name: body.name || "New Project" },
      { status: 201 }
    );
  }),

  http.delete(`${BASE_URL}/project/:id`, () => {
    return new HttpResponse(null, { status: 204 });
  }),

  http.post(`${BASE_URL}/project/:id/archive`, ({ params }) => {
    return HttpResponse.json({ ...mockProject, id: Number(params.id), state: { id: 2, state: "archived" } });
  }),

  http.post(`${BASE_URL}/project/:id/activate`, ({ params }) => {
    return HttpResponse.json({ ...mockProject, id: Number(params.id) });
  }),

  // Tasklists
  http.get(`${BASE_URL}/all-tasklists`, () => {
    return HttpResponse.json({
      total: 1,
      count: 1,
      page: 0,
      per_page: 50,
      data: {
        tasklists: [mockTasklist],
      },
    });
  }),

  http.get(`${BASE_URL}/project/:projectId/tasklists`, () => {
    return HttpResponse.json([mockTasklist]);
  }),

  http.get(`${BASE_URL}/tasklist/:id`, ({ params }) => {
    const id = Number(params.id);
    if (id === 404) {
      return new HttpResponse(null, { status: 404 });
    }
    return HttpResponse.json({ ...mockTasklist, id });
  }),

  http.post(`${BASE_URL}/project/:projectId/tasklists`, async ({ request }) => {
    const body = await request.json() as Record<string, unknown>;
    return HttpResponse.json(
      { ...mockTasklist, id: 2, name: body.name || "New Tasklist" },
      { status: 201 }
    );
  }),

  http.post(`${BASE_URL}/template-tasklist/:id/replicate`, async ({ request }) => {
    const body = await request.json() as Record<string, unknown>;
    return HttpResponse.json(
      { ...mockTasklist, id: 3, name: "Replicated Tasklist", project: { id: body.project_id, name: "Test Project" } },
      { status: 201 }
    );
  }),

  http.get(`${BASE_URL}/project/:projectId/tasklist/:tasklistId/assignable-workers`, () => {
    return HttpResponse.json([mockUser]);
  }),

  // Tasks
  http.get(`${BASE_URL}/all-tasks`, () => {
    return HttpResponse.json({
      total: 1,
      count: 1,
      page: 0,
      per_page: 50,
      data: {
        tasks: [mockTask],
      },
    });
  }),

  http.get(`${BASE_URL}/task/:id`, ({ params }) => {
    const id = Number(params.id);
    if (id === 404) {
      return new HttpResponse(null, { status: 404 });
    }
    return HttpResponse.json({ ...mockTask, id });
  }),

  http.post(`${BASE_URL}/project/:projectId/tasklist/:tasklistId/tasks`, async ({ request }) => {
    const body = await request.json() as Record<string, unknown>;
    return HttpResponse.json(
      { ...mockTask, id: 2, name: body.name || "New Task" },
      { status: 201 }
    );
  }),

  http.post(`${BASE_URL}/task/:id`, async ({ request, params }) => {
    const body = await request.json() as Record<string, unknown>;
    return HttpResponse.json({ ...mockTask, id: Number(params.id), ...body });
  }),

  http.delete(`${BASE_URL}/task/:id`, () => {
    return new HttpResponse(null, { status: 204 });
  }),

  http.post(`${BASE_URL}/task/:id/finish`, ({ params }) => {
    return HttpResponse.json({ ...mockTask, id: Number(params.id), state: { id: 3, state: "finished" } });
  }),

  http.post(`${BASE_URL}/task/:id/activate`, ({ params }) => {
    return HttpResponse.json({ ...mockTask, id: Number(params.id) });
  }),

  // Comments
  http.get(`${BASE_URL}/all-comments`, () => {
    return HttpResponse.json({
      total: 1,
      count: 1,
      page: 0,
      per_page: 50,
      data: {
        comments: [mockComment],
      },
    });
  }),

  http.get(`${BASE_URL}/task/:taskId/comments`, () => {
    return HttpResponse.json([mockComment]);
  }),

  http.post(`${BASE_URL}/task/:taskId/comments`, async ({ request }) => {
    const body = await request.json() as Record<string, unknown>;
    return HttpResponse.json(
      { ...mockComment, id: 2, content: body.content || "New comment" },
      { status: 201 }
    );
  }),

  http.put(`${BASE_URL}/comment/:id`, async ({ request, params }) => {
    const body = await request.json() as Record<string, unknown>;
    return HttpResponse.json(
      { ...mockComment, id: Number(params.id), content: body.content || mockComment.content }
    );
  }),

  http.post(`${BASE_URL}/comment/:id`, async ({ request, params }) => {
    const body = await request.json() as Record<string, unknown>;
    return HttpResponse.json(
      { ...mockComment, id: Number(params.id), content: body.content || mockComment.content }
    );
  }),

  // Work Reports
  http.get(`${BASE_URL}/work-reports`, () => {
    return HttpResponse.json({
      total: 1,
      count: 1,
      page: 0,
      per_page: 50,
      data: {
        reports: [mockWorkReport],
      },
    });
  }),

  http.post(`${BASE_URL}/task/:taskId/work-reports`, async ({ request }) => {
    const body = await request.json() as Record<string, unknown>;
    return HttpResponse.json(
      { ...mockWorkReport, id: 2, minutes: body.minutes || 60 },
      { status: 201 }
    );
  }),

  http.put(`${BASE_URL}/work-report/:id`, async ({ request, params }) => {
    const body = await request.json() as Record<string, unknown>;
    return HttpResponse.json(
      { ...mockWorkReport, id: Number(params.id), ...body }
    );
  }),

  http.delete(`${BASE_URL}/work-report/:id`, () => {
    return new HttpResponse(null, { status: 204 });
  }),

  // Users
  http.get(`${BASE_URL}/user/me`, () => {
    return HttpResponse.json(mockUser);
  }),

  http.get(`${BASE_URL}/users`, () => {
    return HttpResponse.json([mockUser]);
  }),

  http.get(`${BASE_URL}/users/project-manager-of`, () => {
    return HttpResponse.json([mockProject]);
  }),

  http.post(`${BASE_URL}/invite-users-to-projects`, async () => {
    return HttpResponse.json({ success: true });
  }),

  http.get(`${BASE_URL}/user/:id/out-of-office`, ({ params }) => {
    const id = Number(params.id);
    if (id === 404) {
      return new HttpResponse(null, { status: 404 });
    }
    return HttpResponse.json(mockOutOfOffice);
  }),

  http.post(`${BASE_URL}/user/:id/out-of-office`, async ({ request }) => {
    const body = await request.json() as Record<string, unknown>;
    return HttpResponse.json({
      enabled: true,
      date_to: body.date_to || "2024-02-01",
      message: body.message || "",
    });
  }),

  http.delete(`${BASE_URL}/user/:id/out-of-office`, () => {
    return new HttpResponse(null, { status: 204 });
  }),

  // Subtasks
  http.get(`${BASE_URL}/task/:taskId/subtasks`, () => {
    return HttpResponse.json([mockSubtask]);
  }),

  http.post(`${BASE_URL}/task/:taskId/subtasks`, async ({ request }) => {
    const body = await request.json() as Record<string, unknown>;
    return HttpResponse.json(
      { ...mockSubtask, id: 2, name: body.name || "New Subtask", finished: body.finished || false },
      { status: 201 }
    );
  }),

  // Notes
  http.get(`${BASE_URL}/note/:id`, ({ params }) => {
    const id = Number(params.id);
    if (id === 404) {
      return new HttpResponse(null, { status: 404 });
    }
    return HttpResponse.json({ ...mockNote, id });
  }),

  http.post(`${BASE_URL}/project/:projectId/notes`, async ({ request }) => {
    const body = await request.json() as Record<string, unknown>;
    return HttpResponse.json(
      { ...mockNote, id: 2, name: body.name || "New Note", content: body.content || "" },
      { status: 201 }
    );
  }),

  http.put(`${BASE_URL}/note/:id`, async ({ request, params }) => {
    const body = await request.json() as Record<string, unknown>;
    return HttpResponse.json(
      { ...mockNote, id: Number(params.id), ...body }
    );
  }),

  http.delete(`${BASE_URL}/note/:id`, () => {
    return new HttpResponse(null, { status: 204 });
  }),

  // Search
  http.post(`${BASE_URL}/search`, async ({ request }) => {
    const body = await request.json() as Record<string, unknown>;
    const query = body.search_query as string | undefined;
    return HttpResponse.json({
      total: query ? 2 : 0,
      count: query ? 2 : 0,
      page: 0,
      per_page: 100,
      data: {
        items: query
          ? [
              { ...mockProject, entity_type: "project" },
              { ...mockTask, entity_type: "task" },
            ]
          : [],
      },
    });
  }),

  // Custom Fields
  http.get(`${BASE_URL}/custom-field/get-types`, () => {
    return HttpResponse.json([
      { id: "text", name: "Text" },
      { id: "number", name: "Number" },
      { id: "date", name: "Date" },
      { id: "enum", name: "Enum" },
    ]);
  }),

  http.get(`${BASE_URL}/custom-field/find-by-project/:projectId`, () => {
    return HttpResponse.json([
      { uuid: "cf-uuid-1", name: "Priority Level", type: "enum", project_id: 1 },
    ]);
  }),

  http.post(`${BASE_URL}/custom-field/create/:projectId`, async ({ request }) => {
    const body = await request.json() as Record<string, unknown>;
    return HttpResponse.json(
      { uuid: "cf-uuid-new", name: body.name, type: body.type, project_id: 1 },
      { status: 201 }
    );
  }),

  http.post(`${BASE_URL}/custom-field/rename/:uuid`, async ({ request, params }) => {
    const body = await request.json() as Record<string, unknown>;
    return HttpResponse.json({ uuid: params.uuid, name: body.name, type: "text" });
  }),

  http.delete(`${BASE_URL}/custom-field/delete/:uuid`, () => {
    return new HttpResponse(null, { status: 204 });
  }),

  http.post(`${BASE_URL}/custom-field/restore/:uuid`, ({ params }) => {
    return HttpResponse.json({ uuid: params.uuid, name: "Restored Field", type: "text" });
  }),

  http.post(`${BASE_URL}/custom-field/add-or-edit-value`, async ({ request }) => {
    const body = await request.json() as Record<string, unknown>;
    return HttpResponse.json({
      uuid: "cfv-uuid-1",
      custom_field_uuid: body.custom_field_uuid,
      task_id: body.task_id,
      value: body.value,
    });
  }),

  http.post(`${BASE_URL}/custom-field/add-or-edit-enum-value`, async ({ request }) => {
    const body = await request.json() as Record<string, unknown>;
    return HttpResponse.json({
      uuid: "cfev-uuid-1",
      custom_field_uuid: body.custom_field_uuid,
      task_id: body.task_id,
      enum_option_uuid: body.enum_option_uuid,
    });
  }),

  http.delete(`${BASE_URL}/custom-field/delete-value/:uuid`, () => {
    return new HttpResponse(null, { status: 204 });
  }),

  http.get(`${BASE_URL}/custom-field-enum/get-for-custom-field/:uuid`, () => {
    return HttpResponse.json([
      { uuid: "eo-uuid-1", value: "Option A", color: "#ff0000" },
      { uuid: "eo-uuid-2", value: "Option B", color: "#00ff00" },
    ]);
  }),

  http.post(`${BASE_URL}/custom-field-enum/create/:uuid`, async ({ request }) => {
    const body = await request.json() as Record<string, unknown>;
    return HttpResponse.json(
      { uuid: "eo-uuid-new", value: body.value, color: null },
      { status: 201 }
    );
  }),

  http.post(`${BASE_URL}/custom-field-enum/change/:uuid`, async ({ request, params }) => {
    const body = await request.json() as Record<string, unknown>;
    return HttpResponse.json({ uuid: params.uuid, value: body.name || "Option A", color: body.color || "#ff0000" });
  }),

  http.delete(`${BASE_URL}/custom-field-enum/delete/:uuid`, () => {
    return new HttpResponse(null, { status: 204 });
  }),

  // Project Labels
  http.get(`${BASE_URL}/project-labels`, () => {
    return HttpResponse.json([
      { id: 1, name: "Important", color: "#ff0000" },
      { id: 2, name: "Urgent", color: "#ff9900" },
    ]);
  }),

  http.put(`${BASE_URL}/project-label/:id`, async ({ request, params }) => {
    const body = await request.json() as Record<string, unknown>;
    return HttpResponse.json({ id: Number(params.id), name: body.name || "Important", color: body.color || "#ff0000" });
  }),

  http.delete(`${BASE_URL}/project-label/:id`, () => {
    return new HttpResponse(null, { status: 204 });
  }),

  http.post(`${BASE_URL}/project/:projectId/label`, async ({ request, params }) => {
    const body = await request.json() as Record<string, unknown>;
    return HttpResponse.json({ project_id: Number(params.projectId), label_id: body.label_id });
  }),

  http.delete(`${BASE_URL}/project/:projectId/label`, () => {
    return new HttpResponse(null, { status: 204 });
  }),

  // Invoicing
  http.get(`${BASE_URL}/issued-invoices`, () => {
    return HttpResponse.json({
      total: 1,
      count: 1,
      page: 0,
      per_page: 50,
      data: {
        reports: [{ id: 1, project: { id: 1, name: "Test Project" }, total: "10000", currency: "CZK", invoiced: false }],
      },
    });
  }),

  http.get(`${BASE_URL}/issued-invoice/:id`, ({ params }) => {
    const id = Number(params.id);
    if (id === 404) {
      return new HttpResponse(null, { status: 404 });
    }
    return HttpResponse.json({ id, project: { id: 1, name: "Test Project" }, total: "10000", currency: "CZK", invoiced: false });
  }),

  http.get(`${BASE_URL}/issued-invoice/:id/download-reports`, () => {
    return new HttpResponse(new Uint8Array([80, 75, 3, 4]).buffer, {
      headers: { "Content-Type": "application/zip" },
    });
  }),

  http.post(`${BASE_URL}/issued-invoice/:id/invoiced`, ({ params }) => {
    return HttpResponse.json({ id: Number(params.id), invoiced: true });
  }),

  // Files
  http.get(`${BASE_URL}/files`, () => {
    return HttpResponse.json({
      total: 1,
      count: 1,
      page: 0,
      per_page: 50,
      data: {
        files: [{ uuid: "file-uuid-1", name: "test.txt", size: 1024 }],
      },
    });
  }),

  http.post(`${BASE_URL}/file/upload`, () => {
    return HttpResponse.json({ uuid: "file-uuid-new" }, { status: 201 });
  }),

  http.get(`${BASE_URL}/file/:uuid`, () => {
    return new HttpResponse(new Uint8Array([72, 101, 108, 108, 111]).buffer, {
      headers: { "Content-Type": "application/octet-stream" },
    });
  }),

  // Task Labels
  http.post(`${BASE_URL}/task-labels`, async ({ request }) => {
    const body = await request.json() as Record<string, unknown>;
    const labels = body.labels as Array<Record<string, unknown>>;
    return HttpResponse.json(
      labels.map((l, i) => ({ uuid: `tl-uuid-${i + 1}`, name: l.name, color: l.color || null })),
      { status: 201 }
    );
  }),

  http.post(`${BASE_URL}/task-labels/add-to-task/:taskId`, async ({ request, params }) => {
    const body = await request.json() as Record<string, unknown>;
    return HttpResponse.json({ ...mockTask, id: Number(params.taskId), labels: body.labels });
  }),

  http.post(`${BASE_URL}/task-labels/remove-from-task/:taskId`, async ({ params }) => {
    return HttpResponse.json({ ...mockTask, id: Number(params.taskId), labels: [] });
  }),

  // Time Tracking
  http.post(`${BASE_URL}/task/:taskId/time-tracking/start`, async ({ request, params }) => {
    const text = await request.text();
    const body = text ? JSON.parse(text) as Record<string, unknown> : {};
    return HttpResponse.json({
      id: 1,
      task_id: Number(params.taskId),
      note: body.note || null,
      date_from: "2024-01-15T10:00:00",
      running: true,
    });
  }),

  http.post(`${BASE_URL}/time-tracking/stop`, () => {
    return HttpResponse.json({
      id: 1,
      task_id: 1,
      date_from: "2024-01-15T10:00:00",
      date_to: "2024-01-15T11:00:00",
      running: false,
    });
  }),

  http.post(`${BASE_URL}/task/:taskId/time-tracking/edit`, async ({ request, params }) => {
    const body = await request.json() as Record<string, unknown>;
    return HttpResponse.json({
      id: 1,
      task_id: Number(params.taskId),
      date_from: body.date_from,
      date_to: body.date_to,
      note: body.note || null,
    });
  }),

  // Notifications
  http.get(`${BASE_URL}/all-notifications`, () => {
    return HttpResponse.json({
      total: 1,
      count: 1,
      page: 0,
      per_page: 50,
      data: {
        notifications: [{ id: 1, type: "task_created", read: false, date_add: "2024-01-15T10:00:00" }],
      },
    });
  }),

  http.post(`${BASE_URL}/notification/:id/mark-read`, ({ params }) => {
    return HttpResponse.json({ id: Number(params.id), read: true });
  }),

  http.post(`${BASE_URL}/notification/:id/mark-unread`, ({ params }) => {
    return HttpResponse.json({ id: Number(params.id), read: false });
  }),

  // Pinned Items
  http.get(`${BASE_URL}/project/:projectId/pinned-items`, () => {
    return HttpResponse.json([
      { id: 1, name: "Wiki", url: "https://wiki.example.com", project_id: 1 },
    ]);
  }),

  http.post(`${BASE_URL}/project/:projectId/pinned-item`, async ({ request, params }) => {
    const body = await request.json() as Record<string, unknown>;
    return HttpResponse.json(
      { id: 2, name: body.name, url: body.url, project_id: Number(params.projectId) },
      { status: 201 }
    );
  }),

  http.delete(`${BASE_URL}/pinned-item/:id`, () => {
    return new HttpResponse(null, { status: 204 });
  }),

  // Events
  http.get(`${BASE_URL}/events`, () => {
    return HttpResponse.json({
      total: 1,
      count: 1,
      page: 0,
      per_page: 50,
      data: {
        events: [{ id: 1, type: "task_created", date_add: "2024-01-15T10:00:00", user: { id: 1, fullname: "Test User" } }],
      },
    });
  }),

  // States
  http.get(`${BASE_URL}/states`, () => {
    return HttpResponse.json([
      { id: 1, state: "active" },
      { id: 2, state: "archived" },
      { id: 3, state: "finished" },
    ]);
  }),

  // Error scenarios
  http.get(`${BASE_URL}/error/401`, () => {
    return HttpResponse.json(
      { message: "Unauthorized" },
      { status: 401 }
    );
  }),

  http.get(`${BASE_URL}/error/404`, () => {
    return HttpResponse.json(
      { message: "Not found" },
      { status: 404 }
    );
  }),

  http.get(`${BASE_URL}/error/422`, () => {
    return HttpResponse.json(
      {
        message: "Validation failed",
        errors: {
          name: ["Name is required"],
          email: ["Email is invalid"],
        },
      },
      { status: 422 }
    );
  }),

  http.get(`${BASE_URL}/error/429`, () => {
    return new HttpResponse(
      JSON.stringify({ message: "Rate limit exceeded" }),
      {
        status: 429,
        headers: {
          "Content-Type": "application/json",
          "Retry-After": "30",
        },
      }
    );
  }),

  http.get(`${BASE_URL}/error/500`, () => {
    return HttpResponse.json(
      { message: "Internal server error" },
      { status: 500 }
    );
  }),
];
