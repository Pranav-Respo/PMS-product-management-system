
import prisma from "../../config/database";
import type { TUpdateUser } from "./user.types";

// Get all active users
export const getUsers = async () => {
  return prisma.user.findMany({
    where: {
      isActive: true,
    },
  });
};

// Find user by ID
export const findUserById = async (id: string) => {
  return prisma.user.findUnique({
    where: {
      id,
    },
  });
};

// Find user by email (used by authentication)
export const findUserByEmail = async (email: string) => {
  return prisma.user.findUnique({
    where: {
      email,
    },
  });
};

// Create a new user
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

// Update user details by ID
export const updateUserById = async (
  id: string,
  data: TUpdateUser,
) => {
  return prisma.user.update({
    where: {
      id,
    },
    data,
  });
};

// Deactivate user (soft delete)
export const deactivateUser = async (id: string) => {
  return prisma.user.update({
    where: {
      id,
    },
    data: {
      isActive: false,
    },
  });
};

// Update user password
export const updateUserPassword = async (
  id: string,
  passwordHash: string,
) => {
  return prisma.user.update({
    where: {
      id,
    },
    data: {
      passwordHash,
    },
  });
};
