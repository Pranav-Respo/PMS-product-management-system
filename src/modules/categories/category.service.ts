import {
  getcategories,
  findCategoryById,
  createCategory,
  updateCategory,
  deactivateCategory,
} from "../categories/category.repository";

import type { TupdateCategoryData } from "../categories/category.types";

export const listCategories = async () => {
  return getcategories();
};

export const getCategoriesById = async (id: string) => {
  return findCategoryById(id);
};

export const makeNewCategory = async (name: string, description: string) => {
  return createCategory(name, description);
};

export const updateExistingCategory = async (
  id: string,
  data: TupdateCategoryData,
) => {
  return updateCategory(id, data);
};
export const deleteCategory = async (id: string) => {
  return deactivateCategory(id);
};
