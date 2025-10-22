import { z } from "zod";

export const TaskStatusEnum = z.enum([
  "inTreatment",
  "pending",
  "closed",
  "overdue",
]);

export const createTaskSchema = z.object({
  title: z.string().min(2),
  summary: z.string().optional(),
  description: z.string().optional(),
  status: TaskStatusEnum.default("pending"),
  dueDate: z.coerce.date().optional(),
  notificationsEnabled: z.boolean().default(true),
  assigneeIds: z.array(z.string()).optional(),
  attachments: z
    .array(
      z.object({
        name: z.string(),
        url: z.string().url(),
        size: z.number().int().nonnegative(),
        type: z.string(),
      })
    )
    .optional(),
});

export const updateTaskSchema = z
  .object({
    title: z.string().min(2).optional(),
    summary: z.string().optional().nullable(),
    description: z.string().optional().nullable(),
    status: TaskStatusEnum.optional(),
    dueDate: z.union([z.coerce.date(), z.null()]).optional(),
    notificationsEnabled: z.boolean().optional(),
    assigneeIds: z.array(z.string()).optional(),
    attachments: z
      .array(
        z.object({
          name: z.string(),
          url: z.string().url(),
          size: z.number().int().nonnegative(),
          type: z.string(),
        })
      )
      .optional(),
  })
  .refine((obj) => Object.keys(obj).length > 0, {
    message: "At least one field must be provided to update.",
  });

export const updateStatusSchema = z.object({
  status: TaskStatusEnum,
});

export type CreateTaskInput = z.infer<typeof createTaskSchema>;
export type UpdateTaskInput = z.infer<typeof updateTaskSchema>;
export type UpdateStatusInput = z.infer<typeof updateStatusSchema>;
