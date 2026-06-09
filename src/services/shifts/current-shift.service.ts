import { prisma } from "../../config/database";
import { cache, CacheKeys, CacheTTL } from "../../utils/cache";
import type { Shift } from "@prisma/client";

export async function getCurrentShift(): Promise<Shift | null> {
  const cacheKey = CacheKeys.currentShift();

  // Try cache first. We cache the "no open shift" state as well using a
  // sentinel so we don't re-query the DB when there is no open shift.
  const cached = cache.get<Shift | "none">(cacheKey);
  if (cached !== null) {
    return cached === "none" ? null : cached;
  }

  const shift = await prisma.shift.findFirst({
    where: { status: "OPEN" },
    orderBy: { openedAt: "desc" },
  });

  cache.set(cacheKey, shift ?? "none", CacheTTL.CURRENT_SHIFT);
  return shift;
}

/**
 * Invalidate the cached current shift. Call after opening, closing, or
 * otherwise mutating shift state so the next read reflects the DB.
 */
export function invalidateCurrentShift(): void {
  cache.delete(CacheKeys.currentShift());
}

export function getLatestClosedShift() {
  return prisma.shift.findFirst({
    where: { status: "CLOSED" },
    orderBy: { closedAt: "desc" },
  });
}

export function getShiftById(shiftId: string) {
  return prisma.shift.findUnique({
    where: { id: shiftId },
    include: {
      orders: {
        include: {
          paymentType: true,
          _count: { select: { items: true } },
        },
        orderBy: { shiftOrderNumber: "asc" },
      },
      cashMovements: {
        orderBy: { createdAt: "asc" },
      },
    },
  });
}
