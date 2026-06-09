import { Request, Response, NextFunction } from 'express';
import { verifyBearerToken } from '../utils/jwt';
import { prisma } from '../config/database';
import { cache, CacheKeys, CacheTTL } from '../utils/cache';
import { StaffUser } from '@prisma/client';

export interface AuthenticatedRequest extends Request {
  staff: {
    staffUserId: string;
    username: string;
    user: StaffUser; // Full user object attached to avoid re-querying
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

    // Try to get user from cache first
    const cacheKey = CacheKeys.staffUser(payload.staffUserId);
    let user = cache.get<StaffUser>(cacheKey);

    // If not in cache, fetch from database
    if (!user) {
      user = await prisma.staffUser.findUnique({
        where: { id: payload.staffUserId },
      });

      // Cache the user if found
      if (user) {
        cache.set(cacheKey, user, CacheTTL.STAFF_USER);
      }
    }

    if (!user || !user.isActive) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    // Attach full user object to request to avoid re-querying downstream
    (req as AuthenticatedRequest).staff = {
      staffUserId: payload.staffUserId,
      username: payload.username,
      user,
    };

    next();
  } catch (error) {
    next(error);
  }
}
