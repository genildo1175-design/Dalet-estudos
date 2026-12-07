import type { CrossRefQuery, CrossRefQueryResult } from './contracts';

interface CacheEntry {
  result: CrossRefQueryResult;
  expiresAt: number;
}

const DEFAULT_MAX_ENTRIES = 50;
const DEFAULT_TTL_MS = 5 * 60 * 1000;

export function buildCrossRefCacheKey(query: CrossRefQuery): string {
  return JSON.stringify([
    query.mode,
    query.bookId,
    query.chapter,
    query.verse ?? 'all',
    query.keywordQuery.trim().toLowerCase(),
    query.natureFilter,
    query.testamentBridge,
    query.page,
    query.pageSize,
  ]);
}

/**
 * Cache LRU com expiração TTL para evitar requisições redundantes ao navegar
 * entre páginas da rede de referências cruzadas e ao retornar pelo histórico.
 */
export class CrossRefQueryCache {
  private readonly store = new Map<string, CacheEntry>();
  private readonly maxEntries: number;
  private readonly ttlMs: number;

  constructor(maxEntries = DEFAULT_MAX_ENTRIES, ttlMs = DEFAULT_TTL_MS) {
    this.maxEntries = maxEntries;
    this.ttlMs = ttlMs;
  }

  get(query: CrossRefQuery): CrossRefQueryResult | null {
    const key = buildCrossRefCacheKey(query);
    const entry = this.store.get(key);
    if (!entry) return null;

    if (Date.now() > entry.expiresAt) {
      this.store.delete(key);
      return null;
    }

    // Renova posição LRU
    this.store.delete(key);
    this.store.set(key, entry);
    return {
      ...entry.result,
      fromCache: true,
    };
  }

  set(query: CrossRefQuery, result: CrossRefQueryResult): void {
    const key = buildCrossRefCacheKey(query);
    if (this.store.has(key)) {
      this.store.delete(key);
    } else if (this.store.size >= this.maxEntries) {
      const oldestKey = this.store.keys().next().value;
      if (oldestKey !== undefined) {
        this.store.delete(oldestKey);
      }
    }

    this.store.set(key, {
      result,
      expiresAt: Date.now() + this.ttlMs,
    });
  }

  size(): number {
    return this.store.size;
  }

  clear(): void {
    this.store.clear();
  }
}
