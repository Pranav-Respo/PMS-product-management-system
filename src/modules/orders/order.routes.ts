
import { Router } from "express";

import {
  createOrderHandler,
  getOrdersHandler,
  getOrderByIdHandler,
  getMyOrdersHandler,
  getMerchantOrdersHandler,
  cancelOrderHandler,
} from "./order.controller";

import { authenticate } from "../../middlewares/authenticate";
import { authorize } from "../../middlewares/authorize";
import { AccountType } from "../../generated/prisma/client";
import { activityLogger } from "../../middlewares/acctivityLogger";

const router = Router();

router.use(authenticate,activityLogger);

// Role groups
const userOnly = [AccountType.USER];
const merchantOnly = [AccountType.MERCHANT];
const adminOnly = [AccountType.ADMIN];
const userAndAdmin = [AccountType.USER, AccountType.ADMIN];

// USER routes
router.post("/", authorize(...userOnly), createOrderHandler);

router.get("/me", authorize(...userOnly), getMyOrdersHandler);

// MERCHANT routes
router.get(
  "/merchant/me",
  authorize(...merchantOnly),
  getMerchantOrdersHandler,
);

// ADMIN route
router.get("/", authorize(...adminOnly), getOrdersHandler);

// USER and ADMIN routes
router.get("/:id", authorize(...userAndAdmin), getOrderByIdHandler);

router.patch(
  "/:id/cancel",
  authorize(...userAndAdmin),
  cancelOrderHandler,
);

export default router;
