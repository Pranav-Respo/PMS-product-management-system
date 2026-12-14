//what this file does
// 1. Generate an access token.
// 2. Generate a refresh token.
// 3. Verify a token.
// 4. Hash a refresh token before saving it.
import { sign, verify } from "jsonwebtoken";
import "dotenv/config";
import { AppError } from "../error-handling/app-error";
import type { AccountType } from "../../generated/prisma/client";
import bcrypt from "bcrypt";
import { createHash } from "crypto";

//fucntion to write access token generation
if (!process.env.ACCESS_TOKEN_SECRET) {
  throw new AppError("ACCESS_TOKEN_SECRET is not configured", 500);
}

const ACCESS_TOKEN_SECRET = process.env.ACCESS_TOKEN_SECRET;

if (!process.env.REFRESH_TOKEN_SECRET) {
  throw new AppError("REFRESH_TOKEN_SECRET is not configured", 500);
}
const REFRESH_TOKEN_SECRET = process.env.REFRESH_TOKEN_SECRET;
const SALT_ROUNDS = 12;
//fucntion to generate access token

export const generateAccessToken = (
  accountId: string,
  accountType: AccountType,
) => {
  return sign(
    {
      accountId,
      accountType,
    },
    ACCESS_TOKEN_SECRET,
    {
      expiresIn: "15m",
    },
  );
};

export const generateRefreshToken = (
  accountId: string,
  accountType: AccountType,
) => {
  return sign(
    {
      accountId,
      accountType,
    },
    REFRESH_TOKEN_SECRET,
    {
      expiresIn: "7d",
    },
  );
};

export const verifyToken = (token: string, secret: string) => {
  try {
    return verify(token, secret);
  } catch (error) {
    if (error instanceof Error) {
      if (error.name === "TokenExpiredError") {
        throw new AppError("Access token has expired", 401);
      }

      if (error.name === "JsonWebTokenError") {
        throw new AppError("Invalid access token", 401);
      }
    }

    throw error;
  }
};

export const hashRefreshToken = (token: string) => {
  return createHash("sha256").update(token).digest("hex");
};
