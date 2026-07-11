import { prisma } from "../../lib/prisma.js";
import { AppError } from "../../utils/api.js";
import { logActivity } from "../../utils/activity.js";
import { buildPaginationMeta, parsePaginationQuery } from "../../utils/pagination.js";

export const listCustomers = async (query: unknown) => {
  const { page, pageSize, search } = parsePaginationQuery(query);
  const status = typeof (query as { status?: string }).status === "string" ? (query as { status?: string }).status : undefined;

  const where = {
    ...(search
      ? {
          OR: [
            { name: { contains: search, mode: "insensitive" as const } },
            { email: { contains: search, mode: "insensitive" as const } },
            { document: { contains: search, mode: "insensitive" as const } },
          ],
        }
      : {}),
    ...(status ? { status: status as "ACTIVE" | "INACTIVE" } : {}),
  };

  const [items, total] = await Promise.all([
    prisma.customer.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
      include: {
        _count: { select: { sales: true } },
      },
    }),
    prisma.customer.count({ where }),
  ]);

  return {
    items,
    meta: buildPaginationMeta(page, pageSize, total),
  };
};

export const getCustomerById = async (id: string) => {
  const customer = await prisma.customer.findUnique({
    where: { id },
    include: {
      sales: {
        include: {
          items: true,
        },
        orderBy: { createdAt: "desc" },
        take: 5,
      },
      _count: {
        select: { sales: true },
      },
    },
  });

  if (!customer) {
    throw new AppError("Cliente nao encontrado", 404);
  }

  return customer;
};

export const createCustomer = async (
  input: {
    name: string;
    email?: string;
    phone?: string;
    document: string;
    address?: string;
    city?: string;
    state?: string;
    zipCode?: string;
    status: "ACTIVE" | "INACTIVE";
  },
  actorId?: string,
) => {
  const exists = await prisma.customer.findUnique({
    where: { document: input.document },
  });

  if (exists) {
    throw new AppError("Ja existe um cliente com este CPF/CNPJ");
  }

  const customer = await prisma.customer.create({
    data: input,
  });

  await logActivity({
    userId: actorId,
    action: "CREATE",
    entity: "CUSTOMER",
    entityId: customer.id,
    description: `Cliente ${customer.name} cadastrado`,
  });

  return customer;
};

export const updateCustomer = async (
  id: string,
  input: Partial<{
    name: string;
    email?: string;
    phone?: string;
    document: string;
    address?: string;
    city?: string;
    state?: string;
    zipCode?: string;
    status: "ACTIVE" | "INACTIVE";
  }>,
  actorId?: string,
) => {
  const current = await prisma.customer.findUnique({ where: { id } });

  if (!current) {
    throw new AppError("Cliente nao encontrado", 404);
  }

  if (input.document && input.document !== current.document) {
    const existingDocument = await prisma.customer.findUnique({
      where: { document: input.document },
    });

    if (existingDocument) {
      throw new AppError("Ja existe um cliente com este CPF/CNPJ");
    }
  }

  const customer = await prisma.customer.update({
    where: { id },
    data: input,
  });

  await logActivity({
    userId: actorId,
    action: "UPDATE",
    entity: "CUSTOMER",
    entityId: customer.id,
    description: `Cliente ${customer.name} atualizado`,
  });

  return customer;
};

export const deleteCustomer = async (id: string, actorId?: string) => {
  const customer = await prisma.customer.findUnique({ where: { id } });

  if (!customer) {
    throw new AppError("Cliente nao encontrado", 404);
  }

  await prisma.customer.delete({ where: { id } });

  await logActivity({
    userId: actorId,
    action: "DELETE",
    entity: "CUSTOMER",
    entityId: id,
    description: `Cliente ${customer.name} removido`,
  });
};
