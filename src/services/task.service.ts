import { prisma } from "../config/prisma";
import type {
  CreateTaskInput,
  UpdateTaskInput,
} from "../validators/task.validators";

export async function listTasks(params: {
  page?: number;
  limit?: number;
  status?: string;
  search?: string;
}) {
  const page = Math.max(1, Number(params.page ?? 1));
  const limit = Math.min(Math.max(1, Number(params.limit ?? 20)), 100);

  const where: any = {};
  if (params.status) where.status = params.status;
  if (params.search)
    where.title = { contains: params.search, mode: "insensitive" };

  const [items, total] = await Promise.all([
    prisma.task.findMany({
      where,
      skip: (page - 1) * limit,
      take: limit,
      orderBy: { createdAt: "desc" },
      include: {
        assignees: true,
        attachments: true,
      },
    }),
    prisma.task.count({ where }),
  ]);

  return { items, meta: { page, limit, total } };
}

export async function createTask(userId: string, data: CreateTaskInput) {
  return prisma.task.create({
    data: {
      title: data.title,
      summary: data.summary,
      description: data.description,
      status: data.status,
      // dueDate is Date | undefined thanks to validator
      dueDate: data.dueDate,
      notificationsEnabled: data.notificationsEnabled ?? true,
      ownerId: userId,
      attachments: data.attachments ? { create: data.attachments } : undefined,
      assignees: data.assigneeIds
        ? { create: data.assigneeIds.map((id) => ({ userId: id })) }
        : undefined,
    },
  });
}

export async function updateTaskStatus(id: string, status: string) {
  return prisma.task.update({ where: { id }, data: { status } });
}

export async function updateTask(id: string, data: UpdateTaskInput) {
  return prisma.task.update({
    where: { id },
    data: {
      ...(typeof data.title !== "undefined" && { title: data.title }),
      ...(typeof data.summary !== "undefined" && {
        summary: data.summary ?? null,
      }),
      ...(typeof data.description !== "undefined" && {
        description: data.description ?? null,
      }),
      ...(typeof data.status !== "undefined" && { status: data.status }),
      // If client sends null, clear dueDate. If sends date, set it. If omitted, unchanged.
      ...(typeof data.dueDate !== "undefined" && {
        dueDate: data.dueDate === null ? null : data.dueDate,
      }),
      ...(typeof data.notificationsEnabled !== "undefined" && {
        notificationsEnabled: data.notificationsEnabled,
      }),
      // You can extend to update assignees/attachments as needed
    },
  });
}

export async function deleteTask(id: string) {
  await prisma.task.delete({ where: { id } });
}
