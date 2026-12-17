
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
import redisClient from "../../config/redis";

const PRODUCTS_CACHE_KEY = "products:all";
const CACHE_TTL = 300;

// Check whether an error is a Prisma unique constraint error
const isPrismaUniqueConstraintError = (error: unknown): boolean => {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === "P2002"
  );
};

// Delete cached products safely
const invalidateProductsCache = async () => {
  try {
    await redisClient.del(PRODUCTS_CACHE_KEY);
    console.log("Products cache invalidated");
  } catch (error) {
    console.error("Redis cache invalidation failed:", error);
  }
};

// Get all products with Redis caching
export const listProducts = async () => {
  try {
    const cachedProducts = await redisClient.get(PRODUCTS_CACHE_KEY);

    if (cachedProducts) {
      console.log("Products cache hit");
      return JSON.parse(cachedProducts);
    }
  } catch (error) {
    console.error("Redis cache read failed:", error);
  }

  console.log("Products cache miss");

  // PostgreSQL is the source of truth
  const products = await getProducts();

  // Try caching, but don't fail the API if Redis is unavailable
  try {
    await redisClient.set(
      PRODUCTS_CACHE_KEY,
      JSON.stringify(products),
      { EX: CACHE_TTL },
    );
  } catch (error) {
    console.error("Redis cache write failed:", error);
  }

  return products;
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
    const product = await createProduct(name, categoryId, description);

    await invalidateProductsCache();

    return product;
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
    const product = await updateProduct(id, data);

    await invalidateProductsCache();

    return product;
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

  const product = await deactivateProduct(id);

  await invalidateProductsCache();

  return product;
};
