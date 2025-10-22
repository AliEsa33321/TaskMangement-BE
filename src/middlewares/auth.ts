import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { env } from "../config/env";

export function requireAuth(req: Request, res: Response, next: NextFunction) {
  const bearer =
    req.headers.authorization?.split(" ")[1] || req.cookies?.accessToken;
  if (!bearer)
    return res.status(401).json({ success: false, message: "Unauthorized" });
  try {
    const decoded = jwt.verify(bearer, env.JWT_ACCESS_SECRET) as any;
    (req as any).user = { id: decoded.sub, roles: decoded.roles ?? [] };
    next();
  } catch {
    return res.status(401).json({ success: false, message: "Invalid token" });
  }
}

export function requireRole(...roles: string[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    const user = (req as any).user as { roles: string[] } | undefined;
    if (!user || !user.roles?.some((r) => roles.includes(r))) {
      return res.status(403).json({ success: false, message: "Forbidden" });
    }
    next();
  };
}
