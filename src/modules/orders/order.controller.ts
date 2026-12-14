
import { Request, Response } from "express";
import { catchAsync } from "../../utils/error-handling/catch-async";
import { AppError } from "../../utils/error-handling/app-error";

import {
  placeOrder,
  listOrders,
  getOrderById,
  listUserOrders,
  listMerchantOrders,
  cancelExistingOrder,
} from "./order.services";

import type { TCreateOrder } from "./order.types";

const isObject = (value: unknown): value is Record<string, unknown> => {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value)
  );
};

const validateCreateOrderBody = (body: unknown): TCreateOrder => {
  if (!isObject(body)) {
    throw new AppError("Request body must be a valid object", 400);
  }

  const allowedFields = ["merchantId", "items"];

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
    typeof body.merchantId !== "string" ||
    !body.merchantId.trim()
  ) {
    throw new AppError("A valid merchantId is required", 400);
  }

  if (!Array.isArray(body.items) || body.items.length === 0) {
    throw new AppError("At least one order item is required", 400);
  }

  const items = body.items.map((item: unknown) => {
    if (!isObject(item)) {
      throw new AppError("Each order item must be a valid object", 400);
    }

    const allowedItemFields = ["merchantProductId", "quantity"];

    const unexpectedItemFields = Object.keys(item).filter(
      (field) => !allowedItemFields.includes(field),
    );

    if (unexpectedItemFields.length > 0) {
      throw new AppError(
        `Unexpected order item fields: ${unexpectedItemFields.join(", ")}`,
        400,
      );
    }

    if (
      typeof item.merchantProductId !== "string" ||
      !item.merchantProductId.trim()
    ) {
      throw new AppError("A valid merchantProductId is required", 400);
    }

    if (
      !Number.isSafeInteger(item.quantity) ||
      (item.quantity as number) <= 0
    ) {
      throw new AppError(
        "Order item quantity must be a positive integer",
        400,
      );
    }

    return {
      merchantProductId: item.merchantProductId.trim(),
      quantity: item.quantity as number,
    };
  });

  return {
    merchantId: body.merchantId.trim(),
    items,
  };
};

// USER: Place an order.
export const createOrderHandler = catchAsync(
  async (req: Request, res: Response) => {
    const userId = req.account!.accountId;
    const data = validateCreateOrderBody(req.body);

    const order = await placeOrder(userId, data);

    res.status(201).json({
      status: "success",
      data: order,
    });
  },
);

// ADMIN: Get all orders.
export const getOrdersHandler = catchAsync(
  async (req: Request, res: Response) => {
    const orders = await listOrders();

    res.status(200).json({
      status: "success",
      results: orders.length,
      data: orders,
    });
  },
);

// USER / ADMIN: Get order by ID.
export const getOrderByIdHandler = catchAsync(
  async (req: Request, res: Response) => {
    const { id } = req.params;

    if (typeof id !== "string" || !id.trim()) {
      throw new AppError("Invalid order ID", 400);
    }

    const order = await getOrderById(id);

    // Users can only view their own orders.
    if (
      req.account!.accountType === "USER" &&
      order.userId !== req.account!.accountId
    ) {
      throw new AppError("You are not authorized to view this order", 403);
    }

    res.status(200).json({
      status: "success",
      data: order,
    });
  },
);

// USER: Get logged-in user's orders.
export const getMyOrdersHandler = catchAsync(
  async (req: Request, res: Response) => {
    const userId = req.account!.accountId;
    const orders = await listUserOrders(userId);

    res.status(200).json({
      status: "success",
      results: orders.length,
      data: orders,
    });
  },
);

// MERCHANT: Get logged-in merchant's orders.
export const getMerchantOrdersHandler = catchAsync(
  async (req: Request, res: Response) => {
    const merchantId = req.account!.accountId;
    const orders = await listMerchantOrders(merchantId);

    res.status(200).json({
      status: "success",
      results: orders.length,
      data: orders,
    });
  },
);

// USER / ADMIN: Cancel order.
export const cancelOrderHandler = catchAsync(
  async (req: Request, res: Response) => {
    const { id } = req.params;

    if (typeof id !== "string" || !id.trim()) {
      throw new AppError("Invalid order ID", 400);
    }

    const { accountId, accountType } = req.account!;

    if (accountType !== "USER" && accountType !== "ADMIN") {
      throw new AppError("You are not authorized to cancel orders", 403);
    }

    const cancelledOrder = await cancelExistingOrder(
      id,
      accountId,
      accountType,
    );

    res.status(200).json({
      status: "success",
      message: "Order cancelled successfully",
      data: cancelledOrder,
    });
  },
);
