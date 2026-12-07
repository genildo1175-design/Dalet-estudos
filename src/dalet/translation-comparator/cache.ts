import type {
  TranslationComparisonQuery,
  TranslationComparisonSlice,
} from './contracts';

interface CacheRecord {
  slice: TranslationComparisonSlice;
  expiresAt: number;
}

const DEFAULT_MAX_ENTRIES = 60;
const DEFAULT_TTL_MS = 5 * 60 * 1000;

export function buildComparatorCacheKey(
  query: TranslationComparisonQuery,
): string {
  const sortedIds = [...query.translationIds].sort();
  return JSON.stringify([
    query.bookId,
    query.chapter,
    query.verse,
    sortedIds,
    query.includeContext,
  ]);
}

/**
 * Cache LRU com expiração por TTL para carregar apenas o versículo e as traduções
 * solicitadas, evitando consultas repetidas ao alternar modos de visualização.
 */
export class TranslationComparatorCache {
  private readonly store = new Map<string, CacheRecord>();
  private readonly maxEntries: number;
  private readonly ttlMs: number;

  constructor(maxEntries = DEFAULT_MAX_ENTRIES, ttlMs = DEFAULT_TTL_MS) {
    this.maxEntries = maxEntries;
    this.ttlMs = ttlMs;
  }

  get(query: TranslationComparisonQuery): TranslationComparisonSlice | null {
    const key = buildComparatorCacheKey(query);
    const record = this.store.get(key);
    if (!record) return null;

    if (Date.now() > record.expiresAt) {
      this.store.delete(key);
      return null;
    }

    // Renova posição LRU
    this.store.delete(key);
    this.store.set(key, record);
    return {
      ...record.slice,
      fromCache: true,
    };
  }

  set(
    query: TranslationComparisonQuery,
    slice: TranslationComparisonSlice,
  ): void {
    const key = buildComparatorCacheKey(query);
    if (this.store.has(key)) {
      this.store.delete(key);
    } else if (this.store.size >= this.maxEntries) {
      const oldestKey = this.store.keys().next().value;
      if (oldestKey !== undefined) {
        this.store.delete(oldestKey);
      }
    }

    this.store.set(key, {
      slice,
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
