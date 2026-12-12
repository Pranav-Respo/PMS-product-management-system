import {
  getMerchants,
  findActiveMerchantByEmail,
  createMerchant,
  updateMerchant,
  deactivateMerchant,
} from "../Merchants/mearchants.repository";
import type { TUpdateMerchantData } from "../Merchants/merchant.types";
import { hashedpassword } from "../../utils/Password-Maintainance/hashPassoword";
import bcrypt from "bcrypt";
import { comparePassword } from "../../utils/Password-Maintainance/comparePassword";
import { verifyPassword } from "../../utils/Password-Maintainance/verifyPassword";

export const listMerchants = async () => {
  return getMerchants();
};

export const getMerchantsById = async (email: string) => {
  return findActiveMerchantByEmail(email);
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

export const updateExistingMerchantPassword = async(id:string,oldPassword:string){
    
};

export const deleteMerchant = async (id: string) => {
  return deactivateMerchant(id);
};

