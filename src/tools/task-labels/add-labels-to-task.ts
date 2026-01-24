import { z } from "zod";
import type { ToolDefinition } from "../types.js";

const taskLabelInputSchema = z.object({
  name: z.string().optional().describe("Label name"),
  color: z.string().optional().describe("Label color (hex code)"),
  uuid: z.string().uuid().optional().describe("Label UUID"),
});

const inputSchema = z.object({
  task_id: z.number().int().positive().describe("The task ID"),
  labels: z
    .array(taskLabelInputSchema)
    .min(1)
    .describe("Array of labels to add (by name, color, or uuid)"),
});

export const addLabelsToTaskTool: ToolDefinition<typeof inputSchema> = {
  name: "add_labels_to_task",
  description: "Add labels to a task.",
  inputSchema,
  annotations: {
    idempotentHint: false,
  },
  handler: async (args, client) => {
    const { task_id, labels } = args;
    return client.post(`/task-labels/add-to-task/${task_id}`, { labels });
  },
};
