import { Router, Request, Response, NextFunction } from 'express';
import { prisma } from '../config/database';
import { requireAuth } from '../middleware/auth.middleware';

const router = Router();

// GET /api/shifts/current - Get current open shift
router.get('/current', requireAuth, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const shift = await prisma.shift.findFirst({
      where: { status: 'OPEN' },
      include: {
        orders: {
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
        },
        cashMovements: true,
      },
    });

    res.json({ shift });
  } catch (error) {
    next(error);
  }
});

// POST /api/shifts/open - Open a new shift
router.post('/open', requireAuth, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { startingCash } = req.body;

    if (startingCash === undefined || startingCash < 0) {
      res.status(400).json({ error: 'Valid starting cash amount is required' });
      return;
    }

    // Check if there's already an open shift
    const existingShift = await prisma.shift.findFirst({
      where: { status: 'OPEN' },
    });

    if (existingShift) {
      res.status(400).json({ error: 'A shift is already open' });
      return;
    }

    // Get the next shift number
    const lastShift = await prisma.shift.findFirst({
      orderBy: { shiftNumber: 'desc' },
    });

    const shiftNumber = (lastShift?.shiftNumber || 0) + 1;

    const shift = await prisma.shift.create({
      data: {
        shiftNumber,
        status: 'OPEN',
        startingCash: startingCash.toString(),
        openedAt: new Date(),
        nextOrderNumber: 1,
      },
      include: {
        orders: true,
        cashMovements: true,
      },
    });

    res.json({ shift });
  } catch (error) {
    next(error);
  }
});

// POST /api/shifts/close - Close current shift
router.post('/close', requireAuth, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { actualCash, note } = req.body;

    if (actualCash === undefined || actualCash < 0) {
      res.status(400).json({ error: 'Valid actual cash amount is required' });
      return;
    }

    const shift = await prisma.shift.findFirst({
      where: { status: 'OPEN' },
      include: {
        orders: true,
      },
    });

    if (!shift) {
      res.status(400).json({ error: 'No open shift found' });
      return;
    }

    // Validate all orders are in final state
    const pendingOrders = shift.orders.filter(
      (order) => !['DONE', 'CANCELLED'].includes(order.status)
    );

    if (pendingOrders.length > 0) {
      res.status(400).json({ 
        error: 'Cannot close shift with pending orders',
        pendingCount: pendingOrders.length,
      });
      return;
    }

    // Calculate expected cash
    const cashOrders = shift.orders.filter(
      (order) => order.paymentTypeId && order.status !== 'CANCELLED'
    );

    const cashMovements = await prisma.cashMovement.findMany({
      where: { shiftId: shift.id },
    });

    const startingCash = parseFloat(shift.startingCash.toString());
    const cashFromOrders = cashOrders.reduce(
      (sum, order) => sum + parseFloat(order.total.toString()),
      0
    );
    const cashIn = cashMovements
      .filter((m) => m.type === 'CASH_IN')
      .reduce((sum, m) => sum + parseFloat(m.amount.toString()), 0);
    const cashOut = cashMovements
      .filter((m) => m.type === 'CASH_OUT')
      .reduce((sum, m) => sum + parseFloat(m.amount.toString()), 0);

    const expectedCash = startingCash + cashFromOrders + cashIn - cashOut;
    const cashVariance = actualCash - expectedCash;

    const closedShift = await prisma.shift.update({
      where: { id: shift.id },
      data: {
        status: 'CLOSED',
        closedAt: new Date(),
        actualCash: actualCash.toString(),
        cashVariance: cashVariance.toString(),
        closedNote: note || null,
      },
      include: {
        orders: {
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
        },
        cashMovements: true,
      },
    });

    res.json({ shift: closedShift });
  } catch (error) {
    next(error);
  }
});

// POST /api/shifts/cash-movements - Create cash movement
router.post('/cash-movements', requireAuth, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { type, amount, note } = req.body;

    if (!type || !['CASH_IN', 'CASH_OUT'].includes(type)) {
      res.status(400).json({ error: 'Valid cash movement type is required (CASH_IN or CASH_OUT)' });
      return;
    }

    if (amount === undefined || amount <= 0) {
      res.status(400).json({ error: 'Valid amount is required' });
      return;
    }

    const shift = await prisma.shift.findFirst({
      where: { status: 'OPEN' },
    });

    if (!shift) {
      res.status(400).json({ error: 'No open shift found' });
      return;
    }

    const cashMovement = await prisma.cashMovement.create({
      data: {
        shiftId: shift.id,
        type,
        amount: amount.toString(),
        note: note || null,
      },
    });

    res.json({ cashMovement });
  } catch (error) {
    next(error);
  }
});

// GET /api/shifts/history - Get shift history
router.get('/history', requireAuth, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const shifts = await prisma.shift.findMany({
      where: { status: 'CLOSED' },
      orderBy: { closedAt: 'desc' },
      take: 50,
      include: {
        orders: {
          include: {
            items: true,
            table: true,
            paymentType: true,
          },
        },
        cashMovements: true,
      },
    });

    res.json({ shifts });
  } catch (error) {
    next(error);
  }
});

// GET /api/shifts/:id - Get single shift by ID
router.get('/:id', requireAuth, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const shift = await prisma.shift.findUnique({
      where: { id: req.params.id },
      include: {
        orders: {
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
        },
        cashMovements: true,
      },
    });

    if (!shift) {
      res.status(404).json({ error: 'Shift not found' });
      return;
    }

    res.json({ shift });
  } catch (error) {
    next(error);
  }
});

export default router;
