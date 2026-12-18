import prisma from "../../config/database";
import type { AccountType } from "../../generated/prisma/client";

export const createRefreshToken = async (
  tokenHash: string,
  userId: string | null,
  merchantId: string | null,
  expiresAt: Date,
) => {
  return prisma.refreshToken.create({
    data: {
      tokenHash,
      userId,
      merchantId,
      expiresAt,
    },
  });
};

//function to find the refreshtoken

export const findRefreshToken = async (tokenHash: string) => {
  return prisma.refreshToken.findUnique({
    where: { tokenHash },
  });
};

//fucntion to revoke a refresh token

export const revokeRefreshToken = async (tokenHash: string) => {
  return prisma.refreshToken.update({
    where: { tokenHash },
    data: {
      revokedAt: new Date(),
    },
  });
};
