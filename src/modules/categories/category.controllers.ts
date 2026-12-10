import {
  listCategories,
  getCategoriesById,
  deleteCategory,
  makeNewCategory,
  updateExistingCategory,
} from "../categories/category.service";

import { catchAsync } from "../../utils/error-handling/catch-async";
import { AppError } from "../../utils/error-handling/app-error";
import type { TupdateCategoryData } from "./category.types";

export const getAllCategoriesController = catchAsync(async (req, res, next) => {
  const categories = await listCategories();
  res.status(200).json({
    status: "success",
    results: categories.length,
    data: categories,
  });
});

export const getCategoriesByIdController = catchAsync<{ id: string }>(
  async (req, res, next) => {
    const category = await getCategoriesById(req.params.id);
    if (!category) {
      throw new AppError("Category not found", 404);
    }
    res.status(200).json({
      status: "success",
      data: category,
    });
  },
);

export const createCategoryController = catchAsync(async (req, res, next) => {
  const { name, description } = req.body;
  const newCategory = await makeNewCategory(name, description);
  res.status(201).json({
    status: "success",
    data: newCategory,
  });
});

export const updateCategoryController = catchAsync<{ id: string }>(
  async (req, res, next) => {
    const data: TupdateCategoryData = req.body;
    const id = req.params.id;
    if (Object.keys(data).length === 0) {
      throw new AppError("please provide atleast one field to update", 400);
    }
    const category = await getCategoriesById(id);
    if (!category) {
      throw new AppError("Category with given id is not found", 404);
    }
    const updatedCategory = await updateExistingCategory(id, data);
    res.status(200).json({
      status: "success",
      data: updatedCategory,
    });
  },
);

export const deleteCategoryController = catchAsync<{ id: string }>(
  async (req, res, next) => {
    const id = req.params.id;
    const category = await getCategoriesById(id);
    if (!category) {
      throw new AppError("Category not found", 404);
    }
    const deletedCategory = await deleteCategory(id);
    res.status(200).json({
      status: "success",
      data: deletedCategory,
    });
  },
);
