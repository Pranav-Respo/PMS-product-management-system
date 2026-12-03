import express from 'express';
import healthRouter from './routes/health.routes';
import productRouter from './routes/product.routes';

const app = express();
app.use(express.json());
app.use(healthRouter);
app.use('/api/products', productRouter);

export default app;