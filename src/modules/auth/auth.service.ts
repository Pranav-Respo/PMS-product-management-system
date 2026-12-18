import { hashedpassword } from "../../utils/Password-Maintainance/hashPassoword";
import { findUserByEmail, createUser } from "../users/user.repository";
import {
  findMerchantByEmail,
  createMerchant,
} from "../Merchants/mearchants.repository";
import { comparePassword } from "../../utils/Password-Maintainance/comparePassword";
import {
  verifyToken,
  generateAccessToken,
  generateRefreshToken,
  hashRefreshToken,
} from "../../utils/auth-managment/token";
import { AppError } from "../../utils/error-handling/app-error";
import { AccountType } from "../../generated/prisma/client";
import {
  findRefreshToken,
  revokeRefreshToken,
  createRefreshToken,
} from "./auth.repository";
import prisma from "../../config/database";
export const registerUser = async (
  name: string,
  email: string,
  password: string,
) => {
  //ops 1:checking wether the email exists or not
  const emailExists = await findUserByEmail(email);
  if (!emailExists) {
    const securedPassword = await hashedpassword(password);
    return createUser(name, email, securedPassword);
  }
  return null;
};

export const registerMerchant = async (
  name: string,
  email: string,
  password: string,
) => {
  //ops 1:checking wether the email exists or not
  const emailExists = await findMerchantByEmail(email);
  if (!emailExists) {
    const securedPassword = await hashedpassword(password);
    return createMerchant(name, email, securedPassword);
  }
  return null;
};

//we need to implement login serviece
export const loginUser = async (email: string, password: string) => {
  //check user exists or not
  const user = await findUserByEmail(email);
  if (!user) {
    throw new AppError("the user is non existent", 404);
  }
  if (!user.isActive) {
    throw new AppError("User account is inactive", 403);
  }
  //check the password
  const result = await comparePassword(password, user.passwordHash);
  if (!result) {
    throw new AppError("Invalid Password buddy!", 401);
  }
  //create access token and refresh token for user
  const accessToken = generateAccessToken(user.id, AccountType.USER);
  const refreshToken = generateRefreshToken(user.id, AccountType.USER);
  const hashedToken = hashRefreshToken(refreshToken);
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
  await createRefreshToken(hashedToken, user.id,null, expiresAt);
  return {
    accessToken,
    refreshToken,
  };
};

export const loginMerchant = async (email: string, password: string) => {
  //check user exists or not
  const merchant = await findMerchantByEmail(email);
  if (!merchant) {
    throw new AppError("the merchant is non existent", 404);
  }
  if (!merchant.isActive) {
    throw new AppError("merchant account is inactive", 403);
  }
  //check the password
  const result = await comparePassword(password, merchant.passwordHash);
  if (!result) {
    throw new AppError("Invalid Password buddy!", 401);
  }
  //create access token and refresh token for user
  const accessToken = generateAccessToken(merchant.id, AccountType.MERCHANT);
  const refreshToken = generateRefreshToken(merchant.id, AccountType.MERCHANT);
  const hashedToken = hashRefreshToken(refreshToken);
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
  await createRefreshToken(
    hashedToken,
    null,
    merchant.id,
    expiresAt,
  );
  return {
    accessToken,
    refreshToken,
  };
};

// export const loginAdmin = async (email: string, password: string) => {
//   const adminEmail = process.env.ADMIN_EMAIL;
//   const adminPasswordHash = process.env.ADMIN_PASSWORD_HASH;

//   if (!adminEmail || !adminPasswordHash) {
//     throw new AppError("Admin credentials are not configured", 500);
//   }
//   if (email !== adminEmail) {
//     throw new AppError("Invalid credentials", 401);
//   }
//   // console.log("Email matches:", email === adminEmail);
//   // console.log("Password received:", !!password);
//   // console.log("Hash loaded:", !!adminPasswordHash);
//   // console.log(
//   //   "Password matches:",
//   //   await comparePassword(password, adminPasswordHash),
//   // );
//   const isPasswordValid = await comparePassword(password, adminPasswordHash);

//   if (!isPasswordValid) {
//     throw new AppError("Invalid credentials", 401);
//   }
//   const accountId = "admin";
//   const accessToken = generateAccessToken(accountId, AccountType.ADMIN);
//   const refreshToken = generateRefreshToken(accountId, AccountType.ADMIN);
//   const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
//   const hashedToken = hashRefreshToken(refreshToken);
//   // await createRefreshToken(
//   //   hashedToken,
//   //   accountId,
//   //   AccountType.ADMIN,
//   //   expiresAt,
//   // );
//   return {
//     accessToken,
//     refreshToken,
//   };
// };

export const refreshSession = async (refreshToken: string) => {
  // it synchronously verifies tokenn with the help of a secret and returns a decoded info from the token
  const decoded = verifyToken(refreshToken, process.env.REFRESH_TOKEN_SECRET!);

  // from the decoded object extract the required info to pinpoint whom this request belongs to as this
  // futher helps in locating the record for updating the refresh token table
  if (typeof decoded === "string") {
    throw new AppError("Invalid refresh token", 401);
  }

  const accountId = decoded.accountId;
  const accountType = decoded.accountType;

  if (
    typeof accountId !== "string" ||
    !Object.values(AccountType).includes(accountType as AccountType)
  ) {
    throw new AppError("Invalid refresh token payload", 401);
  }

  // we then Hash the incoming refresh token to store it
  const hashedToken = hashRefreshToken(refreshToken);

  const storedToken = await findRefreshToken(hashedToken);
  // we need to verify wether the fetched record matches with tgeh given details to find legitimacy of the request
  if (!storedToken) {
    throw new AppError("Invalid refresh token", 401);
  }

  const derivedAccountType = storedToken.userId
    ? AccountType.USER
    : AccountType.MERCHANT;

  const storedAccountId = storedToken.userId ?? storedToken.merchantId;
  if (
    !storedToken ||
    storedToken.revokedAt ||
    storedToken.expiresAt <= new Date() ||
    storedAccountId !== accountId || derivedAccountType !== accountType
  ) {
    throw new AppError("Invalid or expired refresh token", 401);
  }

  // we are generationg the new replacement tokens
  const newAccessToken = generateAccessToken(accountId, accountType);
  const newRefreshToken = generateRefreshToken(accountId, accountType);

  const newHashedToken = hashRefreshToken(newRefreshToken);

  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

  // here we are using a transaction to revoke old token and create a new refresh token and store it all should
  // scucceed or fail togethrer so we are using transactions here
  await prisma.$transaction(async (tx) => {
    const revokeResult = await tx.refreshToken.updateMany({
      where: {
        id: storedToken.id,
        revokedAt: null,
        expiresAt: { gt: new Date() },
      },
      data: {
        revokedAt: new Date(),
      },
    });

    // this  updatemany fucntion reurtns a count and if count is one it means some otgher request already
    // updated the token so another api request fails this keeps duplicate requests in control
    if (revokeResult.count !== 1) {
      throw new AppError("Refresh token has already been used", 401);
    }

    await tx.refreshToken.create({
      data: {
        tokenHash: newHashedToken,
        userId:storedToken.userId,
        merchantId:storedToken.merchantId,
        expiresAt,
      },
    });
  });

  // we are returning  replacement tokens
  return {
    accessToken: newAccessToken,
    refreshToken: newRefreshToken,
  };
};

export const logout = async (refreshToken: string) => {
  let decoded;

  try {
    decoded = verifyToken(refreshToken, process.env.REFRESH_TOKEN_SECRET!);
  } catch {
    throw new AppError("Invalid or expired refresh token", 401);
  }

  if (typeof decoded === "string") {
    throw new AppError("Invalid refresh token", 401);
  }

  const hashedToken = hashRefreshToken(refreshToken);

  await revokeRefreshToken(hashedToken);

  return {
    message: "Logged out successfully",
  };
};
