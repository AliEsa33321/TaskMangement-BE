import { Router } from "express";
import authRoutes from "./auth.routes";
import taskRoutes from "./task.routes";
import userRoutes from "./user.routes";
import profileRoutes from "./profile.routes";
import notificationRoutes from "./notification.routes";

const router = Router();
router.use("/client/auth", authRoutes);
router.use("/client/task", taskRoutes);
router.use("/client/users", userRoutes);
router.use("/client/profile", profileRoutes);
router.use("/client/notifications", notificationRoutes);
export default router;
