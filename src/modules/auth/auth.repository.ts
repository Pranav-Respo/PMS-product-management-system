import prisma from "../../config/database";
import type { AccountType } from "../../generated/prisma/client";

export const createRefreshToken = async (
  tokenHash: string,
  accountId: string,
  accountType: AccountType,
  expiresAt: Date,
) => {
  return prisma.refreshToken.create({
    data: {
      tokenHash,
      accountId,
      accountType,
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
