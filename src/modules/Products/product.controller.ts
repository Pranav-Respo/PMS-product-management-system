import {
  listProducts,
  getProductById,
  deleteProduct,
  makeNewProduct,
  updateExistingProduct,
} from "../Products/product.service";
import { catchAsync } from "../../utils/error-handling/catch-async";
import { AppError } from "../../utils/error-handling/app-error";
import type { TUpdateProductData } from "../Products/product.types";
//what is the controller responsibilty?
// recieve http request and call appropriate serviece function and send http response

export const getProductsController = catchAsync(async (req, res, next) => {
  const products = await listProducts();
  res.status(200).json({
    status: "success",
    results: products.length,
    data: products,
  });
});

export const getProductByIdController = catchAsync<{ id: string }>(
  async (req, res, next) => {
    const product = await getProductById(req.params.id);
    if (!product) {
      throw new AppError("Product not found", 404);
    }
    res.status(200).json({
      status: "success",
      data: product,
    });
  },
);

export const createProductController = catchAsync(async (req, res, next) => {
  const { name, categoryId, description } = req.body;
  const newProduct = await makeNewProduct(name, categoryId, description);
  res.status(201).send({
    status: "success",
    data: newProduct,
  });
});

export const updateProductController = catchAsync<{ id: string }>(
  async (req, res, next) => {
    const data: TUpdateProductData = req.body;
    const id = req.params.id;
    if (Object.keys(data).length === 0) {
      throw new AppError("please provide atleast one field to update", 400);
    }
    const product = await getProductById(id);
    if (!product) {
      throw new AppError("Product with this id is not available.", 404);
    }
    const updatedProduct = await updateExistingProduct(id, data);
    res.status(200).json({
      status: "success",
      data: updatedProduct,
    });
  },
);

export const deleteProductController = catchAsync<{ id: string }>(
  async (req, res, next) => {
    const id = req.params.id;
    const product = await getProductById(id);

    if (!product) {
      throw new AppError("Product not found", 404);
    }
    const deltedProdcut = await deleteProduct(id);
    res.status(200).json({
      status: "success",
      data: deltedProdcut,
    });
  },
);
