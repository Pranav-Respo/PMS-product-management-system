
import {
  getcategories,
  findCategoryById,
  findCategoryByName,
  createCategory,
  updateCategory,
  deactivateCategory,
} from "./category.repository";

import type { TupdateCategoryData } from "./category.types";
import { AppError } from "../../utils/error-handling/app-error";

export const listCategories = async () => {
  return getcategories();
};

export const getCategoriesById = async (id: string) => {
  const category = await findCategoryById(id);

  if (!category) {
    throw new AppError("Category not found", 404);
  }

  return category;
};

export const makeNewCategory = async (
  name: string,
  description?: string | null,
) => {
  const existingCategory = await findCategoryByName(name);

  if (existingCategory) {
    throw new AppError("Category name already exists", 409);
  }

  try {
    return await createCategory(name, description);
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "P2002"
    ) {
      throw new AppError("Category name already exists", 409);
    }

    throw error;
  }
};

export const updateExistingCategory = async (
  id: string,
  data: TupdateCategoryData,
) => {
  const existingCategory = await getCategoriesById(id);

  if (data.name && data.name !== existingCategory.name) {
    const categoryWithName = await findCategoryByName(data.name);

    if (categoryWithName) {
      throw new AppError("Category name already exists", 409);
    }
  }

  try {
    return await updateCategory(id, data);
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "P2002"
    ) {
      throw new AppError("Category name already exists", 409);
    }

    throw error;
  }
};

export const deleteCategory = async (id: string) => {
  await getCategoriesById(id);

  return deactivateCategory(id);
};
