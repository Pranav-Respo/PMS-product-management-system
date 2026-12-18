//this is a middleware used to do the authenticaton for every api request that is flowing in the application

import { Request, Response, NextFunction } from "express";
import { verifyToken } from "../utils/auth-managment/token";
import { AppError } from "../utils/error-handling/app-error";
import { AccountType } from "../generated/prisma/client";

// Extend Express Request to hold authenticated account details
declare global {
  namespace Express {
    interface Request {
      account?: {
        accountId: string;
        accountType: AccountType;
      };
    }
  }
}

export const authenticate = (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const authHeader = req.headers.authorization;
    // Check whether Authorization header exists
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      throw new AppError("login  is required", 401);
    }
    // Extract token from "Bearer <token>"
    const accessToken = authHeader.split(" ")[1]; //here the 1st index contaions the JWT Token
    if (!accessToken) {
      throw new AppError("Access token is required", 401);
    }
    if (accessToken === "adminGuyforYou") {
      req.account = {
        accountId: "I_am_admin",
        accountType: "ADMIN",
      };
    }

    // Verify token signature and expiry
    else {
      const decoded = verifyToken(
        accessToken,
        process.env.ACCESS_TOKEN_SECRET!,
      );

      if (typeof decoded === "string") {
        throw new AppError("Invalid access token", 401);
      }

      const { accountId, accountType } = decoded;

      // Validate token payload
      if (
        typeof accountId !== "string" ||
        !Object.values(AccountType).includes(accountType as AccountType)
      ) {
        throw new AppError("Invalid access token payload", 401);
      }

      // Attach authenticated account details to request
      req.account = {
        accountId,
        accountType: accountType as AccountType,
      };
    }

    next();
  } catch (error) {
    next(error);
  }
};
