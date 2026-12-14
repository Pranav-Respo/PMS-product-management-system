
import {
  getMerchantProducts,
  findMerchantProductById,
  findMerchantProductByMerchantAndProduct,
  findActiveMerchant,
  findActiveProduct,
  createMerchantProduct,
  updateMerchantProduct,
  reactivateMerchantProduct,
  deactivateMerchantProduct,
  getProductMerchants,
} from "./merchant-product.repository";

import type {
  TCreateMerchantProduct,
  TUpdateMerchantProduct,
} from "./merchant-product.types";

import { AppError } from "../../utils/error-handling/app-error";

const isPrismaUniqueConstraintError = (error: unknown): boolean => {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === "P2002"
  );
};

const validatePriceAndStock = (
  price: unknown,
  stock: unknown,
): void => {
  if (
    typeof price !== "number" ||
    !Number.isFinite(price) ||
    price <= 0 ||
    !Number.isInteger(stock) ||
    (stock as number) < 0
  ) {
    throw new AppError("Price must be positive and stock must be a non-negative integer", 400);
  }
};

export const listMyMerchantProducts = async (merchantId: string) => {
  return getMerchantProducts(merchantId);
};

export const getMerchantProduct = async (
  id: string,
  merchantId: string,
  isAdmin: boolean,
) => {
  const listing = await findMerchantProductById(id);

  if (!listing || !listing.isActive) {
    throw new AppError("Merchant product listing not found", 404);
  }

  if (!isAdmin && listing.merchantId !== merchantId) {
    throw new AppError("You are not authorized to access this listing", 403);
  }

  return listing;
};

export const addMerchantProduct = async (
  merchantId: string,
  data: TCreateMerchantProduct,
) => {
  if (
    !data ||
    typeof data.productId !== "string" ||
    !data.productId.trim()
  ) {
    throw new AppError("A valid product ID is required", 400);
  }

  validatePriceAndStock(data.price, data.stock);

  const merchant = await findActiveMerchant(merchantId);

  if (!merchant) {
    throw new AppError("Active merchant account not found", 404);
  }

  const productId = data.productId.trim();

  const product = await findActiveProduct(productId);

  if (!product) {
    throw new AppError("Active product not found", 404);
  }

  const existingListing = await findMerchantProductByMerchantAndProduct(
    merchantId,
    productId,
  );

  if (existingListing?.isActive) {
    throw new AppError("This product is already in your listings", 409);
  }

  if (existingListing) {
    const reactivatedListing = await reactivateMerchantProduct(
      existingListing.id,
      merchantId,
      {
        price: data.price,
        stock: data.stock,
      },
    );

    if (!reactivatedListing) {
      throw new AppError(
        "The listing changed while it was being reactivated. Please try again.",
        409,
      );
    }

    return reactivatedListing;
  }

  try {
    return await createMerchantProduct(merchantId, {
      productId,
      price: data.price,
      stock: data.stock,
    });
  } catch (error) {
    if (isPrismaUniqueConstraintError(error)) {
      throw new AppError("This product is already in your listings", 409);
    }

    throw error;
  }
};

export const updateMyMerchantProduct = async (
  id: string,
  merchantId: string,
  data: TUpdateMerchantProduct,
) => {
  if (
    !data ||
    typeof data !== "object" ||
    Array.isArray(data)
  ) {
    throw new AppError("Request body must be a valid object", 400);
  }

  const fields = Object.keys(data);

  if (fields.length === 0) {
    throw new AppError("Provide price or stock to update", 400);
  }

  if (fields.some((field) => !["price", "stock"].includes(field))) {
    throw new AppError("Only price and stock can be updated", 400);
  }

  if (
    (data.price !== undefined &&
      (typeof data.price !== "number" ||
        !Number.isFinite(data.price) ||
        data.price <= 0)) ||
    (data.stock !== undefined &&
      (!Number.isInteger(data.stock) || data.stock < 0))
  ) {
    throw new AppError("Invalid price or stock", 400);
  }

  const listing = await findMerchantProductById(id);

  if (!listing || !listing.isActive) {
    throw new AppError("Merchant product listing not found", 404);
  }

  if (listing.merchantId !== merchantId) {
    throw new AppError("You are not authorized to update this listing", 403);
  }

  const updatedListing = await updateMerchantProduct(
    id,
    merchantId,
    data,
  );

  if (!updatedListing) {
    throw new AppError(
      "The listing changed while it was being updated. Please try again.",
      409,
    );
  }

  return updatedListing;
};

export const removeMyMerchantProduct = async (
  id: string,
  merchantId: string,
) => {
  const listing = await findMerchantProductById(id);

  if (!listing || !listing.isActive) {
    throw new AppError("Merchant product listing not found", 404);
  }

  if (listing.merchantId !== merchantId) {
    throw new AppError("You are not authorized to remove this listing", 403);
  }

  const result = await deactivateMerchantProduct(id, merchantId);

  if (result.count !== 1) {
    throw new AppError(
      "The listing changed while it was being deactivated. Please try again.",
      409,
    );
  }
};

export const listMerchantsSellingProduct = async (productId: string) => {
  if (typeof productId !== "string" || !productId.trim()) {
    throw new AppError("A valid product ID is required", 400);
  }

  const product = await findActiveProduct(productId);

  if (!product) {
    throw new AppError("Product not found", 404);
  }

  return getProductMerchants(productId);
};
