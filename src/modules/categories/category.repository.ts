import prisma from "../../config/database";
import type { TupdateCategoryData } from "../categories/category.types";
export const getcategories = async () => {
  return prisma.category.findMany({
    where: {
      isActive: true,
    },
  });
};

export const findCategoryById = async (id: string) => {
  return prisma.category.findUnique({
    where: {
      id: id,
    },
  });
};

export const createCategory = async (name: string, description?: string) => {
  return prisma.category.create({
    data: {
      name,
      description,
    },
  });
};

export const updateCategory = async (id: string, data: TupdateCategoryData) => {
  return prisma.category.update({
    where: { id },
    data,
  });
};

export const deactivateCategory = async (id: string) => {
  return prisma.category.update({
    where: { id },
    data: {
      isActive: false,
    },
  });
};
