import { Router } from "express";
import {
  getAllCategoriesController,
  getCategoriesByIdController,
  createCategoryController,
  updateCategoryController,
  deleteCategoryController,
} from "../categories/category.controllers";

const router = Router();
router.get("/", getAllCategoriesController);
router.get("/:id", getCategoriesByIdController);
router.post("/", createCategoryController);
router.patch("/:id", updateCategoryController);
router.delete("/:id", deleteCategoryController);

export default router;
