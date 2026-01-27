import { z } from "zod";
import { dateSchema } from "../../schemas/common.js";
import type { ToolDefinition } from "../types.js";

const inputSchema = z.object({
  task_id: z.number().int().positive().describe("The task ID"),
  minutes: z.number().int().positive().describe("Duration in minutes"),
  date_reported: dateSchema
    .optional()
    .describe("Date of the work report (YYYY-MM-DD)"),
  worker_id: z
    .number()
    .int()
    .positive()
    .optional()
    .describe("Worker ID (defaults to authenticated user)"),
  cost: z
    .string()
    .optional()
    .describe("Cost in cents as string (e.g., '100025' = 1000.25)"),
  note: z.string().optional().describe("Optional note for the work report"),
});

export const createWorkReportTool: ToolDefinition<typeof inputSchema> = {
  name: "create_work_report",
  description: "Create a new work report for a task.",
  inputSchema,
  annotations: {
    idempotentHint: false,
  },
  handler: async (args, client) => {
    const { task_id, ...body } = args;
    return client.post(`/task/${task_id}/work-reports`, body);
  },
};
