//this tells us whihc controller to fire depending on the request we got
import { Router } from "express";
import {
  getProductsController,
  getProductByIdController,
  createProductController,
  updateProductController,
  deleteProductController,
} from "../Products/product.controller";
const router = Router();
router.get("/", getProductsController);
router.get("/:id", getProductByIdController);
router.post("/", createProductController);
router.patch("/:id", updateProductController);
router.delete("/:id", deleteProductController);

export default router;
