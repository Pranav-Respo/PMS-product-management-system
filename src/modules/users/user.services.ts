
import {
  getUsers,
  findUserById,
  findUserByEmail,
  updateUserById,
  deactivateUser,
  updateUserPassword,
  getUserProducts,
} from "./user.repository";

import type { TUpdateUser } from "./user.types";

import { hashedpassword } from "../../utils/Password-Maintainance/hashPassoword";
import { comparePassword } from "../../utils/Password-Maintainance/comparePassword";
import { AppError } from "../../utils/error-handling/app-error";

// List all active users
export const listUsers = async () => {
  return getUsers();
};

// Get user by ID
export const getUserById = async (id: string) => {
  const user = await findUserById(id);

  if (!user || !user.isActive) {
    throw new AppError("User not found", 404);
  }

  return user;
};

// Update user profile
export const updateExistingUser = async (
  id: string,
  data: TUpdateUser,
) => {
  await getUserById(id);

  // Check whether the new email is already being used
  if (data.email) {
    const existingUser = await findUserByEmail(data.email);

    if (existingUser && existingUser.id !== id) {
      throw new AppError("Email is already registered", 409);
    }
  }

  return updateUserById(id, data);
};

// Change user password
export const updateExistingUserPassword = async (
  id: string,
  oldPassword: string,
  newPassword: string,
) => {
  const user = await getUserById(id);

  const isPasswordValid = await comparePassword(
    oldPassword,
    user.passwordHash,
  );

  if (!isPasswordValid) {
    throw new AppError("Current password is incorrect", 401);
  }

  const newPasswordHash = await hashedpassword(newPassword);

  return updateUserPassword(id, newPasswordHash);
};

// Deactivate user (Admin operation)
export const deactivateExistingUser = async (id: string) => {
  await getUserById(id);

  return deactivateUser(id);
};


// Get products acquired by the logged-in user.
export const listMyUserProducts = async (userId: string) => {
  // Ensure the user account exists and is active.
  await getUserById(userId);

  return getUserProducts(userId);
};