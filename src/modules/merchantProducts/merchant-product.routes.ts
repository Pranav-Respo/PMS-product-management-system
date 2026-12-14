
import { Router } from "express";

import {
  createMerchantProductHandler,
  getMyMerchantProductsHandler,
  getMerchantProductByIdHandler,
  updateMerchantProductHandler,
  deleteMerchantProductHandler,
  getProductMerchantsHandler,
} from "./merchant-product.controller";

import { authenticate } from "../../middlewares/authenticate";
import { activityLogger } from "../../middlewares/acctivityLogger";
import { authorize } from "../../middlewares/authorize";
import { AccountType } from "../../generated/prisma/client";

const router = Router();

router.use(authenticate,activityLogger);

const merchantOnly = [AccountType.MERCHANT];
const merchantAndAdmin = [AccountType.MERCHANT, AccountType.ADMIN];

// Merchant listing management
router.post("/", authorize(...merchantOnly), createMerchantProductHandler);
router.get("/me", authorize(...merchantOnly), getMyMerchantProductsHandler);

router.patch(
  "/:id",
  authorize(...merchantOnly),
  updateMerchantProductHandler,
);

router.delete(
  "/:id",
  authorize(...merchantOnly),
  deleteMerchantProductHandler,
);

// Merchant or Admin can view a listing.
// The service enforces ownership for merchants.
router.get(
  "/:id",
  authorize(...merchantAndAdmin),
  getMerchantProductByIdHandler,
);

// Authenticated users can see active merchants selling a product.
router.get(
  "/product/:productId",
  getProductMerchantsHandler,
);

export default router;
