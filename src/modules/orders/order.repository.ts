
import prisma from "../../config/database";
import type { Prisma } from "../../generated/prisma/client";
import type { OrderStatus } from "../../generated/prisma/client";

// Get merchant-product offers
export const findMerchantProducts = async (
  merchantId: string,
  merchantProductIds: string[],
) => {
  return prisma.merchantProduct.findMany({
    where: {
      id: { in: merchantProductIds },
      merchantId,
      isActive: true,
      product: {
        isActive: true,
        category: {
          isActive: true,
        },
      },
    },
  });
};

// Create order and its items
export const createOrder = async (
  userId: string,
  merchantId: string,
  totalAmount: Prisma.Decimal,
  items: {
    merchantProductId: string;
    quantity: number;
    unitPrice: Prisma.Decimal;
  }[],
) => {
  return prisma.$transaction(async (tx) => {
    // Deduct stock for every item
    for (const item of items) {
      const result = await tx.merchantProduct.updateMany({
        where: {
          id: item.merchantProductId,
          merchantId,
          isActive: true,
          stock: { gte: item.quantity },
        },
        data: {
          stock: { decrement: item.quantity },
        },
      });

      if (result.count !== 1) {
        throw new Error("Insufficient stock or product unavailable");
      }
    }

    // Create order and order items
    const order = await tx.order.create({
      data: {
        userId,
        merchantId,
        totalAmount,
        status: "APPROVED",
        orderItems: {
          create: items.map((item) => ({
            merchantProductId: item.merchantProductId,
            quantity: item.quantity,
            unitPrice: item.unitPrice,
          })),
        },
      },
      include: {
        orderItems: true,
      },
    });

    // Update user's acquired product quantities
    for (const item of items) {
      const merchantProduct = await tx.merchantProduct.findUniqueOrThrow({
        where: { id: item.merchantProductId },
        select: { productId: true },
      });

      await tx.userProduct.upsert({
        where: {
          userId_productId: {
            userId,
            productId: merchantProduct.productId,
          },
        },
        create: {
          userId,
          productId: merchantProduct.productId,
          quantity: item.quantity,
        },
        update: {
          quantity: { increment: item.quantity },
          acquiredAt: new Date(),
        },
      });
    }

    return order;
  });
};

// Get all orders
export const getOrders = async () => {
  return prisma.order.findMany({
    include: {
      orderItems: true,
      merchant: {
        select: { id: true, name: true, email: true },
      },
      user: {
        select: { id: true, name: true, email: true },
      },
    },
    orderBy: {
      createdAt: "desc",
    },
  });
};

// Get order by ID
export const findOrderById = async (id: string) => {
  return prisma.order.findUnique({
    where: { id },
    include: {
      orderItems: true,
      merchant: {
        select: { id: true, name: true, email: true },
      },
      user: {
        select: { id: true, name: true, email: true },
      },
    },
  });
};

// Get orders belonging to a user
export const getUserOrders = async (userId: string) => {
  return prisma.order.findMany({
    where: { userId },
    include: {
      orderItems: true,
      merchant: {
        select: { id: true, name: true },
      },
    },
    orderBy: {
      createdAt: "desc",
    },
  });
};

// Get orders belonging to a merchant
export const getMerchantOrders = async (merchantId: string) => {
  return prisma.order.findMany({
    where: { merchantId },
    include: {
      orderItems: true,
      user: {
        select: { id: true, name: true, email: true },
      },
    },
    orderBy: {
      createdAt: "desc",
    },
  });
};

// Update order status
export const cancelOrder = async (orderId: string) => {
  return prisma.$transaction(async (tx) => {
    const order = await tx.order.findUnique({
      where: { id: orderId },
      include: { orderItems: true },
    });

    if (!order) {
      throw new Error("Order not found");
    }

    if (order.status === "CANCELLED") {
      throw new Error("Order is already cancelled");
    }

    // Change order status only if it is still approved
    const result = await tx.order.updateMany({
      where: {
        id: orderId,
        status: "APPROVED",
      },
      data: {
        status: "CANCELLED",
      },
    });

    if (result.count !== 1) {
      throw new Error("Order could not be cancelled");
    }

    // Restore merchant stock and update user product quantities
    for (const item of order.orderItems) {
      const merchantProduct = await tx.merchantProduct.findUniqueOrThrow({
        where: { id: item.merchantProductId },
        select: { productId: true },
      });

      await tx.merchantProduct.update({
        where: { id: item.merchantProductId },
        data: {
          stock: { increment: item.quantity },
        },
      });

      await tx.userProduct.update({
        where: {
          userId_productId: {
            userId: order.userId,
            productId: merchantProduct.productId,
          },
        },
        data: {
          quantity: { decrement: item.quantity },
        },
      });
    }
    return order;
  });
};