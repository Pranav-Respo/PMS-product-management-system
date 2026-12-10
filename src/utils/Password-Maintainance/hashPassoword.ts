import bcrypt from "bcrypt";
const SALT_ROUNDS = 12;

export const hashedpassword = async (password: string) => {
  return bcrypt.hash(password, SALT_ROUNDS);
};
