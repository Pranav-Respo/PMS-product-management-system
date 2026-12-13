import { Request, Response, NextFunction } from "express";
import { AccountType } from "../generated/prisma/client";
import { AppError } from "../utils/error-handling/app-error";
export const authorize = (...allowedRoles: AccountType[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    // we are ensuring that  the request has passed authentication
    if (!req.account) {
      return next(new AppError("Authentication required", 401));
    }

    // theb we check whether the account has the required role
    if (!allowedRoles.includes(req.account.accountType)) {
      return next(new AppError("You are not authorized to perform this action. Resource Forbidden", 403));
    }
    // if the role is Role is allowed, continue processing otherwise it is raisning the error
    next();
  };
};
