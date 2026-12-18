
import { Router } from "express";

import {
  registerUserController,
  registerMerchantController,
  loginUserController,
  loginMerchantController,
  // loginAdminController,
  refreshSessionController,
  logoutController,
} from "./auth.controller";

const router = Router();
router.post("/register/user", registerUserController);
router.post("/register/merchant", registerMerchantController);
router.post("/login/user", loginUserController);
router.post("/login/merchant", loginMerchantController);
// router.post("/login/admin", loginAdminController);
router.post("/refresh", refreshSessionController);
router.post("/logout", logoutController);

export default router;
