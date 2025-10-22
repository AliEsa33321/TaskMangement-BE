import { Router } from "express";
import { requireAuth, requireRole } from "../middlewares/auth";
import * as svc from "../services/user.service";
import {
  listUsersQuerySchema,
  createUserSchema,
  updateUserSchema,
  userIdParamSchema,
} from "../validators/user.validators";

const r = Router();

r.use(requireAuth);

r.get("/me", async (req, res, next) => {
  try {
    const id = (req as any).user.id as string;
    const me = await svc.getMe(id);
    return res.json({ success: true, data: me });
  } catch (e) {
    next(e);
  }
});

r.get("/", requireRole("admin", "manager"), async (req, res, next) => {
  try {
    const qs = listUsersQuerySchema.parse(req.query);
    const result = await svc.listUsers(qs);
    return res.json({ success: true, data: result.items, meta: result.meta });
  } catch (e) {
    next(e);
  }
});

r.post(
  "/",
  requireRole("admin", "manager"),
  (req, res, next) => {
    console.log(req.body);
    next();
  },
  async (req, res, next) => {
    try {
      const body = createUserSchema.parse(req.body);
      const created = await svc.createUser(body);
      return res.status(201).json({ success: true, data: created });
    } catch (e: any) {
      if (e?.code === "P2002") {
        return res
          .status(409)
          .json({ success: false, message: "Email already exists" });
      }
      next(e);
    }
  }
);

r.put("/:id", requireRole("admin", "manager"), async (req, res, next) => {
  try {
    const { id } = userIdParamSchema.parse(req.params);
    const patch = updateUserSchema.parse(req.body);
    const updated = await svc.updateUser(id, patch);
    return res.json({ success: true, data: updated });
  } catch (e: any) {
    if (e?.code === "P2025") {
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    }
    if (e?.code === "P2002") {
      return res
        .status(409)
        .json({ success: false, message: "Email already exists" });
    }
    next(e);
  }
});

r.delete("/:id", requireRole("admin"), async (req, res, next) => {
  try {
    const { id } = userIdParamSchema.parse(req.params);
    await svc.deleteUser(id);
    return res.status(204).send();
  } catch (e: any) {
    if (e?.code === "P2025") {
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    }
    next(e);
  }
});

export default r;
