//this file contians hte database queries realted to product api

// so the product API responsibilities are:

// Operation	        Who can do it?

// List products	    Public visitors and authenticated users
// Get product by ID	Public visitors and authenticated users
// Create product	    Merchants and admin
// Update product	    Admin only
// Deactivate product	Admin only

//fucntion to fetch all active prdcuts from the database
//fuction to fetch a product by its id
//function to insert a product into the database
//fcuntion to update the selected products fields

import prisma from "../../config/database";
import type { TUpdateProductData } from "./product.types";

export const getProducts = async () => {
  return prisma.product.findMany({
    where: {
      isActive: true,
    },
  });
};

export const findProductById = async (id: string) => {
  return prisma.product.findUnique({
    where: {
      id: id,
    },
  });
};

export const createProduct = async (
  name: string,
  categoryId: string,
  description?: string,
) => {
  return prisma.product.create({
    data: {
      name,
      categoryId,
      description,
    },
  });
};

export const updateProduct = async (id: string, data: TUpdateProductData) => {
  return prisma.product.update({
    where: { id },
    data,
  });
};

export const deactivateProduct = async (productId: string) => {
  return prisma.product.update({
    where: { id: productId },
    data: {
      isActive: false,
    },
  });
};
