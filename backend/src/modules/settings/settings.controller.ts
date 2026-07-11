import { asyncHandler, sendSuccess } from "../../utils/api.js";
import { getSettings, updateSettings } from "./settings.service.js";

export const getSettingsController = asyncHandler(async (_req, res) => {
  const data = await getSettings();
  sendSuccess(res, data, "Configuracoes carregadas com sucesso");
});

export const updateSettingsController = asyncHandler(async (req, res) => {
  const data = await updateSettings(req.body, req.user?.id);
  sendSuccess(res, data, "Configuracoes atualizadas com sucesso");
});
