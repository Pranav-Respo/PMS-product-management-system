import {
  getProducts,
  findProductById,
  createProduct,
  updateProduct,
  deactivateProduct,
} from "../Products/products.repository";
import type { TUpdateProductData } from "../Products/product.types";

export const listProducts = async () => {
  return getProducts();
};

export const getProductById = async (id: string) => {
  return findProductById(id);
};

export const makeNewProduct = async (
  name: string,
  categoryId: string,
  description?: string,
) => {
  return createProduct(name, categoryId, description);
};

export const updateExistingProduct = async (
  id: string,
  data: TUpdateProductData,
) => {
  return updateProduct(id, data);
};

export const deleteProduct = async (id: string) => {
  return deactivateProduct(id);
};
