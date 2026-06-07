import { Router, Request, Response, NextFunction } from 'express';
import { prisma } from '../config/database';
import { requireAuth, AuthenticatedRequest } from '../middleware/auth.middleware';
import { OrderStatus } from '@prisma/client';
import { getCurrentShift } from '../services/shifts/current-shift.service';
import { serializeStaffOrderSummary } from '../services/orders/order-serialization.service';
import { validateCashPayment } from '../services/payments/cash-drawer.service';
import { getPaidOrderStatus } from '../services/orders/status-flow.service';
import { notifyOrderUpdate } from '../services/realtime/customer-sse.service';
import { getCustomerOrderDetails } from '../services/orders/customer-order.service';

const router = Router();

// GET /api/orders - Get all orders for current shift
router.get('/', requireAuth, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const shift = await getCurrentShift();

    if (!shift) {
      res.json({ orders: [] });
      return;
    }

    const orders = await prisma.order.findMany({
      where: { shiftId: shift.id },
      include: {
        items: {
          include: {
            item: true,
            variant: true,
            modifiers: {
              include: { modifier: true },
            },
          },
        },
        table: true,
        paymentType: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    res.json({ orders });
  } catch (error) {
    next(error);
  }
});

// GET /api/orders/:id - Get single order
router.get('/:id', requireAuth, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const order = await prisma.order.findUnique({
      where: { id: req.params.id },
      include: {
        items: {
          include: {
            item: true,
            variant: true,
            modifiers: {
              include: { modifier: true },
            },
          },
        },
        table: true,
        paymentType: true,
      },
    });

    if (!order) {
      res.status(404).json({ error: 'Order not found' });
      return;
    }

    res.json({ order });
  } catch (error) {
    next(error);
  }
});

// PATCH /api/orders/:id/status - Update order status
router.patch('/:id/status', requireAuth, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { status } = req.body;

    if (!status || !Object.values(OrderStatus).includes(status)) {
      res.status(400).json({ error: 'Invalid status' });
      return;
    }

    const order = await prisma.order.findUnique({
      where: { id: req.params.id },
      include: { shift: true },
    });

    if (!order) {
      res.status(404).json({ error: 'Order not found' });
      return;
    }

    if (!order.shift || order.shift.status !== 'OPEN') {
      res.status(400).json({ error: 'Cannot update order from closed shift' });
      return;
    }

    const updatedOrder = await prisma.order.update({
      where: { id: req.params.id },
      data: { status },
      include: {
        items: {
          include: {
            item: true,
            variant: true,
            modifiers: {
              include: { modifier: true },
            },
          },
        },
        table: true,
        paymentType: true,
      },
    });

    // Notify customer SSE clients about order update
    try {
      const customerOrder = await getCustomerOrderDetails(req.params.id);
      notifyOrderUpdate(req.params.id, customerOrder);
    } catch (error) {
      console.error('Error notifying customer SSE:', error);
      // Don't fail the request if SSE notification fails
    }

    res.json({ order: updatedOrder });
  } catch (error) {
    next(error);
  }
});

// POST /api/orders/:id/payment - Process payment
router.post('/:id/payment', requireAuth, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { paymentTypeId, cashReceived } = req.body;

    if (!paymentTypeId) {
      res.status(400).json({ error: 'Payment type ID is required' });
      return;
    }

    const order = await prisma.order.findUnique({
      where: { id: req.params.id },
      include: { shift: true },
    });

    if (!order) {
      res.status(404).json({ error: 'Order not found' });
      return;
    }

    if (!order.shift || order.shift.status !== 'OPEN') {
      res.status(400).json({ error: 'Cannot process payment for order from closed shift' });
      return;
    }

    const paymentType = await prisma.paymentType.findUnique({
      where: { id: paymentTypeId },
    });

    if (!paymentType || !paymentType.isActive) {
      res.status(400).json({ error: 'Invalid payment type' });
      return;
    }

    // Validate and calculate cash payment using service
    const total = parseFloat(order.total.toString());
    const { cashReceived: validatedCashReceived, cashChange } = validateCashPayment({
      paymentType,
      total,
      cashReceived,
    });

    const updatedOrder = await prisma.order.update({
      where: { id: req.params.id },
      data: {
        status: 'PAID_SYNCING',
        paymentTypeId,
        cashReceived: validatedCashReceived !== null ? validatedCashReceived.toString() : null,
        cashChange: cashChange !== null ? cashChange.toString() : null,
        paidAt: new Date(),
      },
      include: {
        items: {
          include: {
            item: true,
            variant: true,
            modifiers: {
              include: { modifier: true },
            },
          },
        },
        table: true,
        paymentType: true,
      },
    });

    // Notify customer SSE clients about payment update
    try {
      const customerOrder = await getCustomerOrderDetails(req.params.id);
      notifyOrderUpdate(req.params.id, customerOrder);
    } catch (error) {
      console.error('Error notifying customer SSE:', error);
    }

    res.json({ order: updatedOrder });
  } catch (error) {
    next(error);
  }
});

// POST /api/orders/:id/retry-receipt - Retry failed Loyverse sync
router.post('/:id/retry-receipt', requireAuth, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const order = await prisma.order.findUnique({
      where: { id: req.params.id },
    });

    if (!order) {
      res.status(404).json({ error: 'Order not found' });
      return;
    }

    if (order.status !== 'PAID_SYNC_FAILED') {
      res.status(400).json({ error: 'Order is not in failed sync state' });
      return;
    }

    // Reset to PAID_SYNCING to retry
    await prisma.order.update({
      where: { id: req.params.id },
      data: { 
        status: 'PAID_SYNCING',
        loyverseSyncError: null,
      },
    });

    res.json({ 
      success: true, 
      message: 'Receipt sync retry initiated' 
    });
  } catch (error) {
    next(error);
  }
});

export default router;
