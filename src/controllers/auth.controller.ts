import * as svc from "./auth.service";
import {
  registerSchema,
  loginSchema,
  verifyOtpSchema,
} from "./auth.validators";

export async function register(req: any, res: any, next: any) {
  try {
    const body = registerSchema.parse(req.body);
    const user = await svc.register(body);
    res
      .status(201)
      .json({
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
}

export async function login(req: any, res: any, next: any) {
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
}

export async function verifyOtp(req: any, res: any, next: any) {
  try {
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
}
