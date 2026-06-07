import { Router, Request, Response, NextFunction } from 'express';
import { prisma } from '../config/database';
import { requireAuth } from '../middleware/auth.middleware';

const router = Router();

// GET /api/payment-types - Get all active payment types
router.get('/', requireAuth, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const paymentTypes = await prisma.paymentType.findMany({
      where: { isActive: true },
      orderBy: { name: 'asc' },
    });

    res.json({ paymentTypes });
  } catch (error) {
    next(error);
  }
});

export default router;
