
import { Router } from "express";

import {
  getProductsController,
  getProductByIdController,
  createProductController,
  updateProductController,
  deleteProductController,
} from "./product.controller";

import { authenticate } from "../../middlewares/authenticate";
import { authorize } from "../../middlewares/authorize";
import { AccountType } from "../../generated/prisma/enums";

const router = Router();

// Anyone can view products.
router.get("/", getProductsController);
router.get("/:id", getProductByIdController);

// Merchants and Admins can create products.
router.post(
  "/",
  authenticate,
  authorize(AccountType.MERCHANT, AccountType.ADMIN),
  createProductController,
);

// Only Admin can update products.
router.patch(
  "/:id",
  authenticate,
  authorize(AccountType.ADMIN),
  updateProductController,
);

// Only Admin can deactivate products.
router.delete(
  "/:id",
  authenticate,
  authorize(AccountType.ADMIN),
  deleteProductController,
);

export default router;
