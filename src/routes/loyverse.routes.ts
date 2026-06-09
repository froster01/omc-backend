import { Router, Request, Response, NextFunction } from 'express';
import { requireAuth } from '../middleware/auth.middleware';
import { prisma } from '../config/database';
import { syncFullMenu } from '../services/loyverse/menu-sync.service';
import { syncPaymentTypes } from '../services/loyverse/payment-sync.service';

const router = Router();

const markSynced = (type: 'menu' | 'payments') => {
  return prisma.loyverseSyncMetadata.upsert({
    where: { type },
    create: { type, lastSyncedAt: new Date() },
    update: { lastSyncedAt: new Date() },
  });
};

// GET /api/loyverse/sync-status - Get Loyverse sync metadata
router.get(
  '/sync-status',
  requireAuth,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const metadata = await prisma.loyverseSyncMetadata.findMany();
      const menu = metadata.find((entry) => entry.type === 'menu');
      const payments = metadata.find((entry) => entry.type === 'payments');

      res.json({
        success: true,
        data: {
          menu: { lastSyncedAt: menu?.lastSyncedAt ?? null },
          payments: { lastSyncedAt: payments?.lastSyncedAt ?? null },
        },
      });
    } catch (error) {
      next(error);
    }
  },
);

// POST /api/loyverse/sync-menu - Sync menu from Loyverse
router.post(
  '/sync-menu',
  requireAuth,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const result = await syncFullMenu();
      const metadata = await markSynced('menu');
      res.json({
        success: true,
        message: 'Menu synced successfully',
        data: {
          categories: result.categories,
          items: result.items,
          lastSyncedAt: metadata.lastSyncedAt,
        },
      });
    } catch (error) {
      next(error);
    }
  },
);

// POST /api/loyverse/sync-payments - Sync payment types from Loyverse
router.post(
  '/sync-payments',
  requireAuth,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const count = await syncPaymentTypes();
      const metadata = await markSynced('payments');
      res.json({
        success: true,
        message: 'Payment types synced successfully',
        data: { paymentTypes: count, lastSyncedAt: metadata.lastSyncedAt },
      });
    } catch (error) {
      next(error);
    }
  },
);

// POST /api/loyverse/reset-menu - Reset menu data (development only)
router.post(
  '/reset-menu',
  requireAuth,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      if (process.env.NODE_ENV === 'production') {
        res.status(403).json({ error: 'Not available in production' });
        return;
      }

      // TODO: Implement menu reset logic
      res.status(501).json({
        success: false,
        error: 'Menu reset not yet implemented in standalone backend',
      });
    } catch (error) {
      next(error);
    }
  },
);

// POST /api/loyverse/reset-payments - Reset payment types (development only)
router.post(
  '/reset-payments',
  requireAuth,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      if (process.env.NODE_ENV === 'production') {
        res.status(403).json({ error: 'Not available in production' });
        return;
      }

      // TODO: Implement payment types reset logic
      res.status(501).json({
        success: false,
        error: 'Payment types reset not yet implemented in standalone backend',
      });
    } catch (error) {
      next(error);
    }
  },
);

export default router;
