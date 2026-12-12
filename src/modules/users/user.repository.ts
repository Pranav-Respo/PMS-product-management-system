import prisma from "../../config/database";
import type { TUpdateUser } from "../users/user.types";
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

export const findUserByEmail = async (email: string) => {
  return prisma.user.findUnique({
    where: {
      email: email,
    },
  });
};

export const updateUserByEmail = async (email: string, data: TUpdateUser) => {
  return prisma.user.update({
    where: { email },
    data,
  });
};

export const deactivateUser = async (email: string) => {
  return prisma.user.update({
    where: { email },
    data: {
      isActive: false,
    },
  });
};
