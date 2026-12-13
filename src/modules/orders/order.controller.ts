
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

// USER: Place an order
export const createOrderHandler = catchAsync(
  async (req: Request, res: Response) => {
    const userId = req.account!.accountId;
    const { merchantId, items } = req.body;

    if (!merchantId || !items) {
      throw new AppError("Merchant ID and order items are required", 400);
    }

    const order = await placeOrder(userId, { merchantId, items });

    res.status(201).json({
      status: "success",
      data: order,
    });
  },
);

// ADMIN: Get all orders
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

// USER / ADMIN: Get order by ID
export const getOrderByIdHandler = catchAsync(
  async (req: Request, res: Response) => {
    const { id } = req.params;

    if (typeof id !== "string") {
      throw new AppError("Invalid order ID", 400);
    }

    const order = await getOrderById(id);

    // Users can only view their own orders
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

// USER: Get logged-in user's orders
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

// MERCHANT: Get logged-in merchant's orders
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

// USER / ADMIN: Cancel order
export const cancelOrderHandler = catchAsync(
  async (req: Request, res: Response) => {
    const { id } = req.params;

    if (typeof id !== "string") {
      throw new AppError("Invalid order ID", 400);
    }

    const { accountId, accountType } = req.account!;

    if (accountType !== "USER" && accountType !== "ADMIN") {
      throw new AppError("You are not authorized to cancel orders", 403);
    }

    await cancelExistingOrder(id, accountId, accountType);

    res.status(200).json({
      status: "success",
      message: "Order cancelled successfully",
    });
  },
);
