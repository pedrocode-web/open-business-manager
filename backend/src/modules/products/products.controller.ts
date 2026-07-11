import { asyncHandler, sendSuccess } from "../../utils/api.js";
import {
  createProduct,
  deleteProduct,
  getProductById,
  listProducts,
  updateProduct,
} from "./products.service.js";

export const listProductsController = asyncHandler(async (req, res) => {
  const data = await listProducts(req.query);
  sendSuccess(res, data, "Produtos listados com sucesso");
});

export const getProductController = asyncHandler(async (req, res) => {
  const data = await getProductById(String(req.params.id));
  sendSuccess(res, data, "Produto encontrado");
});

export const createProductController = asyncHandler(async (req, res) => {
  const data = await createProduct(req.body, req.user?.id);
  sendSuccess(res, data, "Produto criado com sucesso", 201);
});

export const updateProductController = asyncHandler(async (req, res) => {
  const data = await updateProduct(String(req.params.id), req.body, req.user?.id);
  sendSuccess(res, data, "Produto atualizado com sucesso");
});

export const deleteProductController = asyncHandler(async (req, res) => {
  await deleteProduct(String(req.params.id), req.user?.id);
  sendSuccess(res, {}, "Produto removido com sucesso");
});
