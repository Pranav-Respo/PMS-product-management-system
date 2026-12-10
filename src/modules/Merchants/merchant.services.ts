import {
  getMerchants,
  findMerchantById,
  createMerchant,
  updateMerchant,
  deactivateMerchant,
} from "../Merchants/mearchants.repository";
import type { TUpdateMerchantData } from "../Merchants/merchant.types";
import { hashedpassword } from "../../utils/Password-Maintainance/hashPassoword";

export const listMerchants = async () => {
  return getMerchants();
};

export const getMerchantsById = async (id: string) => {
  return findMerchantById(id);
};

export const makeNewMerchant = async (
  name: string,
  email: string,
  password: string,
) => {
  const passwordHash = await hashedpassword(password);
  return createMerchant(name, email, passwordHash);
};

export const updateExistingMerchant = async (
  id: string,
  data: TUpdateMerchantData,
) => {
  return updateMerchant(id, data);
};

export const deleteMerchant = async (id: string) => {
  return deactivateMerchant(id);
};
