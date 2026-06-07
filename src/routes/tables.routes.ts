import { Router, Request, Response, NextFunction } from 'express';
import { prisma } from '../config/database';
import { requireAuth } from '../middleware/auth.middleware';
import { generateQRCodeDataURL, getTableURL } from '../services/qr/qr-generator.service';
import { getMissingTableCreateInputs } from '../services/tables/table-generation.service';

const router = Router();

// GET /api/tables - Get all tables
router.get('/', requireAuth, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const tables = await prisma.table.findMany({
      orderBy: { number: 'asc' },
    });

    res.json({ tables });
  } catch (error) {
    next(error);
  }
});

// GET /api/tables/:code/qr - Get QR code for single table
router.get('/:code/qr', requireAuth, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const table = await prisma.table.findUnique({
      where: { code: req.params.code },
    });

    if (!table) {
      res.status(404).json({ error: 'Table not found' });
      return;
    }

    const tableURL = getTableURL(table.code);
    const qrDataURL = await generateQRCodeDataURL(tableURL);

    res.json({
      table: {
        code: table.code,
        number: table.number,
        name: table.name,
      },
      qrCode: qrDataURL,
      url: tableURL,
    });
  } catch (error) {
    next(error);
  }
});

// GET /api/tables/qr/bulk - Generate QR codes for multiple tables
router.get('/qr/bulk', requireAuth, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const tables = await prisma.table.findMany({
      where: { isActive: true },
      orderBy: { number: 'asc' },
    });

    const qrCodes = await Promise.all(
      tables.map(async (table) => {
        const tableURL = getTableURL(table.code);
        const qrDataURL = await generateQRCodeDataURL(tableURL);

        return {
          code: table.code,
          number: table.number,
          name: table.name,
          qrCode: qrDataURL,
          url: tableURL,
        };
      })
    );

    res.json({ tables: qrCodes });
  } catch (error) {
    next(error);
  }
});

// POST /api/tables/generate - Generate QR code tables
router.post('/generate', requireAuth, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { count } = req.body;

    if (!count || count <= 0 || count > 200) {
      res.status(400).json({ error: 'Valid count is required (1-200)' });
      return;
    }

    const existingTables = await prisma.table.findMany({
      select: { code: true, number: true },
    });

    const missingTables = getMissingTableCreateInputs(existingTables, count);

    if (missingTables.length > 0) {
      await prisma.table.createMany({
        data: missingTables,
        skipDuplicates: true,
      });
    }

    res.json({
      success: true,
      created: missingTables.length,
      total: count,
    });
  } catch (error) {
    next(error);
  }
});

export default router;
