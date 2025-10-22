import bcrypt from "bcryptjs";
import { prisma } from "../config/prisma";
import type {
  CreateUserInput,
  UpdateUserInput,
  ListUsersQuery,
} from "../validators/user.validators";
import { hashPassword } from "../utils/authUtils";

export async function getMe(userId: string) {
  return prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      name: true,
      email: true,
      roles: true,
      bio: true,
      phone: true,
      status: true,
      createdAt: true,
    },
  });
}

export async function listUsers(qs: ListUsersQuery) {
  const { page, limit, q, status, role } = qs;

  const where: any = {};
  if (q) {
    where.OR = [
      { name: { contains: q, mode: "insensitive" } },
      { email: { contains: q, mode: "insensitive" } },
    ];
  }
  if (status) where.status = status;
  if (role) where.roles = { has: role }; 

  const [items, total] = await Promise.all([
    prisma.user.findMany({
      where,
      skip: (page - 1) * limit,
      take: limit,
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        name: true,
        email: true,
        roles: true,
        status: true,
        createdAt: true,
      },
    }),
    prisma.user.count({ where }),
  ]);

  return {
    items,
    meta: { page, limit, total, pages: Math.ceil(total / limit) },
  };
}

export async function createUser(payload: CreateUserInput) {
  const passwordHash = await hashPassword(payload.password);
  return prisma.user.create({
    data: {
      name: payload.name,
      email: payload.email,
      roles: payload.roles,
      status: payload.status,
      passwordHash,
    },
    select: {
      id: true,
      name: true,
      email: true,
      roles: true,
      status: true,
      createdAt: true,
    },
  });
}

export async function updateUser(id: string, patch: UpdateUserInput) {
  const data: any = {
    ...(patch.name !== undefined ? { name: patch.name } : {}),
    ...(patch.email !== undefined ? { email: patch.email } : {}),
    ...(patch.roles !== undefined ? { roles: patch.roles } : {}),
    ...(patch.status !== undefined ? { status: patch.status } : {}),
  };

  if (typeof patch.password === "string" && patch.password.length > 0) {
    data.passwordHash = await bcrypt.hash(patch.password, 10);
  }

  return prisma.user.update({
    where: { id },
    data,
    select: {
      id: true,
      name: true,
      email: true,
      roles: true,
      status: true,
      createdAt: true,
    },
  });
}
export async function deleteUser(id: string) {
  await prisma.user.delete({ where: { id } });
  return true;
}
