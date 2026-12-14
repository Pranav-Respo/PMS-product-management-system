
import prisma from "../../config/database";
import type {
  TCreateMerchantProduct,
  TUpdateMerchantProduct,
} from "./merchant-product.types";

// Check whether the merchant account is active.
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

// Get active listings belonging to a merchant.
export const getMerchantProducts = async (merchantId: string) => {
  return prisma.merchantProduct.findMany({
    where: {
      merchantId,
      isActive: true,
      product: {
        isActive: true,
        category: {
          isActive: true,
        },
      },
    },
    include: {
      product: {
        include: {
          category: true,
        },
      },
    },
    orderBy: {
      createdAt: "desc",
    },
  });
};

// Find a listing by ID.
export const findMerchantProductById = async (id: string) => {
  return prisma.merchantProduct.findUnique({
    where: { id },
    include: {
      product: {
        include: {
          category: true,
        },
      },
      merchant: {
        select: {
          id: true,
          name: true,
        },
      },
    },
  });
};

// Find a merchant's listing for a particular product.
export const findMerchantProductByMerchantAndProduct = async (
  merchantId: string,
  productId: string,
) => {
  return prisma.merchantProduct.findUnique({
    where: {
      merchantId_productId: {
        merchantId,
        productId,
      },
    },
  });
};

// Find an active product whose category is also active.
export const findActiveProduct = async (productId: string) => {
  return prisma.product.findFirst({
    where: {
      id: productId,
      isActive: true,
      category: {
        isActive: true,
      },
    },
  });
};

// Create a merchant listing.
export const createMerchantProduct = async (
  merchantId: string,
  data: TCreateMerchantProduct,
) => {
  return prisma.merchantProduct.create({
    data: {
      merchantId,
      productId: data.productId,
      price: data.price,
      stock: data.stock,
    },
  });
};

// Update an active listing belonging to the merchant.
export const updateMerchantProduct = async (
  id: string,
  merchantId: string,
  data: TUpdateMerchantProduct,
) => {
  const result = await prisma.merchantProduct.updateMany({
    where: {
      id,
      merchantId,
      isActive: true,
    },
    data,
  });

  if (result.count !== 1) {
    return null;
  }

  return findMerchantProductById(id);
};

// Reactivate a previously deactivated listing.
// This is separate from updateMerchantProduct because that function
// deliberately updates active listings only.
export const reactivateMerchantProduct = async (
  id: string,
  merchantId: string,
  data: TUpdateMerchantProduct,
) => {
  const result = await prisma.merchantProduct.updateMany({
    where: {
      id,
      merchantId,
      isActive: false,
    },
    data: {
      ...data,
      isActive: true,
    },
  });

  if (result.count !== 1) {
    return null;
  }

  return findMerchantProductById(id);
};

// Deactivate a merchant listing.
export const deactivateMerchantProduct = async (
  id: string,
  merchantId: string,
) => {
  return prisma.merchantProduct.updateMany({
    where: {
      id,
      merchantId,
      isActive: true,
    },
    data: {
      isActive: false,
    },
  });
};

// Get active merchants currently selling a product.
export const getProductMerchants = async (productId: string) => {
  return prisma.merchantProduct.findMany({
    where: {
      productId,
      isActive: true,
      stock: {
        gt: 0,
      },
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
    select: {
      id: true,
      price: true,
      stock: true,
      merchant: {
        select: {
          id: true,
          name: true,
        },
      },
    },
    orderBy: {
      price: "asc",
    },
  });
};
