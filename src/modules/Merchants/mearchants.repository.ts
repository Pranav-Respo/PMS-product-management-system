import prisma from "../../config/database";
import type { TUpdateMerchantData } from "../Merchants/merchant.types";
export const getMerchants = async () => {
  return prisma.merchant.findMany({
    where: {
      isActive: true,
    },
  });
};

export const findMerchantById = async (id: string) => {
  return prisma.merchant.findUnique({
    where: { id },
  });
};
export const findMerchantByEmail = async (email: string) => {
  return prisma.merchant.findUnique({
    where: {
      email,
    },
  });
};

export const createMerchant = async (
  name: string,
  email: string,
  passwordHash: string,
) => {
  return prisma.merchant.create({
    data: {
      name,
      email,
      passwordHash,
    },
  });
};

export const updateMerchant = async (id: string, data: TUpdateMerchantData) => {
  return prisma.merchant.update({
    where: { id },
    data,
  });
};

export const deactivateMerchant = async (id: string) => {
  return prisma.merchant.update({
    where: { id },
    data: {
      isActive: false,
    },
  });
};

export const updateMerchantPassword = async (
  id: string,
  passwordHash: string,
) => {
  return prisma.merchant.update({
    where: { id },
    data: { passwordHash },
  });
};
