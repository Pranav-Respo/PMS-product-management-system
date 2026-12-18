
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
import { activityLogger } from "../../middlewares/acctivityLogger";

const router = Router();

// Anyone can view products.
router.get("/", getProductsController);
/**
 * @swagger
 * /api/products:
 *   get:
 *     summary: Get all products
 *     tags:
 *       - Products
 *     responses:
 *       200:
 *         description: Products retrieved successfully
 *       500:
 *         description: Internal server error
 */
router.get("/:id", getProductByIdController);

// Merchants and Admins can create products.
router.post(
  "/",
  authenticate,
  activityLogger,
  authorize(AccountType.MERCHANT, AccountType.ADMIN),
  createProductController,
);

// Only Admin can update products.
router.patch(
  "/:id",
  authenticate,
  activityLogger,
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
