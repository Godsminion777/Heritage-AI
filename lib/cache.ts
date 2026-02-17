// Simple in-memory cache for API responses
// In production, use Redis for distributed caching

interface CacheEntry<T> {
  data: T;
  expiresAt: number;
}

class SimpleCache {
  private cache: Map<string, CacheEntry<any>> = new Map();

  set<T>(key: string, data: T, ttlSeconds: number = 300): void {
    const expiresAt = Date.now() + ttlSeconds * 1000;
    this.cache.set(key, { data, expiresAt });
  }

  get<T>(key: string): T | null {
    const entry = this.cache.get(key);
    if (!entry) {
      return null;
    }

    if (Date.now() > entry.expiresAt) {
      this.cache.delete(key);
      return null;
    }

    return entry.data as T;
  }

  delete(key: string): void {
    this.cache.delete(key);
  }

  clear(): void {
    this.cache.clear();
  }

  // Clean up expired entries periodically
  cleanup(): void {
    const now = Date.now();
    for (const [key, entry] of this.cache.entries()) {
      if (now > entry.expiresAt) {
        this.cache.delete(key);
      }
    }
  }
}

export const cache = new SimpleCache();

// Run cleanup every 5 minutes
if (typeof setInterval !== 'undefined') {
  setInterval(() => cache.cleanup(), 5 * 60 * 1000);
}

// Cache key generators
export function getStoryCacheKey(id: string): string {
  return `story:${id}`;
}

export function getStoriesCacheKey(filters?: { status?: string; culture?: string }): string {
  const filterStr = filters ? JSON.stringify(filters) : 'all';
  return `stories:${filterStr}`;
}

export function getCulturalKnowledgeCacheKey(filters?: { culture?: string; dialect?: string }): string {
  const filterStr = filters ? JSON.stringify(filters) : 'all';
  return `cultural-knowledge:${filterStr}`;
}
