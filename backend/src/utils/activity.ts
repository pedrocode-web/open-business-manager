import { prisma } from "../lib/prisma.js";

type ActivityInput = {
  userId?: string;
  action: string;
  entity: string;
  entityId?: string;
  description: string;
  metadata?: unknown;
};

export const logActivity = async ({
  userId,
  action,
  entity,
  entityId,
  description,
  metadata,
}: ActivityInput) => {
  await prisma.activityLog.create({
    data: {
      userId,
      action,
      entity,
      entityId,
      description,
      metadata: metadata as never,
    },
  });
};
