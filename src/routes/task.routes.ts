import { Router } from "express";
import { requireAuth } from "../middlewares/auth";
import * as svc from "../services/task.service";
import {
  createTaskSchema,
  updateTaskSchema,
  updateStatusSchema,
} from "../validators/task.validators";

const r = Router();
r.use(requireAuth);

/**
 * LIST (preferred)
 * GET /api/v1/client/task/operation?page=&limit=&status=&search=
 */
r.get("/operation", async (req, res, next) => {
  try {
    const { page, limit, status, search } = req.query as any;
    const result = await svc.listTasks({
      page: Number(page),
      limit: Number(limit),
      status: status as string | undefined,
      search: search as string | undefined,
    });
    res.json({ success: true, data: result.items, meta: result.meta });
  } catch (e) {
    next(e);
  }
});

/**
 * LIST (legacy alias for backwards compatibility)
 * GET /api/v1/client/task/operation/view-all?page=&limit=&status=&search=
 */
r.get("/operation/view-all", async (req, res, next) => {
  try {
    const { page, limit, status, search } = req.query as any;
    const result = await svc.listTasks({
      page: Number(page),
      limit: Number(limit),
      status: status as string | undefined,
      search: search as string | undefined,
    });
    res.json({ success: true, data: result.items, meta: result.meta });
  } catch (e) {
    next(e);
  }
});

/**
 * CREATE
 * POST /api/v1/client/task/operation
 */
r.post("/operation", async (req, res, next) => {
  try {
    const body = createTaskSchema.parse(req.body);
    const userId = (req as any).user.id as string;
    const task = await svc.createTask(userId, body);
    res.status(201).json({ success: true, data: task });
  } catch (e) {
    next(e);
  }
});

/**
 * UPDATE STATUS
 * PATCH /api/v1/client/task/operation/:id/status
 */
r.patch("/operation/:id/status", async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = updateStatusSchema.parse(req.body);
    const updated = await svc.updateTaskStatus(id, status);
    res.json({ success: true, data: updated });
  } catch (e) {
    next(e);
  }
});

/**
 * FULL UPDATE
 * PUT /api/v1/client/task/operation/:id
 */
r.put("/operation/:id", async (req, res, next) => {
  try {
    const { id } = req.params;
    const body = updateTaskSchema.parse(req.body);
    const updated = await svc.updateTask(id, body);
    res.json({ success: true, data: updated });
  } catch (e) {
    next(e);
  }
});

/**
 * DELETE
 * DELETE /api/v1/client/task/operation/:id
 */
r.delete("/operation/:id", async (req, res, next) => {
  try {
    const { id } = req.params;
    await svc.deleteTask(id);
    res.status(204).send();
  } catch (e) {
    next(e);
  }
});

export default r;
