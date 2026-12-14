import { Request, Response } from "express";
import { catchAsync } from "../../utils/error-handling/catch-async";
import {
  listMerchants,
  getMerchantById,
  makeNewMerchant,
  updateExistingMerchant,
  updateExistingMerchantPassword,
  deleteMerchant,
} from "./merchant.services";
import { AppError } from "../../utils/error-handling/app-error";

export const getMerchantsHandler = catchAsync(
  async (req: Request, res: Response) => {
    const merchants = await listMerchants();

    res.status(200).json({
      status: "success",
      data: merchants,
    });
  },
);

export const getMerchantByIdHandler = catchAsync(
  async (req: Request, res: Response) => {
    const { id } = req.params;
    if (typeof id !== "string") {
      throw new AppError("Invalid merchant ID", 400);
    }
    const merchant = await getMerchantById(id);
    const { passwordHash, ...merchantData } = merchant;
    res.status(200).json({
      status: "success",
      data: merchantData,
    });
  },
);

export const createMerchantHandler = catchAsync(
  async (req: Request, res: Response) => {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      throw new AppError("Name, email and password are required", 400);
    }

    const merchant = await makeNewMerchant(name, email, password);

    const { passwordHash, ...merchantData } = merchant;

    res.status(201).json({
      status: "success",
      data: merchantData,
    });
  },
);

export const updateMerchantHandler = catchAsync(
  async (req: Request, res: Response) => {
    const { id } = req.params;
    if (typeof id !== "string") throw new AppError("Invalid merchant ID", 400);
    const { name, email } = req.body;

    if (name === undefined && email === undefined) {
      throw new AppError("Provide name or email to update", 400);
    }

    if (
      (name !== undefined && (typeof name !== "string" || !name.trim())) ||
      (email !== undefined && (typeof email !== "string" || !email.trim()))
    ) {
      throw new AppError("Name and email must be non-empty strings", 400);
    }

    const data = {
      ...(name !== undefined && { name: name.trim() }),
      ...(email !== undefined && { email: email.trim() }),
    };
    const merchant = await updateExistingMerchant(id, data);

    const { passwordHash, ...merchantData } = merchant;

    res.status(200).json({
      status: "success",
      data: merchantData,
    });
  },
);

export const updateMerchantPasswordHandler = catchAsync(
  async (req: Request, res: Response) => {
    const { id } = req.params;
    if (typeof id !== "string") throw new AppError("Invalid merchant ID", 400);
    const { oldPassword, newPassword } = req.body;

    if (!oldPassword || !newPassword) {
      throw new AppError("Old and new passwords are required", 400);
    }

    await updateExistingMerchantPassword(id, oldPassword, newPassword);

    res.status(200).json({
      status: "success",
      message: "Password updated successfully",
    });
  },
);

export const deleteMerchantHandler = catchAsync(
  async (req: Request, res: Response) => {
    const { id } = req.params;
    if (typeof id !== "string") throw new AppError("Invalid merchant ID", 400);
    await deleteMerchant(id);
    res.status(200).json({
      status: "success",
      message: "Merchant deactivated successfully",
    });
  },
);

export const getMyMerchantHandler = catchAsync(
  async (req: Request, res: Response) => {
    const merchantId = req.account!.accountId;
    const merchant = await getMerchantById(merchantId);

    const { passwordHash, ...merchantData } = merchant;

    res.status(200).json({
      status: "success",
      data: merchantData,
    });
  },
);

export const updateMyMerchantHandler = catchAsync(
  async (req: Request, res: Response) => {
    const merchantId = req.account!.accountId;
    const { name, email } = req.body;

    if (name === undefined && email === undefined) {
      throw new AppError("Provide name or email to update", 400);
    }

    if (
      (name !== undefined && (typeof name !== "string" || !name.trim())) ||
      (email !== undefined && (typeof email !== "string" || !email.trim()))
    ) {
      throw new AppError("Name and email must be non-empty strings", 400);
    }

    const data = {
      ...(name !== undefined && { name: name.trim() }),
      ...(email !== undefined && { email: email.trim() }),
    };

    const merchant = await updateExistingMerchant(merchantId, data);

    const { passwordHash, ...merchantData } = merchant;

    res.status(200).json({
      status: "success",
      data: merchantData,
    });
  },
);

export const updateMyMerchantPasswordHandler = catchAsync(
  async (req: Request, res: Response) => {
    const merchantId = req.account!.accountId;
    const { oldPassword, newPassword } = req.body;

    if (!oldPassword || !newPassword) {
      throw new AppError("Old and new passwords are required", 400);
    }

    await updateExistingMerchantPassword(merchantId, oldPassword, newPassword);

    res.status(200).json({
      status: "success",
      message: "Password updated successfully",
    });
  },
);
