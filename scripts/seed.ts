import "dotenv/config";
import process from "node:process";
import bcrypt from "bcrypt";

import {
  PrismaClient,
  Prisma,
  OrderStatus,
} from "../src/generated/prisma/client";

import type {
  Category,
  User,
  Merchant,
  Product,
  MerchantProduct,
} from "../src/generated/prisma/client";

import { categories } from "./seed_data/categories";
import { generateUsers } from "./seed_data/users";
import { generateMerchants } from "./seed_data/merchants";
import { generateProducts } from "./seed_data/products";
import { generateMerchantProducts } from "./seed_data/merchantProduct";
import { generateOrders } from "./seed_data/order";
import { generateOrderItems } from "./seed_data/order_items";

const prisma = new PrismaClient();

type TransactionClient = Prisma.TransactionClient;

type OrderWithItems = Prisma.OrderGetPayload<{
  include: {
    orderItems: true;
  };
}>;

// ==================================================
// MAIN
// ==================================================

async function main() {
  await prisma.$connect();

  console.log("Database connected!");

  // Hash the common development password once.
  const passwordHash = await bcrypt.hash("Test@12345", 12);

  // All database operations happen in one transaction.
  await prisma.$transaction(
    async (tx) => {
      // Check whether the database already contains records.
      const [
        categoryCount,
        userCount,
        merchantCount,
        productCount,
        merchantProductCount,
        orderCount,
        orderItemCount,
        userProductCount,
        refreshTokenCount,
      ] = await Promise.all([
        tx.category.count(),
        tx.user.count(),
        tx.merchant.count(),
        tx.product.count(),
        tx.merchantProduct.count(),
        tx.order.count(),
        tx.orderItem.count(),
        tx.userProduct.count(),
        tx.refreshToken.count(),
      ]);

      const existingRecords =
        categoryCount +
        userCount +
        merchantCount +
        productCount +
        merchantProductCount +
        orderCount +
        orderItemCount +
        userProductCount +
        refreshTokenCount;

      if (existingRecords > 0) {
        throw new Error(
          "Database already contains records. Seeding aborted. Use an empty development database.",
        );
      }

      console.log("Database is empty. Starting seeding...");

      // 1. Categories
      const createdCategories = await seedCategories(tx);

      // 2. Products
      const createdProducts = await seedProducts(tx, createdCategories);

      // 3. Users
      const createdUsers = await seedUsers(tx, passwordHash);

      // 4. Merchants
      const createdMerchants = await seedMerchants(tx, passwordHash);

      // 5. Merchant Products
      const createdMerchantProducts = await seedMerchantProducts(
        tx,
        createdMerchants,
        createdProducts,
      );

      // 6. Orders and Order Items
      const createdOrders = await seedOrders(
        tx,
        createdUsers,
        createdMerchants,
        createdMerchantProducts,
      );

      // 7. User Products
      await seedUserProducts(tx, createdOrders, createdMerchantProducts);

      console.log("Initial seeding completed successfully!");
    },
    {
      maxWait: 10000,
      timeout: 120000,
    },
  );
}

// ==================================================
// CATEGORIES
// ==================================================

async function seedCategories(tx: TransactionClient): Promise<Category[]> {
  const createdCategories: Category[] = [];

  for (const category of categories) {
    const createdCategory = await tx.category.create({
      data: category,
    });

    createdCategories.push(createdCategory);
  }

  console.log(`Created ${createdCategories.length} categories`);

  return createdCategories;
}

// ==================================================
// USERS
// ==================================================

async function seedUsers(
  tx: TransactionClient,
  passwordHash: string,
): Promise<User[]> {
  const usersData = generateUsers(10);

  const createdUsers: User[] = [];

  for (const user of usersData) {
    const createdUser = await tx.user.create({
      data: {
        ...user,
        passwordHash,
      },
    });

    createdUsers.push(createdUser);
  }

  console.log(`Created ${createdUsers.length} users`);

  return createdUsers;
}

// ==================================================
// MERCHANTS
// ==================================================

async function seedMerchants(
  tx: TransactionClient,
  passwordHash: string,
): Promise<Merchant[]> {
  const merchantsData = generateMerchants(10);

  const createdMerchants: Merchant[] = [];

  for (const merchant of merchantsData) {
    const createdMerchant = await tx.merchant.create({
      data: {
        ...merchant,
        passwordHash,
      },
    });

    createdMerchants.push(createdMerchant);
  }

  console.log(`Created ${createdMerchants.length} merchants`);

  return createdMerchants;
}

// ==================================================
// PRODUCTS
// ==================================================

async function seedProducts(
  tx: TransactionClient,
  createdCategories: Category[],
): Promise<Product[]> {
  const productsData = generateProducts();

  const createdProducts: Product[] = [];

  for (const product of productsData) {
    const category = createdCategories.find(
      (category) => category.name === product.categoryName,
    );

    if (!category) {
      throw new Error(`Category not found: ${product.categoryName}`);
    }

    const createdProduct = await tx.product.create({
      data: {
        name: product.name,
        description: product.description,
        categoryId: category.id,
      },
    });

    createdProducts.push(createdProduct);
  }

  console.log(`Created ${createdProducts.length} products`);

  return createdProducts;
}

// ==================================================
// MERCHANT PRODUCTS
// ==================================================

async function seedMerchantProducts(
  tx: TransactionClient,
  createdMerchants: Merchant[],
  createdProducts: Product[],
): Promise<MerchantProduct[]> {
  const merchantProductsData = generateMerchantProducts(
    createdMerchants,
    createdProducts,
  );

  const createdMerchantProducts: MerchantProduct[] = [];

  for (const offer of merchantProductsData) {
    const createdOffer = await tx.merchantProduct.create({
      data: offer,
    });

    createdMerchantProducts.push(createdOffer);
  }

  console.log(`Created ${createdMerchantProducts.length} merchant products`);

  return createdMerchantProducts;
}

// ==================================================
// ORDERS AND ORDER ITEMS
// ==================================================

async function seedOrders(
  tx: TransactionClient,
  users: User[],
  merchants: Merchant[],
  merchantProducts: MerchantProduct[],
): Promise<OrderWithItems[]> {
  const ordersData = generateOrders(users, merchants, 30);

  // Track remaining stock for each merchant offer.
  const remainingStock = new Map<string, number>();

  for (const offer of merchantProducts) {
    remainingStock.set(offer.id, offer.stock);
  }

  const createdOrders: OrderWithItems[] = [];

  for (const orderData of ordersData) {
    // Find offers belonging to this merchant.
    const merchantOffers = merchantProducts
      .filter((offer) => offer.merchantId === orderData.merchantId)
      .map((offer) => ({
        ...offer,

        // Approved orders use remaining stock.
        // Cancelled orders use original stock for item selection.
        stock:
          orderData.status === OrderStatus.APPROVED
            ? (remainingStock.get(offer.id) ?? 0)
            : offer.stock,
      }));

    // Generate order items.
    const orderItemsData = generateOrderItems(
      merchantOffers,
      orderData.merchantId,
    );

    // Skip if no suitable offers exist.
    if (orderItemsData.length === 0) {
      continue;
    }

    // Check stock availability.
    const hasEnoughStock = orderItemsData.every((item) => {
      const offer = merchantOffers.find(
        (offer) => offer.id === item.merchantProductId,
      );

      return offer !== undefined && offer.stock >= item.quantity;
    });

    // Only approved orders require sufficient stock.
    if (orderData.status === OrderStatus.APPROVED && !hasEnoughStock) {
      continue;
    }

    // Calculate total using Decimal to avoid floating-point errors.
    const totalAmount = orderItemsData.reduce(
      (total, item) => total.plus(item.unitPrice.mul(item.quantity)),
      new Prisma.Decimal(0),
    );

    // Create order and its items together.
    const createdOrder = await tx.order.create({
      data: {
        ...orderData,
        totalAmount,

        orderItems: {
          create: orderItemsData.map(({ merchantProductId, ...item }) => item),
        },
      },
      include: {
        orderItems: true,
      },
    });

    // Deduct stock only for approved orders.
    if (orderData.status === OrderStatus.APPROVED) {
      for (const item of orderItemsData) {
        const currentStock = remainingStock.get(item.merchantProductId) ?? 0;

        remainingStock.set(
          item.merchantProductId,
          currentStock - item.quantity,
        );
      }
    }

    createdOrders.push(createdOrder);
  }

  // Persist remaining stock in PostgreSQL.
  for (const [offerId, stock] of remainingStock) {
    await tx.merchantProduct.update({
      where: {
        id: offerId,
      },
      data: {
        stock,
      },
    });
  }

  console.log(`Created ${createdOrders.length} orders`);

  return createdOrders;
}

// ==================================================
// USER PRODUCTS
// ==================================================

async function seedUserProducts(
  tx: TransactionClient,
  orders: OrderWithItems[],
  merchantProducts: MerchantProduct[],
) {
  // Map merchant-product IDs to their actual product IDs.
  const offerMap = new Map(
    merchantProducts.map((offer) => [offer.id, offer.productId]),
  );

  // Aggregate ownership by user and product.
  const ownershipMap = new Map<
    string,
    {
      userId: string;
      productId: string;
      quantity: number;
      acquiredAt: Date;
    }
  >();

  for (const order of orders) {
    // Only approved orders count as purchases.
    if (order.status !== OrderStatus.APPROVED) {
      continue;
    }

    for (const item of order.orderItems) {
      const productId = offerMap.get(item.merchantProductId);

      if (!productId) {
        throw new Error(
          `Product not found for offer: ${item.merchantProductId}`,
        );
      }

      const key = `${order.userId}:${productId}`;

      const existing = ownershipMap.get(key);

      if (existing) {
        // Aggregate quantities.
        existing.quantity += item.quantity;

        // Keep the earliest purchase date.
        if (order.createdAt < existing.acquiredAt) {
          existing.acquiredAt = order.createdAt;
        }
      } else {
        ownershipMap.set(key, {
          userId: order.userId,
          productId,
          quantity: item.quantity,
          acquiredAt: order.createdAt,
        });
      }
    }
  }

  const userProductsData = Array.from(ownershipMap.values());

  if (userProductsData.length > 0) {
    await tx.userProduct.createMany({
      data: userProductsData,
    });
  }

  console.log(`Created ${userProductsData.length} user product records`);

  return userProductsData;
}

// ==================================================
// EXECUTION
// ==================================================

main()
  .catch((error) => {
    console.error("Seeding failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
