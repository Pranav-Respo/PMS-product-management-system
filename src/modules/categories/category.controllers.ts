
import {
  listCategories,
  getCategoriesById,
  deleteCategory,
  makeNewCategory,
  updateExistingCategory,
} from "./category.service";

import { catchAsync } from "../../utils/error-handling/catch-async";
import { AppError } from "../../utils/error-handling/app-error";
import type {
  TCreateCategoryData,
  TupdateCategoryData,
} from "./category.types";

const isObject = (value: unknown): value is Record<string, unknown> => {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value)
  );
};

const validateCreateCategory = (body: unknown): TCreateCategoryData => {
  if (!isObject(body)) {
    throw new AppError("Request body must be a valid object", 400);
  }

  const allowedFields = ["name", "description"];

  const unexpectedFields = Object.keys(body).filter(
    (key) => !allowedFields.includes(key),
  );

  if (unexpectedFields.length > 0) {
    throw new AppError(
      `Unexpected fields: ${unexpectedFields.join(", ")}`,
      400,
    );
  }

  if (typeof body.name !== "string" || !body.name.trim()) {
    throw new AppError("Category name is required", 400);
  }

  const name = body.name.trim();

  if (name.length > 150) {
    throw new AppError("Category name cannot exceed 150 characters", 400);
  }

  let description: string | null | undefined;

  if (body.description !== undefined) {
    if (
      body.description !== null &&
      typeof body.description !== "string"
    ) {
      throw new AppError("Description must be a string or null", 400);
    }

    description =
      typeof body.description === "string"
        ? body.description.trim()
        : null;

    if (description && description.length > 555) {
      throw new AppError(
        "Description cannot exceed 555 characters",
        400,
      );
    }
  }

  return {
    name,
    description,
  };
};

const validateUpdateCategory = (body: unknown): TupdateCategoryData => {
  if (!isObject(body)) {
    throw new AppError("Request body must be a valid object", 400);
  }

  const allowedFields = ["name", "description"];

  const unexpectedFields = Object.keys(body).filter(
    (key) => !allowedFields.includes(key),
  );

  if (unexpectedFields.length > 0) {
    throw new AppError(
      `Unexpected fields: ${unexpectedFields.join(", ")}`,
      400,
    );
  }

  if (Object.keys(body).length === 0) {
    throw new AppError(
      "Please provide at least one field to update",
      400,
    );
  }

  const data: TupdateCategoryData = {};

  if (body.name !== undefined) {
    if (typeof body.name !== "string" || !body.name.trim()) {
      throw new AppError("Category name must be a non-empty string", 400);
    }

    const name = body.name.trim();

    if (name.length > 150) {
      throw new AppError("Category name cannot exceed 150 characters", 400);
    }

    data.name = name;
  }

  if (body.description !== undefined) {
    if (
      body.description !== null &&
      typeof body.description !== "string"
    ) {
      throw new AppError("Description must be a string or null", 400);
    }

    const description =
      typeof body.description === "string"
        ? body.description.trim()
        : null;

    if (description && description.length > 555) {
      throw new AppError(
        "Description cannot exceed 555 characters",
        400,
      );
    }

    data.description = description;
  }

  return data;
};

export const getAllCategoriesController = catchAsync(
  async (req, res) => {
    const categories = await listCategories();

    res.status(200).json({
      status: "success",
      results: categories.length,
      data: categories,
    });
  },
);

export const getCategoriesByIdController = catchAsync<{ id: string }>(
  async (req, res) => {
    const category = await getCategoriesById(req.params.id);

    res.status(200).json({
      status: "success",
      data: category,
    });
  },
);

export const createCategoryController = catchAsync(
  async (req, res) => {
    const data = validateCreateCategory(req.body);

    const newCategory = await makeNewCategory(
      data.name,
      data.description,
    );

    res.status(201).json({
      status: "success",
      data: newCategory,
    });
  },
);

export const updateCategoryController = catchAsync<{ id: string }>(
  async (req, res) => {
    const data = validateUpdateCategory(req.body);

    const updatedCategory = await updateExistingCategory(
      req.params.id,
      data,
    );

    res.status(200).json({
      status: "success",
      data: updatedCategory,
    });
  },
);

export const deleteCategoryController = catchAsync<{ id: string }>(
  async (req, res) => {
    const deletedCategory = await deleteCategory(req.params.id);

    res.status(200).json({
      status: "success",
      message: "Category deactivated successfully",
      data: deletedCategory,
    });
  },
);
