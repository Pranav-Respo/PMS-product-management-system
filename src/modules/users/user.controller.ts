
import { Request, Response } from "express";
import { catchAsync } from "../../utils/error-handling/catch-async";
import { AppError } from "../../utils/error-handling/app-error";

import {
  listUsers,
  getUserById,
  updateExistingUser,
  updateExistingUserPassword,
  deactivateExistingUser,
  listMyUserProducts,
} from "./user.services";

// Get logged-in user's profile
export const getMyUserHandler = catchAsync(
  async (req: Request, res: Response) => {
    const userId = req.account!.accountId;

    const user = await getUserById(userId);

    const { passwordHash, ...userData } = user;

    res.status(200).json({
      status: "success",
      data: userData,
    });
  },
);

// Update logged-in user's profile
export const updateMyUserHandler = catchAsync(
  async (req: Request, res: Response) => {
    const userId = req.account!.accountId;
    const data = req.body;

    if (!data.name && !data.email) {
      throw new AppError("Provide name or email to update", 400);
    }

    if (
      (data.name !== undefined && typeof data.name !== "string") ||
      (data.email !== undefined && typeof data.email !== "string")
    ) {
      throw new AppError("Name and email must be strings", 400);
    }

    const allowedFields = ["name", "email"];
    const invalidFields = Object.keys(data).filter(
      (field) => !allowedFields.includes(field),
    );

    if (invalidFields.length > 0) {
      throw new AppError("Invalid fields in update request", 400);
    }

    const user = await updateExistingUser(userId, data);

    const { passwordHash, ...userData } = user;

    res.status(200).json({
      status: "success",
      data: userData,
    });
  },
);

// Change logged-in user's password
export const updateMyUserPasswordHandler = catchAsync(
  async (req: Request, res: Response) => {
    const userId = req.account!.accountId;
    const { oldPassword, newPassword } = req.body;

    if (
      typeof oldPassword !== "string" ||
      typeof newPassword !== "string" ||
      !oldPassword ||
      !newPassword
    ) {
      throw new AppError("Valid old and new passwords are required", 400);
    }

    await updateExistingUserPassword(userId, oldPassword, newPassword);

    res.status(200).json({
      status: "success",
      message: "Password updated successfully",
    });
  },
);

// Admin: Get all active users
export const getUsersHandler = catchAsync(
  async (req: Request, res: Response) => {
    const users = await listUsers();

    const safeUsers = users;

    res.status(200).json({
      status: "success",
      results: safeUsers.length,
      data: safeUsers,
    });
  },
);

// Admin: Get user by ID
export const getUserByIdHandler = catchAsync(
  async (req: Request, res: Response) => {
    const { id } = req.params;

    if (typeof id !== "string") {
      throw new AppError("Invalid user ID", 400);
    }

    const user = await getUserById(id);

    const { passwordHash, ...userData } = user;

    res.status(200).json({
      status: "success",
      data: userData,
    });
  },
);

// Admin: Deactivate user
export const deactivateUserHandler = catchAsync(
  async (req: Request, res: Response) => {
    const { id } = req.params;

    if (typeof id !== "string") {
      throw new AppError("Invalid user ID", 400);
    }

    await deactivateExistingUser(id);

    res.status(200).json({
      status: "success",
      message: "User deactivated successfully",
    });
  },
);

// Get logged-in user's acquired products.
export const getMyUserProductsHandler = catchAsync(
  async (req: Request, res: Response) => {
    const userId = req.account!.accountId;

    const products = await listMyUserProducts(userId);

    res.status(200).json({
      status: "success",
      results: products.length,
      data: products,
    });
  },
);