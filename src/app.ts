import express from 'express';
import { errorHandler } from './middlewares/errorHandler';
import productsRouter from './modules/Products/product.routes';
import categoryRouter from './modules/categories/category.routes'
import authRoutes from "./modules/auth/auth.routes";

const app = express();
app.use(express.json());
app.use("/api/auth", authRoutes);
app.use("/api/products",productsRouter);
app.use("/api/categories",categoryRouter);
//this should be added in the last after registering all reoutes
app.use(errorHandler);

export default app;