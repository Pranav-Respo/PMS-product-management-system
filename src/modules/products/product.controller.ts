import { Request, Response } from "express";
import {
  getProducts as getProductServiece,
  createProduct as createProductService,
  getProductById as getProductByIdService,
    updateProduct as updateProductService,
    partialUpdateProduct as partialUpdateProductService,
    deleteProduct as deleteProductService
} from "./product.service";

export const getProducts = async (_req: Request, res: Response) => {
  //here we have written _req because we are not using req parameter
  const products = await getProductServiece();
  res.json(products);
};

//get product by id is used to get the produt with a specific id
export const getProductById = async (req: Request, res: Response) => {
  const { id } = req.params;
  const product = await getProductByIdService(String(id));
  if (!product) {
    res.status(404).json({ message: "Product not found" });
    return;
  }
  res.json({
    name: product.name,
    price: product.price,
    category: product.category,
  });
};

//create product is used to create a new product with the given name, price and category
export const createProduct = async (req: Request, res: Response) => {
  const { name, price, category } = req.body;

  const product = await createProductService({
    name,
    price,
    category,
  });

  res.status(201).json(product);
};

//update product is used to update an existing product with the given id, name, price and category
export const updateProduct = async (req: Request, res: Response) => {
  const { id } = req.params;
  const { name, price, category } = req.body;
  const product = await updateProductService(String(id), { name, price, category });
  if (!product) {
    res.status(404).json({ message: "Product not found" });
    return;
  }
  res.json(product);
};

//partial update product is used to partially update an existing product with the given id and new data
export const partialUpdateProduct = async (req: Request, res: Response) => {
  const { id } = req.params;
  const { name, price, category } = req.body;
  const product = await partialUpdateProductService(String(id),req.body);
  if (!product) {
    res.status(404).json({ message: "Product not found" });
    return;
  }
  res.json(product);
};

//delete product is used to delete an existing product with the given id
export const deleteProduct = async(req: Request, res: Response) => {
  const { id } = req.params;
  const product = await deleteProductService(String(id));
    if (!product) {
        res.status(404).json({ message: "Product not found" });
        return;
    }
    res.json({ message: "Product deleted successfully" });
};
