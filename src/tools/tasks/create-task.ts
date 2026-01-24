import { z } from "zod";
import type { ToolDefinition } from "../types.js";

const inputSchema = z.object({
  project_id: z.number().int().positive().describe("The project ID"),
  tasklist_id: z.number().int().positive().describe("The tasklist ID"),
  name: z.string().min(1).describe("Task name"),
  worker_id: z
    .number()
    .int()
    .positive()
    .optional()
    .describe("ID of user to assign as worker"),
  due_date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .optional()
    .describe("Due date in YYYY-MM-DD format"),
  due_date_end: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .optional()
    .describe("End of due date range in YYYY-MM-DD format"),
  priority: z
    .enum(["h", "m", "l"])
    .optional()
    .describe("Priority: h(igh), m(edium), l(ow)"),
});

export const createTaskTool: ToolDefinition<typeof inputSchema> = {
  name: "create_task",
  description: "Create a new task in a specific tasklist.",
  inputSchema,
  annotations: {
    idempotentHint: false,
  },
  handler: async (args, client) => {
    const { project_id, tasklist_id, ...body } = args;
    return client.post(
      `/project/${project_id}/tasklist/${tasklist_id}/tasks`,
      body
    );
  },
};
