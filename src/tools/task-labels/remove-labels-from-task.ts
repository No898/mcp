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
    .describe("Array of labels to remove (by name, color, or uuid)"),
});

export const removeLabelsFromTaskTool: ToolDefinition<typeof inputSchema> = {
  name: "remove_labels_from_task",
  description: "Remove labels from a task.",
  inputSchema,
  annotations: {
    destructiveHint: true,
  },
  handler: async (args, client) => {
    const { task_id, labels } = args;
    return client.post(`/task-labels/remove-from-task/${task_id}`, { labels });
  },
};
