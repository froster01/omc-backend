import express, { Express } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';

import authRoutes from './routes/auth.routes';
import customerRoutes from './routes/customer.routes';
import ordersRoutes from './routes/orders.routes';
import ordersSseRoutes from './routes/orders-sse.routes';
import shiftsRoutes from './routes/shifts.routes';
import paymentTypesRoutes from './routes/payment-types.routes';
import tablesRoutes from './routes/tables.routes';
import categoriesRoutes from './routes/categories.routes';
import loyverseRoutes from './routes/loyverse.routes';
import { errorHandler } from './middleware/error.middleware';

// Load environment variables
dotenv.config();

const app: Express = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(helmet());
app.use(cors({
  origin: [
    process.env.CUSTOMER_FRONTEND_URL || 'http://localhost:3000',
    ...(process.env.ALLOWED_ORIGINS?.split(',').filter(Boolean) || []),
  ],
  credentials: true,
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    timestamp: new Date().toISOString(),
    service: 'omc-backend'
  });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/customer', customerRoutes); // Customer endpoints (public)
app.use('/api/orders', ordersRoutes);
app.use('/api/orders', ordersSseRoutes); // SSE endpoint
app.use('/api/shifts', shiftsRoutes);
app.use('/api/payment-types', paymentTypesRoutes);
app.use('/api/tables', tablesRoutes);
app.use('/api/categories', categoriesRoutes);
app.use('/api/loyverse', loyverseRoutes);

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Not found' });
});

// Error handler (must be last)
app.use(errorHandler);

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`📊 Health check: http://localhost:${PORT}/health`);
  console.log(`🔐 API base URL: http://localhost:${PORT}/api`);
});

export default app;
