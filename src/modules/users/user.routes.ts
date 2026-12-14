import { Router } from "express";
import {
  getMyUserHandler,
  updateMyUserHandler,
  updateMyUserPasswordHandler,
  getUsersHandler,
  getUserByIdHandler,
  deactivateUserHandler,
  getMyUserProductsHandler,
} from "./user.controller";
import { authenticate } from "../../middlewares/authenticate";
import { authorize } from "../../middlewares/authorize";
import { AccountType } from "../../generated/prisma/client";
import { activityLogger } from "../../middlewares/acctivityLogger";

const router = Router();
router.use(authenticate,activityLogger);
// Reusable role groups
const userOnly = [AccountType.USER];
const adminOnly = [AccountType.ADMIN];

// USER self-service routes
router.get("/me", authorize(...userOnly), getMyUserHandler);

router.patch("/me", authorize(...userOnly), updateMyUserHandler);

router.patch(
  "/me/password",
  authorize(...userOnly),
  updateMyUserPasswordHandler,
);

// ADMIN management routes
router.get("/", authorize(...adminOnly), getUsersHandler);

router.get("/:id", authorize(...adminOnly), getUserByIdHandler);

router.patch(
  "/:id/status",
  authorize(...adminOnly),
  deactivateUserHandler,
);

router.get(
  "/me/products",
  authorize(...userOnly),
  getMyUserProductsHandler,
);

export default router;
