import { z } from "zod";
import type { ToolDefinition } from "../types.js";

const inputSchema = z.object({
  task_id: z.number().int().positive().describe("The task ID to update"),
  name: z.string().min(1).optional().describe("New task name"),
  worker_id: z
    .number()
    .int()
    .positive()
    .nullable()
    .optional()
    .describe("ID of user to assign as worker (null to unassign)"),
  due_date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .nullable()
    .optional()
    .describe("Due date in YYYY-MM-DD format (null to clear)"),
  due_date_end: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .nullable()
    .optional()
    .describe("End of due date range in YYYY-MM-DD format (null to clear)"),
  priority: z
    .enum(["h", "m", "l"])
    .optional()
    .describe("Priority: h(igh), m(edium), l(ow)"),
});

export const updateTaskTool: ToolDefinition<typeof inputSchema> = {
  name: "update_task",
  description: "Update an existing task's properties.",
  inputSchema,
  annotations: {
    idempotentHint: true,
  },
  handler: async (args, client) => {
    const { task_id, priority, worker_id, ...rest } = args;
    const body: Record<string, unknown> = { ...rest };
    if (priority !== undefined) body.priority_enum = priority;
    if (worker_id !== undefined) body.worker = worker_id;
    return client.post(`/task/${task_id}`, body);
  },
};
