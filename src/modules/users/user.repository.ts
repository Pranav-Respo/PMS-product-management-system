
import prisma from "../../config/database";
import type { TUpdateUser } from "./user.types";

// Get all active users.
// Do not return passwordHash in the user list.
export const getUsers = async () => {
  return prisma.user.findMany({
    where: {
      isActive: true,
    },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      isActive: true,
      createdAt: true,
      updatedAt: true,
    },
    orderBy: {
      createdAt: "desc",
    },
  });
};

// Find a user by ID.
// Returns passwordHash because Auth and password operations need it.
export const findUserById = async (id: string) => {
  return prisma.user.findUnique({
    where: { id },
  });
};

// Find a user by email.
// Used by Auth and duplicate-email validation.
export const findUserByEmail = async (email: string) => {
  return prisma.user.findUnique({
    where: { email },
  });
};

// Create a user.
// Used by Auth registration.
export const createUser = async (
  name: string,
  email: string,
  passwordHash: string,
) => {
  return prisma.user.create({
    data: {
      name,
      email,
      passwordHash,
    },
  });
};

// Update user profile.
export const updateUserById = async (
  id: string,
  data: TUpdateUser,
) => {
  return prisma.user.update({
    where: { id },
    data,
  });
};

// Deactivate user.
export const deactivateUser = async (id: string) => {
  return prisma.user.update({
    where: { id },
    data: {
      isActive: false,
    },
  });
};

// Update user password.
export const updateUserPassword = async (
  id: string,
  passwordHash: string,
) => {
  return prisma.user.update({
    where: { id },
    data: {
      passwordHash,
    },
  });
};

export const getUserProducts = async (userId: string) => {
  return prisma.userProduct.findMany({
    where: {
      userId,
      quantity: {
        gt: 0,
      },
    },
    select: {
      productId: true,
      quantity: true,
      acquiredAt: true,
      product: {
        select: {
          id: true,
          name: true,
          description: true,
          category: {
            select: {
              id: true,
              name: true,
            },
          },
        },
      },
    },
    orderBy: {
      acquiredAt: "desc",
    },
  });
};