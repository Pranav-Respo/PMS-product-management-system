//this code should just verify teh password with the orignal password
//this fucntion takes user old passwrd as input and compares it with the old user password he has in database

import { comparePassword } from "./comparePassword";

//returns a boolean
export const verifyPassword = async (
  given_passwordHash: string,
  original_passwordHash: string,
): Promise<boolean> => {
  return comparePassword(given_passwordHash, original_passwordHash);
};
