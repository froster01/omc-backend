import { Router, Request, Response, NextFunction } from 'express';
import { requireAuth } from '../middleware/auth.middleware';
import { syncFullMenu } from '../services/loyverse/menu-sync.service';
import { syncPaymentTypes } from '../services/loyverse/payment-sync.service';

const router = Router();

// POST /api/loyverse/sync-menu - Sync menu from Loyverse
router.post('/sync-menu', requireAuth, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await syncFullMenu();
    res.json({ 
      success: true, 
      data: {
        categories: result.categories,
        items: result.items
      }
    });
  } catch (error) {
    next(error);
  }
});

// POST /api/loyverse/sync-payments - Sync payment types from Loyverse
router.post('/sync-payments', requireAuth, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const count = await syncPaymentTypes();
    res.json({ 
      success: true, 
      data: { paymentTypes: count }
    });
  } catch (error) {
    next(error);
  }
});

// POST /api/loyverse/reset-menu - Reset menu data (development only)
router.post('/reset-menu', requireAuth, async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (process.env.NODE_ENV === 'production') {
      res.status(403).json({ error: 'Not available in production' });
      return;
    }

    // TODO: Implement menu reset logic
    res.status(501).json({ 
      success: false, 
      message: 'Menu reset not yet implemented in standalone backend' 
    });
  } catch (error) {
    next(error);
  }
});

// POST /api/loyverse/reset-payments - Reset payment types (development only)
router.post('/reset-payments', requireAuth, async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (process.env.NODE_ENV === 'production') {
      res.status(403).json({ error: 'Not available in production' });
      return;
    }

    // TODO: Implement payment types reset logic
    res.status(501).json({ 
      success: false, 
      message: 'Payment types reset not yet implemented in standalone backend' 
    });
  } catch (error) {
    next(error);
  }
});

export default router;
