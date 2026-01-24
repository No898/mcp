import { z } from "zod";
import type { ToolDefinition } from "../types.js";

const inputSchema = z.object({
  work_report_id: z.number().int().positive().describe("The work report ID"),
  date_from: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}$/)
    .optional()
    .describe("Start time in ISO format (YYYY-MM-DDTHH:MM:SS)"),
  date_to: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}$/)
    .optional()
    .describe("End time in ISO format (YYYY-MM-DDTHH:MM:SS)"),
  note: z.string().optional().describe("Optional note for the work report"),
  cost_money: z
    .string()
    .optional()
    .describe("Cost in cents as string (e.g., '100025' = 1000.25)"),
});

export const updateWorkReportTool: ToolDefinition<typeof inputSchema> = {
  name: "update_work_report",
  description: "Update an existing work report.",
  inputSchema,
  annotations: {
    idempotentHint: true,
  },
  handler: async (args, client) => {
    const { work_report_id, ...body } = args;
    return client.put(`/work-report/${work_report_id}`, body);
  },
};
