import { Router, Request, Response } from 'express';
import { requireAuth } from '../middleware/auth.middleware';
import { prisma } from '../config/database';
import { getCurrentShift } from '../services/shifts/current-shift.service';
import { serializeStaffOrderSummary } from '../services/orders/order-serialization.service';

const router = Router();

// Store active SSE connections
const activeConnections = new Set<Response>();

// GET /api/orders/stream - SSE endpoint for real-time order updates
router.get('/stream', requireAuth, async (req: Request, res: Response) => {
  // Set SSE headers
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('X-Accel-Buffering', 'no'); // Disable nginx buffering

  // Add connection to active set
  activeConnections.add(res);

  // Send initial connection message
  res.write(`data: ${JSON.stringify({ type: 'connected', timestamp: new Date().toISOString() })}\n\n`);

  // Send current orders immediately
  try {
    const shift = await getCurrentShift();

    if (shift) {
      const orders = await prisma.order.findMany({
        where: { shiftId: shift.id },
        include: {
          items: true,
          table: true,
          paymentType: true,
          _count: { select: { items: true } },
        },
        orderBy: { createdAt: 'desc' },
      });

      const serializedOrders = orders.map((order) =>
        serializeStaffOrderSummary({
          id: order.id,
          orderNumber: order.orderNumber,
          shiftOrderNumber: order.shiftOrderNumber,
          tableCode: order.tableCode,
          customerName: order.customerName,
          status: order.status,
          total: order.total,
          createdAt: order.createdAt,
          _count: { items: order._count.items },
        })
      );

      res.write(`data: ${JSON.stringify({ type: 'initial', orders: serializedOrders })}\n\n`);
    }
  } catch (error) {
    console.error('Error sending initial orders:', error);
  }

  // Keep connection alive with periodic heartbeat
  const heartbeatInterval = setInterval(() => {
    res.write(`: heartbeat\n\n`);
  }, 30000); // Every 30 seconds

  // Clean up on client disconnect
  req.on('close', () => {
    clearInterval(heartbeatInterval);
    activeConnections.delete(res);
  });
});

// Helper function to broadcast order updates to all connected clients
export function broadcastOrderUpdate(order: any) {
  const message = JSON.stringify({
    type: 'order-update',
    order,
    timestamp: new Date().toISOString(),
  });

  activeConnections.forEach((client) => {
    try {
      client.write(`data: ${message}\n\n`);
    } catch (error) {
      console.error('Error broadcasting to client:', error);
      activeConnections.delete(client);
    }
  });
}

// Helper function to broadcast order deletion
export function broadcastOrderDelete(orderId: string) {
  const message = JSON.stringify({
    type: 'order-delete',
    orderId,
    timestamp: new Date().toISOString(),
  });

  activeConnections.forEach((client) => {
    try {
      client.write(`data: ${message}\n\n`);
    } catch (error) {
      console.error('Error broadcasting to client:', error);
      activeConnections.delete(client);
    }
  });
}

export default router;
