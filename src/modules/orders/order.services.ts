
import { Prisma } from "../../generated/prisma/client";
import addOrderPlacedEmailJob  from "../../jobs/producer/emailProducer";
import {
  findActiveMerchant,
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
import { create } from "node:vfs";

export const placeOrder = async (
  userId: string,
  data: TCreateOrder,
) => {
  if (
    !data ||
    typeof data !== "object" ||
    typeof data.merchantId !== "string" ||
    !data.merchantId.trim() ||
    !Array.isArray(data.items) ||
    data.items.length === 0
  ) {
    throw new AppError("Merchant ID and order items are required", 400);
  }

  const merchantId = data.merchantId.trim();

  for (const item of data.items) {
    if (
      !item ||
      typeof item !== "object" ||
      Array.isArray(item)
    ) {
      throw new AppError("Each order item must be a valid object", 400);
    }

    const itemFields = Object.keys(item);

    if (
      itemFields.some(
        (field) => !["merchantProductId", "quantity"].includes(field),
      )
    ) {
      throw new AppError("Unexpected fields in an order item", 400);
    }

    if (
      typeof item.merchantProductId !== "string" ||
      !item.merchantProductId.trim() ||
      !Number.isSafeInteger(item.quantity) ||
      item.quantity <= 0
    ) {
      throw new AppError("Invalid order item or quantity", 400);
    }
  }

  const merchant = await findActiveMerchant(merchantId);

  if (!merchant) {
    throw new AppError("Active merchant not found", 404);
  }

  const productIds = data.items.map(
    (item) => item.merchantProductId.trim(),
  );

  if (new Set(productIds).size !== productIds.length) {
    throw new AppError(
      "Duplicate products are not allowed in an order",
      400,
    );
  }

  const merchantProducts = await findMerchantProducts(
    merchantId,
    productIds,
  );

  if (merchantProducts.length !== data.items.length) {
    throw new AppError(
      "One or more products are unavailable for this merchant",
      404,
    );
  }

  let totalAmount = new Prisma.Decimal(0);

  const orderItems = data.items.map((item) => {
    const merchantProduct = merchantProducts.find(
      (product) => product.id === item.merchantProductId.trim(),
    );

    if (!merchantProduct) {
      throw new AppError("Merchant product not found", 404);
    }

    if (merchantProduct.stock < item.quantity) {
      throw new AppError(
        `Insufficient stock for product ${merchantProduct.productId}`,
        409,
      );
    }

    const unitPrice = merchantProduct.price;

    totalAmount = totalAmount.add(
      unitPrice.mul(item.quantity),
    );

    return {
      merchantProductId: merchantProduct.id,
      quantity: item.quantity,
      unitPrice,
    };
  });

 const order = await createOrder(
  userId,
  merchantId,
  totalAmount,
  orderItems,
);

try {
  const emailText = [
    "A new order has been successfully placed!",
    "",
    `Order ID: ${order.id}`,
    `Customer: ${order.user.name}`,
    `Customer Email: ${order.user.email}`,
    `Merchant: ${order.merchant.name}`,
    `Order Status: ${order.status}`,
    "",
    "Order Items:",
    ...order.orderItems.map(
      (item) =>
        `- ${item.merchantProduct.product.name} | Quantity: ${item.quantity} | Unit Price: ${item.unitPrice}`,
    ),
    "",
    `Total Amount: ${order.totalAmount}`,
  ].join("\n");

  await addOrderPlacedEmailJob({
    to: process.env.ORDER_NOTIFICATION_EMAIL!,
    subject: `New Order Placed - ${order.id}`,
    text: emailText,
  });

} catch (error) {
  console.error("Failed to enqueue order confirmation email:", error);
}

return order;
};

export const listOrders = async () => {
  return getOrders();
};

export const getOrderById = async (id: string) => {
  const order = await findOrderById(id);

  if (!order) {
    throw new AppError("Order not found", 404);
  }

  return order;
};

export const listUserOrders = async (userId: string) => {
  return getUserOrders(userId);
};

export const listMerchantOrders = async (merchantId: string) => {
  return getMerchantOrders(merchantId);
};

export const cancelExistingOrder = async (
  orderId: string,
  accountId: string,
  accountType: "USER" | "ADMIN",
) => {
  const order = await getOrderById(orderId);

  // Users can cancel only their own orders.
  // Admins can cancel any order.
  if (accountType === "USER" && order.userId !== accountId) {
    throw new AppError("You are not authorized to cancel this order", 403);
  }

  if (order.status === "CANCELLED") {
    throw new AppError("Order is already cancelled", 409);
  }

  return cancelOrder(orderId);
};
