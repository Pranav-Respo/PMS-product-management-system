
import { Prisma } from "../../generated/prisma/client";
import {
  findMerchantProducts,
  createOrder,
  getOrders,
  findOrderById,
  getUserOrders,
  getMerchantOrders,
  cancelOrder,
} from "./order.repository";

import type { TCreateOrder } from "./order.types";
import { AppError } from "../../utils/error-handling/app-error";

// Create a new order
export const placeOrder = async (
  userId: string,
  data: TCreateOrder,
) => {
  const { merchantId, items } = data;

  if (!merchantId || !Array.isArray(items) || items.length === 0) {
    throw new AppError("Merchant ID and order items are required", 400);
  }

  // Validate each item
  for (const item of items) {
    if (
      typeof item.merchantProductId !== "string" ||
      !Number.isInteger(item.quantity) ||
      item.quantity <= 0
    ) {
      throw new AppError("Invalid order item or quantity", 400);
    }
  }

  // Reject duplicate merchant-product entries
  const productIds = items.map((item) => item.merchantProductId);

  if (new Set(productIds).size !== productIds.length) {
    throw new AppError("Duplicate products are not allowed in an order", 400);
  }

  // Fetch product offers from database
  const merchantProducts = await findMerchantProducts(
    merchantId,
    productIds,
  );

  if (merchantProducts.length !== items.length) {
    throw new AppError(
      "One or more products are unavailable for this merchant",
      404,
    );
  }

  // Calculate total using database prices
  let totalAmount = new Prisma.Decimal(0);

  const orderItems = items.map((item) => {
    const merchantProduct = merchantProducts.find(
      (product) => product.id === item.merchantProductId,
    );

    if (!merchantProduct) {
      throw new AppError("Merchant product not found", 404);
    }

    if (merchantProduct.stock < item.quantity) {
      throw new AppError(
        `Insufficient stock for product ${merchantProduct.productId}`,
        400,
      );
    }

    const unitPrice = merchantProduct.price;

    totalAmount = totalAmount.add(
      unitPrice.mul(item.quantity),
    );

    return {
      merchantProductId: item.merchantProductId,
      quantity: item.quantity,
      unitPrice,
    };
  });

  try {
    return await createOrder(
      userId,
      merchantId,
      totalAmount,
      orderItems,
    );
  } catch (error) {
    if (error instanceof Error) {
      throw new AppError(error.message, 409);
    }
    throw error;
  }
};

// Get all orders (Admin)
export const listOrders = async () => {
  return getOrders();
};

// Get order by ID
export const getOrderById = async (id: string) => {
  const order = await findOrderById(id);

  if (!order) {
    throw new AppError("Order not found", 404);
  }

  return order;
};

// Get user's own orders
export const listUserOrders = async (userId: string) => {
  return getUserOrders(userId);
};

// Get merchant's own orders
export const listMerchantOrders = async (merchantId: string) => {
  return getMerchantOrders(merchantId);
};

// Cancel order
export const cancelExistingOrder = async (
  orderId: string,
  accountId: string,
  accountType: "USER" | "ADMIN",
) => {
  const order = await getOrderById(orderId);

  // Users can cancel only their own orders
  if (accountType === "USER" && order.userId !== accountId) {
    throw new AppError("You are not authorized to cancel this order", 403);
  }

  if (order.status === "CANCELLED") {
    throw new AppError("Order is already cancelled", 409);
  }

  try {
    return await cancelOrder(orderId);
  } catch (error) {
    if (error instanceof Error) {
      throw new AppError(error.message, 409);
    }
    throw error;
  }
};
