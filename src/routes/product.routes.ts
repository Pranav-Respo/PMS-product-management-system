import { Router } from "express";
import {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  partialUpdateProduct,
} from "../modules/products/product.controller";

const router = Router();

router.get("/", getProducts);
router.get("/:id", getProductById);
router.post("/", createProduct);
router.patch("/:id", partialUpdateProduct);
router.put("/:id", updateProduct);
router.delete("/:id", deleteProduct);

export default router;
