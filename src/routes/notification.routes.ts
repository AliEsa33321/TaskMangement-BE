import { Router } from "express";
import { requireAuth } from "../middlewares/auth";
import { prisma } from "../config/prisma";

const r = Router();
r.use(requireAuth);

r.get("/notifications", async (req, res) => {
  const userId = (req as any).user.id as string;
  const items = await prisma.notification.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
  });
  res.json({ success: true, data: items });
});

r.patch("/:id/read", async (req, res) => {
  const { id } = req.params;
  const updated = await prisma.notification.update({
    where: { id },
    data: { readAt: new Date() },
  });
  res.json({ success: true, data: updated });
});

export default r;
