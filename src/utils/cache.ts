/**
 * Simple in-memory cache with TTL support
 * Used for frequently accessed data like StaffUser and current Shift
 */

interface CacheEntry<T> {
  value: T;
  expiresAt: number;
}

class InMemoryCache {
  private cache = new Map<string, CacheEntry<any>>();

  /**
   * Get value from cache
   * @returns The cached value or null if not found or expired
   */
  get<T>(key: string): T | null {
    const entry = this.cache.get(key);
    
    if (!entry) {
      return null;
    }

    // Check if expired
    if (Date.now() > entry.expiresAt) {
      this.cache.delete(key);
      return null;
    }

    return entry.value as T;
  }

  /**
   * Set value in cache with TTL in seconds
   */
  set<T>(key: string, value: T, ttlSeconds: number): void {
    this.cache.set(key, {
      value,
      expiresAt: Date.now() + ttlSeconds * 1000,
    });
  }

  /**
   * Delete specific key from cache
   */
  delete(key: string): void {
    this.cache.delete(key);
  }

  /**
   * Delete all keys matching a pattern
   */
  deletePattern(pattern: string): void {
    const keys = Array.from(this.cache.keys());
    for (const key of keys) {
      if (key.includes(pattern)) {
        this.cache.delete(key);
      }
    }
  }

  /**
   * Clear all cache entries
   */
  clear(): void {
    this.cache.clear();
  }

  /**
   * Get cache statistics
   */
  getStats() {
    const now = Date.now();
    const entries = Array.from(this.cache.entries());
    
    return {
      totalEntries: entries.length,
      expiredEntries: entries.filter(([_, entry]) => now > entry.expiresAt).length,
      activeEntries: entries.filter(([_, entry]) => now <= entry.expiresAt).length,
    };
  }
}

// Singleton instance
export const cache = new InMemoryCache();

// Cache key builders
export const CacheKeys = {
  staffUser: (userId: string) => `staff:user:${userId}`,
  currentShift: () => 'shift:current',
  shiftById: (shiftId: string) => `shift:${shiftId}`,
};

// Cache TTL constants (in seconds)
export const CacheTTL = {
  STAFF_USER: 300, // 5 minutes - users rarely change
  CURRENT_SHIFT: 30, // 30 seconds - shift data is semi-static during operation
  SHIFT_BY_ID: 60, // 1 minute - historical shifts never change
};
