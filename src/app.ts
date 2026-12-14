import express from 'express';
import { errorHandler } from './middlewares/errorHandler';
import productsRouter from './modules/Products/product.routes';
import categoryRouter from './modules/categories/category.routes'
import authRoutes from "./modules/auth/auth.routes";
import merchantRoutes from "./modules/Merchants/merchant.routes";
import userRoutes from "./modules/users/user.routes";
import orderRoutes from "./modules/orders/order.routes";
import merchantProductRoutes from "./modules/merchantProducts/merchant-product.routes";
import { requestLogger } from "./middlewares/requestLogger";

const app = express();
app.use(express.json());
app.use(requestLogger);
app.use("/api/auth", authRoutes);
app.use("/api/products",productsRouter);
app.use("/api/categories",categoryRouter);
app.use("/api/merchants", merchantRoutes);
app.use("/api/users", userRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/merchant-products", merchantProductRoutes);
//this should be added in the last after registering all reoutes
app.use(errorHandler);

export default app;