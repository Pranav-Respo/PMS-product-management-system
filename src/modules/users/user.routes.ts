import { Router } from "express";
import {
  getMyUserHandler,
  updateMyUserHandler,
  updateMyUserPasswordHandler,
  getUsersHandler,
  getUserByIdHandler,
  deactivateUserHandler,
} from "./user.controller";
import { authenticate } from "../../middlewares/authenticate";
import { authorize } from "../../middlewares/authorize";
import { AccountType } from "../../generated/prisma/client";
const router = Router();
router.use(authenticate);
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

export default router;
