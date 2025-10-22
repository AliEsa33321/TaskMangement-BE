import { z } from "zod";

export const updateProfileSchema = z
  .object({
    displayName: z.string().min(2).max(120).optional(),
    phone: z.string().min(3).max(30).nullable().optional(),
    bio: z.string().max(2000).nullable().optional(),
    locale: z.enum(["ar", "en", "he", "ru"]).optional(),
    avatarUrl: z.string().url().nullable().optional(),
    email: z.string().email().optional(), 
  })
  .strict();

export const updateSettingsSchema = z.object({
  theme: z.enum(["system", "light", "dark"]),
  notifications: z.object({
    email: z.boolean(),
    push: z.boolean(),
    weeklySummary: z.boolean(),
  }),
  twoFA: z.boolean(),
});

export const changePasswordSchema = z
  .object({
    oldPassword: z.string().min(8),
    newPassword: z.string().min(8),
    newPassword2: z.string().min(8),
  })
  .refine((d) => d.newPassword === d.newPassword2, {
    message: "Passwords do not match",
    path: ["newPassword2"],
  });
