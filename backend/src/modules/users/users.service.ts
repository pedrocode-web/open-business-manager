import bcrypt from "bcryptjs";
import { prisma } from "../../lib/prisma.js";
import { AppError } from "../../utils/api.js";
import { logActivity } from "../../utils/activity.js";
import { buildPaginationMeta, parsePaginationQuery } from "../../utils/pagination.js";

export const listUsers = async (query: unknown) => {
  const { page, pageSize, search } = parsePaginationQuery(query);
  const status = typeof (query as { status?: string }).status === "string" ? (query as { status?: string }).status : undefined;
  const role = typeof (query as { role?: string }).role === "string" ? (query as { role?: string }).role : undefined;

  const where = {
    ...(search
      ? {
          OR: [
            { name: { contains: search, mode: "insensitive" as const } },
            { email: { contains: search, mode: "insensitive" as const } },
          ],
        }
      : {}),
    ...(status ? { status: status as "ACTIVE" | "INACTIVE" } : {}),
    ...(role ? { role: role as "ADMIN" | "MANAGER" | "EMPLOYEE" | "VIEWER" } : {}),
  };

  const [items, total] = await Promise.all([
    prisma.user.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        status: true,
        createdAt: true,
      },
    }),
    prisma.user.count({ where }),
  ]);

  return {
    items,
    meta: buildPaginationMeta(page, pageSize, total),
  };
};

export const getUserById = async (id: string) => {
  const user = await prisma.user.findUnique({
    where: { id },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      status: true,
      createdAt: true,
      updatedAt: true,
    },
  });

  if (!user) {
    throw new AppError("Usuario nao encontrado", 404);
  }

  return user;
};

export const createUser = async (
  input: {
    name: string;
    email: string;
    password: string;
    role: "ADMIN" | "MANAGER" | "EMPLOYEE" | "VIEWER";
    status: "ACTIVE" | "INACTIVE";
  },
  actorId?: string,
) => {
  const exists = await prisma.user.findUnique({ where: { email: input.email } });

  if (exists) {
    throw new AppError("Ja existe um usuario com este e-mail");
  }

  const password = await bcrypt.hash(input.password, 10);

  const user = await prisma.user.create({
    data: {
      ...input,
      password,
    },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      status: true,
      createdAt: true,
    },
  });

  await logActivity({
    userId: actorId,
    action: "CREATE",
    entity: "USER",
    entityId: user.id,
    description: `Usuario ${user.name} criado`,
  });

  return user;
};

export const updateUser = async (
  id: string,
  input: Partial<{
    name: string;
    email: string;
    password: string;
    role: "ADMIN" | "MANAGER" | "EMPLOYEE" | "VIEWER";
    status: "ACTIVE" | "INACTIVE";
  }>,
  actorId?: string,
) => {
  const user = await prisma.user.findUnique({ where: { id } });

  if (!user) {
    throw new AppError("Usuario nao encontrado", 404);
  }

  if (input.email && input.email !== user.email) {
    const existingEmail = await prisma.user.findUnique({ where: { email: input.email } });

    if (existingEmail) {
      throw new AppError("Ja existe um usuario com este e-mail");
    }
  }

  const updatedUser = await prisma.user.update({
    where: { id },
    data: {
      ...input,
      ...(input.password ? { password: await bcrypt.hash(input.password, 10) } : {}),
    },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      status: true,
      createdAt: true,
      updatedAt: true,
    },
  });

  await logActivity({
    userId: actorId,
    action: "UPDATE",
    entity: "USER",
    entityId: id,
    description: `Usuario ${updatedUser.name} atualizado`,
  });

  return updatedUser;
};

export const deactivateUser = async (id: string, actorId: string) => {
  if (id === actorId) {
    throw new AppError("Voce nao pode desativar o proprio usuario");
  }

  const user = await prisma.user.findUnique({ where: { id } });

  if (!user) {
    throw new AppError("Usuario nao encontrado", 404);
  }

  const updatedUser = await prisma.user.update({
    where: { id },
    data: { status: "INACTIVE" },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      status: true,
    },
  });

  await logActivity({
    userId: actorId,
    action: "DEACTIVATE",
    entity: "USER",
    entityId: id,
    description: `Usuario ${updatedUser.name} desativado`,
  });

  return updatedUser;
};
