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
