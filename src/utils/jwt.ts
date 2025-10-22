import jwt from "jsonwebtoken";
import { env } from "../config/env";

export function signAccessToken(payload: object) {
  return jwt.sign(payload, env.JWT_ACCESS_SECRET, {
    expiresIn: env.ACCESS_TOKEN_TTL,
  });
}
export function signRefreshToken(payload: object) {
  return jwt.sign(payload, env.JWT_REFRESH_SECRET, {
    expiresIn: env.REFRESH_TOKEN_TTL,
  });
}
export function verifyAccess(token: string) {
  return jwt.verify(token, env.JWT_ACCESS_SECRET);
}
export function verifyRefresh(token: string) {
  return jwt.verify(token, env.JWT_REFRESH_SECRET);
}
