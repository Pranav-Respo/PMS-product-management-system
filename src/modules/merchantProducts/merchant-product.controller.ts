
import { Request, Response } from "express";
import { catchAsync } from "../../utils/error-handling/catch-async";
import { AppError } from "../../utils/error-handling/app-error";

import {
  listMyMerchantProducts,
  getMerchantProduct,
  addMerchantProduct,
  updateMyMerchantProduct,
  removeMyMerchantProduct,
  listMerchantsSellingProduct,
} from "./merchant-product.service";

import type {
  TCreateMerchantProduct,
  TUpdateMerchantProduct,
} from "./merchant-product.types";

const isObject = (value: unknown): value is Record<string, unknown> => {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value)
  );
};

const validateCreateBody = (body: unknown): TCreateMerchantProduct => {
  if (!isObject(body)) {
    throw new AppError("Request body must be a valid object", 400);
  }

  const allowedFields = ["productId", "price", "stock"];

  const unexpectedFields = Object.keys(body).filter(
    (field) => !allowedFields.includes(field),
  );

  if (unexpectedFields.length > 0) {
    throw new AppError(
      `Unexpected fields: ${unexpectedFields.join(", ")}`,
      400,
    );
  }

  if (
    typeof body.productId !== "string" ||
    !body.productId.trim()
  ) {
    throw new AppError("A valid productId is required", 400);
  }

  if (
    typeof body.price !== "number" ||
    !Number.isFinite(body.price) ||
    body.price <= 0
  ) {
    throw new AppError("Price must be a positive number", 400);
  }

  if (!Number.isInteger(body.stock) || (body.stock as number) < 0) {
    throw new AppError("Stock must be a non-negative integer", 400);
  }

  return {
    productId: body.productId.trim(),
    price: body.price,
    stock: body.stock as number,
  };
};

const validateUpdateBody = (body: unknown): TUpdateMerchantProduct => {
  if (!isObject(body)) {
    throw new AppError("Request body must be a valid object", 400);
  }

  const allowedFields = ["price", "stock"];

  const unexpectedFields = Object.keys(body).filter(
    (field) => !allowedFields.includes(field),
  );

  if (unexpectedFields.length > 0) {
    throw new AppError(
      `Unexpected fields: ${unexpectedFields.join(", ")}`,
      400,
    );
  }

  if (Object.keys(body).length === 0) {
    throw new AppError("Provide price or stock to update", 400);
  }

  const data: TUpdateMerchantProduct = {};

  if (body.price !== undefined) {
    if (
      typeof body.price !== "number" ||
      !Number.isFinite(body.price) ||
      body.price <= 0
    ) {
      throw new AppError("Price must be a positive number", 400);
    }

    data.price = body.price;
  }

  if (body.stock !== undefined) {
    if (!Number.isInteger(body.stock) || (body.stock as number) < 0) {
      throw new AppError("Stock must be a non-negative integer", 400);
    }

    data.stock = body.stock as number;
  }

  return data;
};

export const createMerchantProductHandler = catchAsync(
  async (req: Request, res: Response) => {
    const merchantId = req.account!.accountId;
    const data = validateCreateBody(req.body);

    const listing = await addMerchantProduct(merchantId, data);

    res.status(201).json({
      status: "success",
      data: listing,
    });
  },
);

export const getMyMerchantProductsHandler = catchAsync(
  async (req: Request, res: Response) => {
    const merchantId = req.account!.accountId;

    const listings = await listMyMerchantProducts(merchantId);

    res.status(200).json({
      status: "success",
      results: listings.length,
      data: listings,
    });
  },
);

export const getMerchantProductByIdHandler = catchAsync(
  async (req: Request, res: Response) => {
    const { id } = req.params;

    if (typeof id !== "string" || !id.trim()) {
      throw new AppError("Invalid merchant product ID", 400);
    }

    const { accountId, accountType } = req.account!;

    const listing = await getMerchantProduct(
      id,
      accountId,
      accountType === "ADMIN",
    );

    res.status(200).json({
      status: "success",
      data: listing,
    });
  },
);

export const updateMerchantProductHandler = catchAsync(
  async (req: Request, res: Response) => {
    const { id } = req.params;

    if (typeof id !== "string" || !id.trim()) {
      throw new AppError("Invalid merchant product ID", 400);
    }

    const merchantId = req.account!.accountId;
    const data = validateUpdateBody(req.body);

    const listing = await updateMyMerchantProduct(
      id,
      merchantId,
      data,
    );

    res.status(200).json({
      status: "success",
      data: listing,
    });
  }, 'updateMerchantProductHandler'
);

export const deleteMerchantProductHandler = catchAsync(
  async (req: Request, res: Response) => {
    const { id } = req.params;

    if (typeof id !== "string" || !id.trim()) {
      throw new AppError("Invalid merchant product ID", 400);
    }

    const merchantId = req.account!.accountId;

    await removeMyMerchantProduct(id, merchantId);

    res.status(200).json({
      status: "success",
      message: "Merchant product listing deactivated successfully",
    });
  },
);

export const getProductMerchantsHandler = catchAsync(
  async (req: Request, res: Response) => {
    const { productId } = req.params;

    if (typeof productId !== "string" || !productId.trim()) {
      throw new AppError("Invalid product ID", 400);
    }

    const listings = await listMerchantsSellingProduct(productId);

    res.status(200).json({
      status: "success",
      results: listings.length,
      data: listings,
    });
  },
);
