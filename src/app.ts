
import express from "express";
import swaggerUi from "swagger-ui-express";
import { errorHandler } from "./middlewares/errorHandler";
import { requestLogger } from "./middlewares/requestLogger";
import {
  generalLimiter,
  authLimiter,
} from "./middlewares/rateLimitter";

import productsRouter from "./modules/Products/product.routes";
import categoryRouter from "./modules/categories/category.routes";
import authRoutes from "./modules/auth/auth.routes";
import merchantRoutes from "./modules/Merchants/merchant.routes";
import userRoutes from "./modules/users/user.routes";
import orderRoutes from "./modules/orders/order.routes";
import merchantProductRoutes from "./modules/merchantProducts/merchant-product.routes";

const app = express();

// Parse incoming JSON requests
app.use(express.json());

// Request logging
app.use(requestLogger);

// General API rate limiting
app.use("/api", generalLimiter);

// Stricter rate limiting for authentication APIs
app.use("/api/auth", authLimiter);

// Register API routes
app.use("/api/auth", authRoutes);
app.use("/api/products", productsRouter);
app.use("/api/categories", categoryRouter);
app.use("/api/merchants", merchantRoutes);
app.use("/api/users", userRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/merchant-products", merchantProductRoutes);

// Global error handler (keep last)
app.use(errorHandler);

export default app;
