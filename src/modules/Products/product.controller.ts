
import {
  listProducts,
  getProductById,
  deleteProduct,
  makeNewProduct,
  updateExistingProduct,
} from "./product.service";

import { catchAsync } from "../../utils/error-handling/catch-async";
import { AppError } from "../../utils/error-handling/app-error";

import type {
  TCreateProductData,
  TUpdateProductData,
} from "./product.types";

const isObject = (value: unknown): value is Record<string, unknown> => {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value)
  );
};

const validateProductBody = (body: unknown): TCreateProductData => {
  if (!isObject(body)) {
    throw new AppError("Request body must be a valid object", 400);
  }

  const allowedFields = ["name", "categoryId", "description"];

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
    throw new AppError("Product name is required", 400);
  }

  if (typeof body.categoryId !== "string" || !body.categoryId.trim()) {
    throw new AppError("A valid categoryId is required", 400);
  }

  const name = body.name.trim();
  const categoryId = body.categoryId.trim();

  if (name.length > 150) {
    throw new AppError("Product name cannot exceed 150 characters", 400);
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
    categoryId,
    description,
  };
};

const validateProductUpdateBody = (
  body: unknown,
): TUpdateProductData => {
  if (!isObject(body)) {
    throw new AppError("Request body must be a valid object", 400);
  }

  const allowedFields = ["name", "categoryId", "description"];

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

  const data: TUpdateProductData = {};

  if (body.name !== undefined) {
    if (typeof body.name !== "string" || !body.name.trim()) {
      throw new AppError("Product name must be a non-empty string", 400);
    }

    const name = body.name.trim();

    if (name.length > 150) {
      throw new AppError("Product name cannot exceed 150 characters", 400);
    }

    data.name = name;
  }

  if (body.categoryId !== undefined) {
    if (
      typeof body.categoryId !== "string" ||
      !body.categoryId.trim()
    ) {
      throw new AppError("A valid categoryId is required", 400);
    }

    data.categoryId = body.categoryId.trim();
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

// Get all active products.
export const getProductsController = catchAsync(
  async (req, res) => {
    const products = await listProducts();

    res.status(200).json({
      status: "success",
      results: products.length,
      data: products,
    });
  },
);

// Get one active product.
export const getProductByIdController = catchAsync<{ id: string }>(
  async (req, res) => {
    const product = await getProductById(req.params.id);

    res.status(200).json({
      status: "success",
      data: product,
    });
  },
);

// Create a product.
export const createProductController = catchAsync(
  async (req, res) => {
    const data = validateProductBody(req.body);

    const newProduct = await makeNewProduct(
      data.name,
      data.categoryId,
      data.description,
    );

    res.status(201).json({
      status: "success",
      data: newProduct,
    });
  },
);

// Update a product.
export const updateProductController = catchAsync<{ id: string }>(
  async (req, res) => {
    const data = validateProductUpdateBody(req.body);

    const updatedProduct = await updateExistingProduct(
      req.params.id,
      data,
    );

    res.status(200).json({
      status: "success",
      data: updatedProduct,
    });
  },
);

// Deactivate a product.
export const deleteProductController = catchAsync<{ id: string }>(
  async (req, res) => {
    const deletedProduct = await deleteProduct(req.params.id);

    res.status(200).json({
      status: "success",
      message: "Product deactivated successfully",
      data: deletedProduct,
    });
  },
);
