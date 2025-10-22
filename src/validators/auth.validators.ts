import { z } from "zod";
import { prisma } from "../config/prisma";

export const registerSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(6),
  phone: z.string().optional(),
});

export const loginSchema = z.object({
  email: z.string().min(2),
  password: z.string().min(6),
});

export const verifyOtpSchema = z.object({
  username: z.string().min(2),
  otp: z.string().length(6),
});
export async function listSessionsService(
  userId: string,
  currentSessionId?: string
) {
  const sessions = await prisma.session.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      userAgent: true,
      ip: true,
      createdAt: true,
      expiresAt: true,
    },
  });
  return sessions.map((s) => ({
    id: s.id,
    device: s.userAgent || "Unknown",
    location: s.ip || "—",
    lastSeen: s.createdAt.toISOString(),
    current: currentSessionId ? s.id === currentSessionId : false,
  }));
}

export async function revokeSessionService(userId: string, sessionId: string) {
  // Safe delete (non-unique selector → deleteMany)
  await prisma.session.deleteMany({ where: { id: sessionId, userId } });
}
