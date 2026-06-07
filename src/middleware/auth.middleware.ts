import { Request, Response, NextFunction } from 'express';
import { verifyBearerToken } from '../utils/jwt';
import { prisma } from '../config/database';

export interface AuthenticatedRequest extends Request {
  staff: {
    staffUserId: string;
    username: string;
  };
}

export async function requireAuth(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const payload = verifyBearerToken(req.headers.authorization);

    if (!payload) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    // Verify the user still exists and is active
    const user = await prisma.staffUser.findUnique({
      where: { id: payload.staffUserId },
    });

    if (!user || !user.isActive) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    (req as AuthenticatedRequest).staff = {
      staffUserId: payload.staffUserId,
      username: payload.username,
    };

    next();
  } catch (error) {
    next(error);
  }
}
