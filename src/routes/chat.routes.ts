import { Router } from "express";
import { requireAuth } from "../../middlewares/auth";
import * as ctrl from "./chat.controller";

const r = Router();
r.use(requireAuth);

r.get("/threads", ctrl.listThreads);

export default r;
