
import prisma from "../../config/database";
import type { TupdateCategoryData } from "./category.types";

// Get all active categories.
export const getcategories = async () => {
  return prisma.category.findMany({
    where: {
      isActive: true,
    },
    orderBy: {
      name: "asc",
    },
  });
};

// Find an active category by ID.
export const findCategoryById = async (id: string) => {
  return prisma.category.findFirst({
    where: {
      id,
      isActive: true,
    },
  });
};

// Find a category by name.
export const findCategoryByName = async (name: string) => {
  return prisma.category.findUnique({
    where: {
      name,
    },
  });
};

// Create a category.
export const createCategory = async (
  name: string,
  description?: string | null,
) => {
  return prisma.category.create({
    data: {
      name,
      description: description ?? null,
    },
  });
};

// Update a category.
export const updateCategory = async (
  id: string,
  data: TupdateCategoryData,
) => {
  return prisma.category.update({
    where: {
      id,
    },
    data,
  });
};

// Soft-delete a category.
export const deactivateCategory = async (id: string) => {
  return prisma.category.update({
    where: {
      id,
    },
    data: {
      isActive: false,
    },
  });
};
