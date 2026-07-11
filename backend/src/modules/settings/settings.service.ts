import { prisma } from "../../lib/prisma.js";
import { AppError } from "../../utils/api.js";
import { logActivity } from "../../utils/activity.js";

export const getSettings = async () => {
  const settings = await prisma.companySettings.findFirst();

  if (!settings) {
    throw new AppError("Configuracoes da empresa nao encontradas", 404);
  }

  return settings;
};

export const updateSettings = async (
  input: {
    companyName: string;
    document: string;
    email: string;
    phone: string;
    address: string;
    city: string;
    state: string;
    zipCode: string;
    theme: "light" | "dark" | "system";
    accentColor: string;
  },
  userId?: string,
) => {
  const settings = await prisma.companySettings.findFirst();

  if (!settings) {
    throw new AppError("Configuracoes da empresa nao encontradas", 404);
  }

  const updated = await prisma.companySettings.update({
    where: { id: settings.id },
    data: input,
  });

  await logActivity({
    userId,
    action: "UPDATE",
    entity: "SETTINGS",
    entityId: updated.id,
    description: "Configuracoes da empresa atualizadas",
  });

  return updated;
};
