
import prisma from "../../config/database";
import type { TUpdateProductData } from "./product.types";

// Get all active products.
export const getProducts = async () => {
  return prisma.product.findMany({
    where: {
      isActive: true,
    },
    orderBy: {
      name: "asc",
    },
  });
};

// Find an active product by ID.
export const findProductById = async (id: string) => {
  return prisma.product.findFirst({
    where: {
      id,
      isActive: true,
    },
  });
};

// Find a product by name and category.
// Includes inactive products because the database unique constraint
// also applies to inactive products.
export const findProductByNameAndCategory = async (
  name: string,
  categoryId: string,
) => {
  return prisma.product.findFirst({
    where: {
      name,
      categoryId,
    },
  });
};

// Create a product.
export const createProduct = async (
  name: string,
  categoryId: string,
  description?: string | null,
) => {
  return prisma.product.create({
    data: {
      name,
      categoryId,
      description: description ?? null,
    },
  });
};

// Update a product.
export const updateProduct = async (
  id: string,
  data: TUpdateProductData,
) => {
  return prisma.product.update({
    where: {
      id,
    },
    data,
  });
};

// Soft-delete a product.
export const deactivateProduct = async (productId: string) => {
  return prisma.product.update({
    where: {
      id: productId,
    },
    data: {
      isActive: false,
    },
  });
};
