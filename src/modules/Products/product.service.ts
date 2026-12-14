
import {
  getProducts,
  findProductById,
  findProductByNameAndCategory,
  createProduct,
  updateProduct,
  deactivateProduct,
} from "./products.repository";

import { findCategoryById } from "../categories/category.repository";
import type { TUpdateProductData } from "./product.types";
import { AppError } from "../../utils/error-handling/app-error";

const isPrismaUniqueConstraintError = (error: unknown): boolean => {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === "P2002"
  );
};

export const listProducts = async () => {
  return getProducts();
};

export const getProductById = async (id: string) => {
  const product = await findProductById(id);

  if (!product) {
    throw new AppError("Product not found", 404);
  }

  return product;
};

export const makeNewProduct = async (
  name: string,
  categoryId: string,
  description?: string | null,
) => {
  const category = await findCategoryById(categoryId);

  if (!category) {
    throw new AppError("Active category not found", 404);
  }

  const existingProduct = await findProductByNameAndCategory(
    name,
    categoryId,
  );

  if (existingProduct) {
    throw new AppError(
      "A product with this name already exists in this category",
      409,
    );
  }

  try {
    return await createProduct(name, categoryId, description);
  } catch (error) {
    if (isPrismaUniqueConstraintError(error)) {
      throw new AppError(
        "A product with this name already exists in this category",
        409,
      );
    }

    throw error;
  }
};

export const updateExistingProduct = async (
  id: string,
  data: TUpdateProductData,
) => {
  const existingProduct = await getProductById(id);

  const categoryId = data.categoryId ?? existingProduct.categoryId;
  const name = data.name ?? existingProduct.name;

  if (data.categoryId !== undefined) {
    const category = await findCategoryById(categoryId);

    if (!category) {
      throw new AppError("Active category not found", 404);
    }
  }

  const productWithSameName = await findProductByNameAndCategory(
    name,
    categoryId,
  );

  if (productWithSameName && productWithSameName.id !== id) {
    throw new AppError(
      "A product with this name already exists in this category",
      409,
    );
  }

  try {
    return await updateProduct(id, data);
  } catch (error) {
    if (isPrismaUniqueConstraintError(error)) {
      throw new AppError(
        "A product with this name already exists in this category",
        409,
      );
    }

    throw error;
  }
};

export const deleteProduct = async (id: string) => {
  await getProductById(id);

  return deactivateProduct(id);
};
