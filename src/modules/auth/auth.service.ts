import { hashedpassword } from "../../utils/Password-Maintainance/hashPassoword";
import { findUserByEmail, createUser } from "../users/user.repository";
import {
  findMerchantByEmail,
  createMerchant,
} from "../Merchants/mearchants.repository";
import { comparePassword } from "../../utils/Password-Maintainance/comparePassword";
import {
  generateAccessToken,
  generateRefreshToken,
  hashRefreshToken,
} from "../../utils/auth-managment/token";
import { AppError } from "../../utils/error-handling/app-error";
import { AccountType } from "../../generated/prisma/client";
import { verifyToken } from "../../utils/auth-managment/token";
import {
  findRefreshToken,
  revokeRefreshToken,
  createRefreshToken,
} from "./auth.repository";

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
  await createRefreshToken(hashedToken, user.id, AccountType.USER, expiresAt);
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
    merchant.id,
    AccountType.MERCHANT,
    expiresAt,
  );
  return {
    accessToken,
    refreshToken,
  };
};

export const loginAdmin = async (email: string, password: string) => {
  const adminEmail = process.env.ADMIN_EMAIL;
  const adminPasswordHash = process.env.ADMIN_PASSWORD_HASH;

  if (!adminEmail || !adminPasswordHash) {
    throw new AppError("Admin credentials are not configured", 500);
  }
  if (email !== adminEmail) {
    throw new AppError("Invalid credentials", 401);
  }
  const isPasswordValid = await comparePassword(password, adminPasswordHash);

  if (!isPasswordValid) {
    throw new AppError("Invalid credentials", 401);
  }
  const accountId = "admin";
  const accessToken = generateAccessToken(accountId, AccountType.ADMIN);
  const refreshToken = generateRefreshToken(accountId, AccountType.ADMIN);
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
  const hashedToken = hashRefreshToken(refreshToken);
  await createRefreshToken(
    hashedToken,
    accountId,
    AccountType.ADMIN,
    expiresAt,
  );
  return {
    accessToken,
    refreshToken,
  };
};

export const refreshSession = async (refreshToken:string) => {
  const decoded = verifyToken(
    refreshToken,
    process.env.REFRESH_TOKEN_SECRET!,
  )
  
}