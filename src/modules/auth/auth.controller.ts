import { Request, Response } from "express";
import { catchAsync } from "../../utils/error-handling/catch-async";
import { AppError } from "../../utils/error-handling/app-error";
import {
  registerUser,
  registerMerchant,
  loginUser,
  loginMerchant,
  refreshSession,
  logout,
} from "./auth.service";

export const registerUserController = catchAsync(
  async (req: Request, res: Response) => {
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
      throw new AppError(
        "Name, email and password all the fields are required",
        400,
      );
    }
    const user = await registerUser(name, email, password);
    if (!user) {
      console.log('here3');
      throw new AppError("User with this email already exists", 409);
    }
    console.log('here2');
    const { passwordHash, ...userData } = user;
    res.status(201).json({
      message: "User registered successfully",
      data: userData,
    });
  },
);

export const registerMerchantController = catchAsync(
  async (req: Request, res: Response) => {
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
      throw new AppError(
        "Name, email and password all fields are required",
        400,
      );
    }
    const merchant = await registerMerchant(name, email, password);
    if (!merchant) {
      throw new AppError("Merchant with this email already exists", 409);
    }
    const { passwordHash, ...merchantData } = merchant;
    res.status(201).json({
      message: "Merchant registered successfully",
      data: merchantData,
    });
  },
);

export const loginUserController = catchAsync(
  async (req: Request, res: Response) => {
    const { email, password } = req.body;
    if (!email || !password) {
      throw new AppError("Email and password are required", 400);
    }
    const tokens = await loginUser(email, password);
    res.status(200).json({
      message: "User login successful",
      data: tokens,
    });
  },
);

export const loginMerchantController = catchAsync(
  async (req: Request, res: Response) => {
    const { email, password } = req.body;
    if (!email || !password) {
      throw new AppError("Email and password are required", 400);
    }
    const tokens = await loginMerchant(email, password);
    res.status(200).json({
      message: "Merchant login successful",
      data: tokens,
    });
  },
);

// export const loginAdminController = catchAsync(
//   async (req: Request, res: Response) => {
//     const { email, password } = req.body;
//     if (!email || !password) {
//       throw new AppError("Email and password are required", 400);
//     }
//     const tokens = await loginAdmin(email, password);
//     res.status(200).json({
//       message: "Admin login successful",
//       data: tokens,
//     });
//   },
// );

export const refreshSessionController = catchAsync(
  async (req: Request, res: Response) => {
    const { refreshToken } = req.body;
    if (!refreshToken) {
      throw new AppError("Refresh token is required", 400);
    }
    const tokens = await refreshSession(refreshToken);
    res.status(200).json({
      message: "Session refreshed successfully",
      data: tokens,
    });
  },
);

export const logoutController = catchAsync(
  async (req: Request, res: Response) => {
    const { refreshToken } = req.body;
    if (!refreshToken) {
      throw new AppError("Refresh token is required", 400);
    }
    const result = await logout(refreshToken);
    res.status(200).json(result);
  },
);
