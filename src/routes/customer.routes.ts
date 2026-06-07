import { Router, Request, Response, NextFunction } from 'express';
import { getCustomerMenu } from '../services/menu/customer-menu.service';
import {
  createCustomerOrder,
  getCustomerOrderDetails,
  getCustomerOrderStatus,
} from '../services/orders/customer-order.service';
import {
  subscribeToOrder,
  unsubscribeFromOrder,
  sendHeartbeat,
} from '../services/realtime/customer-sse.service';

const router = Router();

// GET /api/customer/menu - Get menu with table validation
router.get('/menu', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const tableCode = req.query.tableCode as string;

    if (!tableCode) {
      res.status(400).json({ error: 'Table code is required' });
      return;
    }

    const menuData = await getCustomerMenu(tableCode);
    res.json(menuData);
  } catch (error) {
    if (error instanceof Error) {
      if (error.message === 'Table not found') {
        res.status(404).json({ error: error.message });
        return;
      }
      if (error.message === 'Table is not active') {
        res.status(400).json({ error: error.message });
        return;
      }
    }
    next(error);
  }
});

// POST /api/customer/orders - Submit customer order
router.post('/orders', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { tableCode, customerName, items } = req.body;

    if (!tableCode || !customerName || !items) {
      res.status(400).json({ error: 'Missing required fields: tableCode, customerName, items' });
      return;
    }

    const result = await createCustomerOrder({
      tableCode,
      customerName,
      items,
    });

    res.status(201).json(result);
  } catch (error) {
    if (error instanceof Error) {
      // Handle validation errors
      if (
        error.message.includes('required') ||
        error.message.includes('not found') ||
        error.message.includes('not active') ||
        error.message.includes('not available') ||
        error.message.includes('No open shift')
      ) {
        res.status(400).json({ error: error.message });
        return;
      }
    }
    next(error);
  }
});

// GET /api/customer/orders/:orderId - Get order details
router.get('/orders/:orderId', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { orderId } = req.params;

    const order = await getCustomerOrderDetails(orderId);
    res.json(order);
  } catch (error) {
    if (error instanceof Error && error.message === 'Order not found') {
      res.status(404).json({ error: error.message });
      return;
    }
    next(error);
  }
});

// GET /api/customer/orders/:orderId/status - Get order status (lightweight)
router.get('/orders/:orderId/status', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { orderId } = req.params;

    const status = await getCustomerOrderStatus(orderId);
    res.json(status);
  } catch (error) {
    if (error instanceof Error && error.message === 'Order not found') {
      res.status(404).json({ error: error.message });
      return;
    }
    next(error);
  }
});

// GET /api/customer/orders/:orderId/stream - SSE endpoint for real-time tracking
router.get('/orders/:orderId/stream', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { orderId } = req.params;

    // Verify order exists before setting up SSE
    const order = await getCustomerOrderDetails(orderId);

    // Set SSE headers
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('X-Accel-Buffering', 'no'); // Disable nginx buffering

    // Send initial connection message
    res.write(`data: ${JSON.stringify({ type: 'connected', timestamp: new Date().toISOString() })}\n\n`);

    // Send initial order state
    res.write(`data: ${JSON.stringify({ 
      type: 'initial', 
      order,
      timestamp: new Date().toISOString() 
    })}\n\n`);

    // Subscribe to order updates
    subscribeToOrder(orderId, res);

    // Send heartbeat every 30 seconds to keep connection alive
    const heartbeatInterval = setInterval(() => {
      sendHeartbeat(res);
    }, 30000);

    // Clean up on client disconnect
    req.on('close', () => {
      clearInterval(heartbeatInterval);
      unsubscribeFromOrder(orderId, res);
      console.log(`[SSE] Client disconnected from order ${orderId}`);
    });
  } catch (error) {
    if (error instanceof Error && error.message === 'Order not found') {
      res.status(404).json({ error: error.message });
      return;
    }
    next(error);
  }
});

export default router;
