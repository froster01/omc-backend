import { Router, Request, Response, NextFunction } from 'express';
import { prisma } from '../config/database';
import { requireAuth } from '../middleware/auth.middleware';
import { getCurrentShift, getShiftById, invalidateCurrentShift } from '../services/shifts/current-shift.service';
import { 
  getNextShiftNumber, 
  canCloseShift, 
  validateShiftCashAmount,
  calculateCashVariance 
} from '../services/shifts/shift-rules.service';
import { summarizeShiftReport } from '../services/shifts/shift-report.service';

const router = Router();

// GET /api/shifts/current - Get current open shift
router.get('/current', requireAuth, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const shift = await getCurrentShift();

    if (!shift) {
      res.json({ shift: null });
      return;
    }

    const fullShift = await getShiftById(shift.id);
    res.json({ shift: fullShift });
  } catch (error) {
    next(error);
  }
});

// POST /api/shifts/open - Open a new shift
router.post('/open', requireAuth, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { startingCash } = req.body;

    // Validate starting cash using service
    const validatedStartingCash = validateShiftCashAmount(startingCash);

    // Check if there's already an open shift
    const existingShift = await getCurrentShift();

    if (existingShift) {
      res.status(400).json({ error: 'A shift is already open' });
      return;
    }

    // Get the next shift number using service
    const allShifts = await prisma.shift.findMany({
      select: { shiftNumber: true },
    });
    const shiftNumber = getNextShiftNumber(allShifts);

    const shift = await prisma.shift.create({
      data: {
        shiftNumber,
        status: 'OPEN',
        startingCash: validatedStartingCash.toString(),
        openedAt: new Date(),
        nextOrderNumber: 1,
      },
      include: {
        orders: true,
        cashMovements: true,
      },
    });

    // Invalidate current shift cache after opening a new shift
    invalidateCurrentShift();

    res.json({ shift });
  } catch (error) {
    next(error);
  }
});

// POST /api/shifts/close - Close current shift
router.post('/close', requireAuth, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { actualCash, note } = req.body;

    // Validate actual cash using service
    const validatedActualCash = validateShiftCashAmount(actualCash);

    const shift = await getCurrentShift();

    if (!shift) {
      res.status(400).json({ error: 'No open shift found' });
      return;
    }

    const fullShift = await getShiftById(shift.id);

    if (!fullShift) {
      res.status(400).json({ error: 'Shift not found' });
      return;
    }

    // Validate all orders are in final state using service
    if (!canCloseShift(fullShift.orders)) {
      const pendingOrders = fullShift.orders.filter(
        (order) => !['DONE', 'CANCELLED'].includes(order.status)
      );
      res.status(400).json({ 
        error: 'Cannot close shift with pending orders',
        pendingCount: pendingOrders.length,
      });
      return;
    }

    // Calculate cash variance using shift report service
    const shiftSummary = summarizeShiftReport({
      shiftId: shift.id,
      startingCash: parseFloat(shift.startingCash.toString()),
      actualCash: validatedActualCash,
      orders: fullShift.orders.map(order => ({
        shiftId: order.shiftId,
        status: order.status,
        total: parseFloat(order.total.toString()),
        cashReceived: order.cashReceived ? parseFloat(order.cashReceived.toString()) : null,
        cashChange: order.cashChange ? parseFloat(order.cashChange.toString()) : null,
        paymentType: order.paymentType,
      })),
      movements: fullShift.cashMovements.map(m => ({
        shiftId: m.shiftId,
        type: m.type,
        amount: parseFloat(m.amount.toString()),
      })),
    });

    const closedShift = await prisma.shift.update({
      where: { id: shift.id },
      data: {
        status: 'CLOSED',
        closedAt: new Date(),
        actualCash: validatedActualCash.toString(),
        cashVariance: shiftSummary.cashVariance !== null ? shiftSummary.cashVariance.toString() : null,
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

    // Invalidate cached current shift so subsequent reads reflect the closure
    invalidateCurrentShift();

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

    const shift = await getCurrentShift();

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
    const shift = await getShiftById(req.params.id);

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
