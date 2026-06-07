import { Router, Request, Response, NextFunction } from 'express';
import { prisma } from '../config/database';
import { signJWT } from '../utils/jwt';
import { verifyStaffPassword } from '../utils/password';
import { requireAuth, AuthenticatedRequest } from '../middleware/auth.middleware';

const router = Router();

// POST /api/auth/login
router.post('/login', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      res.status(400).json({ error: 'Username and password required' });
      return;
    }

    const user = await prisma.staffUser.findUnique({
      where: { username: username.toLowerCase() },
    });

    if (!user || !user.isActive) {
      res.status(401).json({ error: 'Invalid credentials' });
      return;
    }

    const isValid = await verifyStaffPassword(password, user.passwordHash);
    if (!isValid) {
      res.status(401).json({ error: 'Invalid credentials' });
      return;
    }

    const token = signJWT({
      staffUserId: user.id,
      username: user.username,
    });

    res.json({
      token,
      user: {
        id: user.id,
        username: user.username,
        displayName: null,
      },
    });
  } catch (error) {
    next(error);
  }
});

// POST /api/auth/logout
router.post('/logout', requireAuth, (req: Request, res: Response) => {
  res.json({ success: true });
});

// GET /api/auth/me
router.get('/me', requireAuth, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { staffUserId } = (req as AuthenticatedRequest).staff;

    const user = await prisma.staffUser.findUnique({
      where: { id: staffUserId },
    });

    if (!user || !user.isActive) {
      res.status(401).json({ error: 'User not found' });
      return;
    }

    res.json({
      user: {
        id: user.id,
        username: user.username,
        displayName: null,
      },
    });
  } catch (error) {
    next(error);
  }
});

export default router;
