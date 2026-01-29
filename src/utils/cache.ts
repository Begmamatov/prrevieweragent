export class Cache<T> {
  private cache: Map<string, { value: T; expiresAt: number }> = new Map();

  set(key: string, value: T, ttlMs: number = 300000): void {
    const expiresAt = Date.now() + ttlMs;
    this.cache.set(key, { value, expiresAt });
  }

  get(key: string): T | null {
    const entry = this.cache.get(key);

    if (!entry) {
      return null;
    }

    if (Date.now() > entry.expiresAt) {
      this.cache.delete(key);
      return null;
    }

    return entry.value;
  }

  has(key: string): boolean {
    return this.get(key) !== null;
  }

  delete(key: string): void {
    this.cache.delete(key);
  }

  clear(): void {
    this.cache.clear();
  }

  cleanup(): void {
    const now = Date.now();
    for (const [key, entry] of this.cache.entries()) {
      if (now > entry.expiresAt) {
        this.cache.delete(key);
      }
    }
  }
}

// Global cache instance
export const globalCache = new Cache();

// Cleanup expired entries every 5 minutes
const cleanupInterval = setInterval(() => {
  globalCache.cleanup();
}, 300000);

// Allow Node.js to exit even if this interval is still active
if (cleanupInterval.unref) {
  cleanupInterval.unref();
}
