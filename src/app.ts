
import express from "express";
import swaggerUi from "swagger-ui-express";
import swaggerSpec from "./config/swaggerConfig";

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

app.use(express.json());

// Request logging
app.use(requestLogger);

// General API rate limiting
app.use("/api", generalLimiter);

// Stricter rate limiting for authentication
app.use("/api/auth", authLimiter);

// API routes
app.use("/api/auth", authRoutes);
app.use("/api/products", productsRouter);
app.use("/api/categories", categoryRouter);
app.use("/api/merchants", merchantRoutes);
app.use("/api/users", userRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/merchant-products", merchantProductRoutes);

// Swagger documentation
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// Global error handler (always last)
app.use(errorHandler);

export default app;
