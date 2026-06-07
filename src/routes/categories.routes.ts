import { Router, Request, Response, NextFunction } from 'express';
import { prisma } from '../config/database';
import { requireAuth } from '../middleware/auth.middleware';

const router = Router();

// GET /api/categories - Get all categories
router.get('/', requireAuth, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const categories = await prisma.category.findMany({
      orderBy: { sortOrder: 'asc' },
      include: {
        items: {
          where: { isAvailable: true },
          include: {
            variants: true,
            modifiers: true,
          },
        },
      },
    });

    res.json({ categories });
  } catch (error) {
    next(error);
  }
});

// PATCH /api/categories/:id - Update category settings
router.patch('/:id', requireAuth, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { asksTemperature, isVisibleInMenu } = req.body;

    const updateData: any = {};
    if (asksTemperature !== undefined) {
      updateData.asksTemperature = asksTemperature;
    }
    if (isVisibleInMenu !== undefined) {
      updateData.isVisibleInMenu = isVisibleInMenu;
    }

    if (Object.keys(updateData).length === 0) {
      res.status(400).json({ error: 'No valid fields to update' });
      return;
    }

    const category = await prisma.category.update({
      where: { id: req.params.id },
      data: updateData,
    });

    res.json({ category });
  } catch (error) {
    next(error);
  }
});

// POST /api/categories/:id/move - Move category (reorder)
router.post('/:id/move', requireAuth, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { direction } = req.body;

    if (!direction || !['up', 'down'].includes(direction)) {
      res.status(400).json({ error: 'Valid direction is required (up or down)' });
      return;
    }

    const category = await prisma.category.findUnique({
      where: { id: req.params.id },
    });

    if (!category) {
      res.status(404).json({ error: 'Category not found' });
      return;
    }

    // Get all categories sorted
    const allCategories = await prisma.category.findMany({
      orderBy: { sortOrder: 'asc' },
    });

    const currentIndex = allCategories.findIndex((c) => c.id === req.params.id);
    if (currentIndex === -1) {
      res.status(404).json({ error: 'Category not found' });
      return;
    }

    // Calculate new position
    const newIndex = direction === 'up' ? currentIndex - 1 : currentIndex + 1;

    if (newIndex < 0 || newIndex >= allCategories.length) {
      res.status(400).json({ error: 'Cannot move category in that direction' });
      return;
    }

    // Swap sort orders
    const targetCategory = allCategories[newIndex];
    const currentSortOrder = category.sortOrder;
    const targetSortOrder = targetCategory.sortOrder;

    await prisma.$transaction([
      prisma.category.update({
        where: { id: category.id },
        data: { sortOrder: targetSortOrder },
      }),
      prisma.category.update({
        where: { id: targetCategory.id },
        data: { sortOrder: currentSortOrder },
      }),
    ]);

    res.json({ success: true });
  } catch (error) {
    next(error);
  }
});

export default router;
