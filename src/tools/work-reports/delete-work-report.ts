import { z } from "zod";
import type { ToolDefinition } from "../types.js";

const inputSchema = z.object({
  work_report_id: z.number().int().positive().describe("The work report ID to delete"),
});

export const deleteWorkReportTool: ToolDefinition<typeof inputSchema> = {
  name: "delete_work_report",
  description: "Delete a work report.",
  inputSchema,
  annotations: {
    destructiveHint: true,
  },
  handler: async (args, client) => {
    await client.delete(`/work-report/${args.work_report_id}`);
    return { success: true, message: "Work report deleted successfully" };
  },
};
