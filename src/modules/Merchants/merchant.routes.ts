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
import { activityLogger } from "../../middlewares/acctivityLogger";

const router = Router();

router.use(authenticate,activityLogger);

const adminOnly = [AccountType.ADMIN];
const merchantOnly = [AccountType.MERCHANT];

// Merchant self-service routes
router.get("/me", authorize(...merchantOnly), getMyMerchantHandler);
router.patch("/me", authorize(...merchantOnly), updateMyMerchantHandler);
router.patch(
  "/me/password",
  authorize(...merchantOnly),
  updateMyMerchantPasswordHandler,
);

// Admin-only routes
router.get("/", authorize(...adminOnly), getMerchantsHandler);
router.get("/:id", authorize(...adminOnly), getMerchantByIdHandler);
router.delete("/:id", authorize(...adminOnly), deleteMerchantHandler);



export default router;

//changes did:
// 1. Removed adminAndMerchant.
// 2. Made GET /:id admin-only.
// 3. Kept merchant self-service routes restricted to merchants.
// 4. Kept merchant deactivation admin-only.