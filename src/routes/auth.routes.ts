import { Router } from "express";
import {
  registerSchema,
  loginSchema,
  verifyOtpSchema,
  listSessionsService,
  revokeSessionService,
} from "../validators/auth.validators";
import * as svc from "../services/auth.service";

const r = Router();

r.post("/register", async (req, res, next) => {
  try {
    const body = registerSchema.parse(req.body);
    const user = await svc.register(body);
    res.status(201).json({
      success: true,
      data: { id: user.id, email: user.email, name: user.name },
    });
  } catch (e: any) {
    if (e.message === "EMAIL_TAKEN")
      return res
        .status(409)
        .json({ success: false, message: "Email already in use" });
    next(e);
  }
});

r.post("/login", async (req, res, next) => {
  try {
    const body = loginSchema.parse(req.body);
    const result = await svc.login(body.email, body.password);
    res.json({ success: true, data: result });
  } catch (e: any) {
    if (e.message === "INVALID_CREDENTIALS")
      return res
        .status(401)
        .json({ success: false, message: "Invalid credentials" });
    next(e);
  }
});

r.post("/verifyOtp", async (req, res, next) => {
  try {
    console.log(req.body);
    const body = verifyOtpSchema.parse(req.body);
    const { accessToken, refreshToken, user } = await svc.verifyOtp(
      body.username,
      body.otp,
      req.headers["user-agent"],
      req.ip
    );
    res.json({
      success: true,
      data: {
        accessToken,
        refreshToken,
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          roles: user.roles,
        },
      },
    });
  } catch (e: any) {
    const map: any = { OTP_EXPIRED: 400, OTP_INVALID: 400, NOT_FOUND: 404 };
    if (map[e.message])
      return res
        .status(map[e.message])
        .json({ success: false, message: e.message });
    next(e);
  }
});

r.get("/sessions", async (req, res, next) => {
  try {
    const userId = (req as any).user.id as string;
    const currentSessionId = (req as any).sessionId as string | undefined;
    const list = await listSessionsService(userId, currentSessionId);
    res.json({ success: true, data: list });
  } catch (e) {
    next(e);
  }
});

r.delete("/sessions/:id", async (req, res, next) => {
  try {
    const userId = (req as any).user.id as string;
    await revokeSessionService(userId, req.params.id);
    res.status(204).json({ success: true });
  } catch (e) {
    next(e);
  }
});

export default r;
