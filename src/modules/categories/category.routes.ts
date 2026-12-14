
import { Router } from "express";

import {
  getAllCategoriesController,
  getCategoriesByIdController,
  createCategoryController,
  updateCategoryController,
  deleteCategoryController,
} from "./category.controllers";

import { authenticate } from "../../middlewares/authenticate";
import { activityLogger } from "../../middlewares/acctivityLogger";
import { authorize } from "../../middlewares/authorize";
import { AccountType } from "../../generated/prisma/enums";

const router = Router();

// Anyone can view categories.
router.get("/", getAllCategoriesController);
router.get("/:id", getCategoriesByIdController);

// Anyone can create and update categories.
router.post("/", createCategoryController);
router.patch("/:id", updateCategoryController);

// Only Admin can deactivate categories.
router.delete(
  "/:id",
  authenticate,
  activityLogger,
  authorize(AccountType.ADMIN),
  deleteCategoryController,
);

export default router;
