import { Router } from "express";
import {
  getMerchantsHandler,
  getMerchantByIdHandler,
  updateMyMerchantHandler,
  updateMyMerchantPasswordHandler,
  deleteMerchantHandler,
  getMyMerchantHandler,
} from "./merchants.handler";

import { authenticate } from "../../middlewares/authenticate";
import { authorize } from "../../middlewares/authorize";
import { AccountType } from "../../generated/prisma/client";

const router = Router();
router.use(authenticate);

const adminOnly = [AccountType.ADMIN];
const merchantOnly = [AccountType.MERCHANT];
const adminAndMerchant = [AccountType.ADMIN, AccountType.MERCHANT];

// Admin-only routes
router.get("/", authorize(...adminOnly), getMerchantsHandler);
router.delete("/:id", authorize(...adminOnly), deleteMerchantHandler);

// Admin and Merchant can access a merchant by ID.
// Ownership must be checked in the handler/service for merchants.
router.get(
  "/:id",
  authorize(...adminAndMerchant),
  getMerchantByIdHandler,
);

// Merchant self-service routes
router.get("/me", authorize(...merchantOnly), getMyMerchantHandler);
router.patch("/me", authorize(...merchantOnly), updateMyMerchantHandler);
router.patch(
  "/me/password",
  authorize(...merchantOnly),
  updateMyMerchantPasswordHandler,
);

export default router;