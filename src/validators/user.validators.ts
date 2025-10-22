import { z } from "zod";

// Shared enums
export const UserStatusEnum = z.enum(["active", "inactive"]);
export const RoleEnum = z.enum(["admin", "manager", "user"]);

// Utility: normalize roles to lowercase + dedupe
export const RolesArray = z
  .array(z.string().transform((r) => r.toLowerCase()))
  .transform((arr) => Array.from(new Set(arr)))
  .pipe(z.array(RoleEnum))
  .default(["user"]);

// Route params
export const userIdParamSchema = z.object({
  id: z.string().min(1, "Missing user id"),
});

// GET /?page=&limit=&q=&status=&role=
export const listUsersQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(50),
  q: z.string().trim().optional(),
  status: UserStatusEnum.optional(),
  role: RoleEnum.optional(),
});

// POST /
export const createUserSchema = z.object({
  name: z.string().trim().min(2),
  email: z.string().trim().toLowerCase().email(),
  roles: RolesArray, // default ["user"]
  locale: z.enum(["ar", "en", "he", "ru"]).optional(),
  password: z.string().min(8),
  status: UserStatusEnum.default("active"),
});

// PUT /:id
export const updateUserSchema = z
  .object({
    name: z.string().trim().min(2).optional(),
    email: z.string().trim().toLowerCase().email().optional(),
    roles: RolesArray.optional(),
    status: UserStatusEnum.optional(),
    password: z.string().min(8).optional(),
  })
  .refine((obj) => Object.keys(obj).length > 0, {
    message: "At least one field must be provided",
  });

// Shapes for typing in service/router
export type CreateUserInput = z.infer<typeof createUserSchema>;
export type UpdateUserInput = z.infer<typeof updateUserSchema>;
export type ListUsersQuery = z.infer<typeof listUsersQuerySchema>;
