import prisma from "../../config/database";
import type { Prisma } from "../../generated/prisma/client";
import { AppError } from "../../utils/error-handling/app-error";

// Find an active merchant.
export const findActiveMerchant = async (merchantId: string) => {
  return prisma.merchant.findFirst({
    where: {
      id: merchantId,
      isActive: true,
    },
    select: {
      id: true,
    },
  });
};

// Find active offers belonging to an active merchant.
export const findMerchantProducts = async (
  merchantId: string,
  merchantProductIds: string[],
) => {
  return prisma.merchantProduct.findMany({
    where: {
      id: {
        in: merchantProductIds,
      },
      merchantId,
      isActive: true,
      merchant: {
        isActive: true,
      },
      product: {
        isActive: true,
        category: {
          isActive: true,
        },
      },
    },
  });
};

// Create an order, deduct stock and update UserProduct quantities.
// All operations are committed together or rolled back together.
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
    // Recheck merchant status inside the transaction.
    const merchant = await tx.merchant.findFirst({
      where: {
        id: merchantId,
        isActive: true,
      },
      select: {
        id: true,
      },
    });

    if (!merchant) {
      throw new AppError("Active merchant not found", 404);
    }

    // Deduct stock conditionally to prevent overselling.
    for (const item of items) {
      const result = await tx.merchantProduct.updateMany({
        where: {
          id: item.merchantProductId,
          merchantId,
          isActive: true,
          merchant: {
            isActive: true,
          },
          product: {
            isActive: true,
            category: {
              isActive: true,
            },
          },
          stock: {
            gte: item.quantity,
          },
        },
        data: {
          stock: {
            decrement: item.quantity,
          },
        },
      });

      if (result.count !== 1) {
        throw new AppError(
          "Insufficient stock or product is no longer available",
          409,
        );
      }
    }

    // Create the order and its items.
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
        orderItems: {
          include: {
            merchantProduct: {
              include: {
                product: {
                  select: {
                    name: true,
                  },
                },
              },
            },
          },
        },
        merchant: {
          select: {
            name: true,
          },
        },
        user: {
          select: {
            name: true,
            email: true,
          },
        },
      },
    });

    // Update the user's acquired product quantities.
    for (const item of items) {
      const merchantProduct = await tx.merchantProduct.findUniqueOrThrow({
        where: {
          id: item.merchantProductId,
        },
        select: {
          productId: true,
        },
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
          quantity: {
            increment: item.quantity,
          },
          acquiredAt: new Date(),
        },
      });
    }

    return order;
  });
};

// Get all orders.
export const getOrders = async () => {
  return prisma.order.findMany({
    include: {
      orderItems: true,
      merchant: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
      user: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
    },
    orderBy: {
      createdAt: "desc",
    },
  });
};

// Get an order by ID.
export const findOrderById = async (id: string) => {
  return prisma.order.findUnique({
    where: {
      id,
    },
    include: {
      orderItems: true,
      merchant: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
      user: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
    },
  });
};

// Get orders belonging to a user.
export const getUserOrders = async (userId: string) => {
  return prisma.order.findMany({
    where: {
      userId,
    },
    include: {
      orderItems: true,
      merchant: {
        select: {
          id: true,
          name: true,
        },
      },
    },
    orderBy: {
      createdAt: "desc",
    },
  });
};

// Get orders belonging to a merchant.
export const getMerchantOrders = async (merchantId: string) => {
  return prisma.order.findMany({
    where: {
      merchantId,
    },
    include: {
      orderItems: true,
      user: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
    },
    orderBy: {
      createdAt: "desc",
    },
  });
};

// Cancel an order, restore stock and decrement UserProduct quantities.
export const cancelOrder = async (orderId: string) => {
  return prisma.$transaction(async (tx) => {
    const order = await tx.order.findUnique({
      where: {
        id: orderId,
      },
      include: {
        orderItems: true,
      },
    });

    if (!order) {
      throw new AppError("Order not found", 404);
    }

    if (order.status !== "APPROVED") {
      throw new AppError(
        "Order is already cancelled or cannot be cancelled",
        409,
      );
    }

    // Only one concurrent cancellation can update this order.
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
      throw new AppError(
        "Order could not be cancelled because its status changed",
        409,
      );
    }

    // Restore stock and decrement the user's acquired quantities.
    for (const item of order.orderItems) {
      const merchantProduct = await tx.merchantProduct.findUnique({
        where: {
          id: item.merchantProductId,
        },
        select: {
          productId: true,
        },
      });

      if (!merchantProduct) {
        throw new AppError(
          "A product listing associated with this order could not be found",
          409,
        );
      }

      const stockResult = await tx.merchantProduct.updateMany({
        where: {
          id: item.merchantProductId,
        },
        data: {
          stock: {
            increment: item.quantity,
          },
        },
      });

      if (stockResult.count !== 1) {
        throw new AppError("Could not restore merchant stock", 409);
      }

      const userProductResult = await tx.userProduct.updateMany({
        where: {
          userId: order.userId,
          productId: merchantProduct.productId,
          quantity: {
            gte: item.quantity,
          },
        },
        data: {
          quantity: {
            decrement: item.quantity,
          },
        },
      });

      if (userProductResult.count !== 1) {
        throw new AppError(
          "User product quantity is inconsistent; cancellation was rolled back",
          409,
        );
      }
    }

    // Return the updated order, not the old pre-cancellation object.
    return tx.order.findUniqueOrThrow({
      where: {
        id: orderId,
      },
      include: {
        orderItems: true,
      },
    });
  });
};
