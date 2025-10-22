import { prisma } from "../config/prisma";
import type { Prisma } from "@prisma/client";
import bcrypt from "bcryptjs";
import { hashPassword } from "../utils/authUtils";

// ------------------ Shared selects ------------------
const userPublicSelect = {
  id: true,
  name: true,
  email: true,
  phone: true,
  bio: true,
  locale: true,
  avatarUrl: true,
  roles: true,
  status: true,
  createdAt: true,
} satisfies Prisma.UserSelect;

// ------------------ Types ------------------
export type UpdateProfileInput = {
  name?: string;
  phone?: string | null;
  bio?: string | null;
  locale?: "ar" | "en" | "he" | "ru" | null;
  avatarUrl?: string | null;
};

export type UpdateSettingsInput = {
  theme: "system" | "light" | "dark";
  notifications: { email: boolean; push: boolean; weeklySummary: boolean };
  twoFA: boolean;
};

// ------------------ Profile: read ------------------
export async function getMeService(userId: string) {
  try {
    return await prisma.user.findUnique({
      where: { id: userId },
      select: userPublicSelect,
    });
  } catch (err) {
    console.error("[getMeService] error", err);
    throw err;
  }
}

// ------------------ Profile: update ------------------
export async function updateProfileService(
  userId: string,
  data: UpdateProfileInput
) {
  try {
    const patch: Prisma.UserUpdateInput = {};
    if (typeof data.name !== "undefined") patch.name = data.name;
    if (typeof data.phone !== "undefined") patch.phone = data.phone;
    if (typeof data.bio !== "undefined") patch.bio = data.bio;
    if (typeof data.locale !== "undefined") patch.locale = data.locale as any;
    if (typeof data.avatarUrl !== "undefined") patch.avatarUrl = data.avatarUrl;

    const updated = await prisma.user.update({
      where: { id: userId },
      data: patch,
      select: userPublicSelect,
    });
    return updated;
  } catch (err) {
    console.error("[updateProfileService] error", err);
    throw err;
  }
}

// ------------------ Password ------------------
export async function changePasswordService(
  userId: string,
  oldPassword: string,
  newPassword: string
) {
  try {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new Error("User not found");

    const ok = await bcrypt.compare(oldPassword, user.passwordHash);
    if (!ok) throw new Error("Incorrect current password");

    const newHash = await hashPassword(newPassword);
    await prisma.user.update({
      where: { id: userId },
      data: { passwordHash: newHash },
    });
  } catch (err) {
    console.error("[changePasswordService] error", err);
    throw err;
  }
}

// ------------------ Avatar ------------------
export async function setAvatarUrlService(userId: string, url: string) {
  try {
    return await prisma.user.update({
      where: { id: userId },
      data: { avatarUrl: url },
      select: { id: true, avatarUrl: true },
    });
  } catch (err) {
    console.error("[setAvatarUrlService] error", err);
    throw err;
  }
}

// ------------------ Settings ------------------
export async function getSettingsService(userId: string) {
  try {
    const s = await prisma.userSettings.findUnique({ where: { userId } });
    if (!s) {
      return {
        theme: "system" as const,
        notifications: { email: true, push: false, weeklySummary: true },
        twoFA: false,
      };
    }
    return {
      theme: s.theme as "system" | "light" | "dark",
      notifications: (s.notifications as any) ?? {
        email: true,
        push: false,
        weeklySummary: true,
      },
      twoFA: s.twoFA ?? false,
    };
  } catch (err) {
    console.error("[getSettingsService] error", err);
    throw err;
  }
}

export async function updateSettingsService(
  userId: string,
  data: UpdateSettingsInput
) {
  try {
    return await prisma.userSettings.upsert({
      where: { userId },
      update: {
        theme: data.theme,
        notifications: data.notifications as any,
        twoFA: data.twoFA,
      },
      create: {
        userId,
        theme: data.theme,
        notifications: data.notifications as any,
        twoFA: data.twoFA,
      },
    });
  } catch (err) {
    console.error("[updateSettingsService] error", err);
    throw err;
  }
}

// ------------------ Account ------------------
export async function deleteAccountService(userId: string) {
  try {
    await prisma.user.delete({ where: { id: userId } });
  } catch (err) {
    console.error("[deleteAccountService] error", err);
    throw err;
  }
}

// ------------------ Sessions ------------------
export async function listSessionsService(
  userId: string,
  currentSessionId?: string
) {
  try {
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
  } catch (err) {
    console.error("[listSessionsService] error", err);
    throw err;
  }
}

export async function revokeSessionService(userId: string, sessionId: string) {
  try {
    await prisma.session.deleteMany({ where: { id: sessionId, userId } });
  } catch (err) {
    console.error("[revokeSessionService] error", err);
    throw err;
  }
}
