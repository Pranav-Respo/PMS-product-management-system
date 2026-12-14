import {
  getMerchants,
  findMerchantByEmail,
  findMerchantById,
  createMerchant,
  updateMerchant,
  deactivateMerchant,
  updateMerchantPassword,
} from "../Merchants/mearchants.repository";
import type { TUpdateMerchantData } from "../Merchants/merchant.types";
import { hashedpassword } from "../../utils/Password-Maintainance/hashPassoword";
import { comparePassword } from "../../utils/Password-Maintainance/comparePassword";
import { AppError } from "../../utils/error-handling/app-error";
export const listMerchants = async () => {
  return getMerchants();
};

export const getMerchantById = async (id: string) => {
  const merchant = await findMerchantById(id);
  if (!merchant || !merchant.isActive) {
    throw new AppError("Merchant not found error", 404);
  }
  return merchant;
};

export const getMerchantByEmail = async (email: string) => {
  return findMerchantByEmail(email);
};

export const makeNewMerchant = async (
  name: string,
  email: string,
  password: string,
) => {
  const existingMerchant = await findMerchantByEmail(email);
  if (existingMerchant) throw new AppError("Merchant already exists", 409);
  const passwordHash = await hashedpassword(password);
  return createMerchant(name, email, passwordHash);
};

// export const updateExistingMerchant = async (
//   id: string,
//   data: TUpdateMerchantData,
// ) => {
//   const existingMerchant = await getMerchantById(id);
//   return updateMerchant(id, data);
// };


export const updateExistingMerchant = async (
  id: string,
  data: TUpdateMerchantData,
) => {
  const existingMerchant = await getMerchantById(id);

  if (data.email && data.email !== existingMerchant.email) {
    const merchantWithEmail = await findMerchantByEmail(data.email);

    if (merchantWithEmail) {
      throw new AppError("Email is already registered", 409);
    }
  }

  return updateMerchant(id, data);
};


export const updateExistingMerchantPassword = async (
  id: string,
  oldPassword: string,
  newPassword: string,
) => {
  const existingMerchant = await getMerchantById(id);
  const isPasswordValid = await comparePassword(
    oldPassword,
    existingMerchant.passwordHash,
  );

  if (!isPasswordValid) {
    throw new AppError("Current password is incorrect", 401);
  }

  const newPasswordHash = await hashedpassword(newPassword);

  return updateMerchantPassword(id, newPasswordHash);
};

export const deleteMerchant = async (id: string) => {
 await getMerchantById(id);
  return deactivateMerchant(id);
};
