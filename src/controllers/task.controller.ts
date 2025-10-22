import * as svc from "./task.service";
import { createTaskSchema } from "./task.validators";
import { prisma } from "../../config/prisma";

export async function list(req: any, res: any) {
  const { page, limit, status, search } = req.query as any;
  const result = await svc.listTasks({ page, limit, status, search });
  res.json({ success: true, data: result.items, meta: result.meta });
}

export async function create(req: any, res: any, next: any) {
  try {
    const body = createTaskSchema.parse(req.body);
    const userId = req.user.id as string;
    const task = await svc.createTask(userId, body);
    res.status(201).json({ success: true, data: task });
  } catch (e) {
    next(e);
  }
}

export async function updateStatus(req: any, res: any) {
  const { id } = req.params;
  const { status } = req.body as any;
  const updated = await prisma.task.update({ where: { id }, data: { status } });
  res.json({ success: true, data: updated });
}

export async function update(req: any, res: any, next: any) {
  try {
    const { id } = req.params;
    const body = createTaskSchema.partial().parse(req.body);
    const updated = await prisma.task.update({ where: { id }, data: body });
    res.json({ success: true, data: updated });
  } catch (e) {
    next(e);
  }
}

export async function remove(req: any, res: any, next: any) {
  try {
    const { id } = req.params;
    await prisma.task.delete({ where: { id } });
    res.status(204).end();
  } catch (e) {
    next(e);
  }
}
