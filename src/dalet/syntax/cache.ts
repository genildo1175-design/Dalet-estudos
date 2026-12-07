import type { SyntaxQuery, SyntaxQueryResponse } from './contracts';

const DEFAULT_MAX_ENTRIES = 32;
const DEFAULT_TTL_MS = 5 * 60 * 1000;

interface CacheEntry {
  value: SyntaxQueryResponse;
  createdAt: number;
}

export function buildSyntaxCacheKey(query: SyntaxQuery): string {
  return JSON.stringify({
    referenceOrTerm: query.referenceOrTerm.trim().toLowerCase(),
    language: query.language,
  });
}

export class SyntaxAnalysisCache {
  private readonly store = new Map<string, CacheEntry>();
  private readonly maxEntries: number;
  private readonly ttlMs: number;

  constructor(maxEntries = DEFAULT_MAX_ENTRIES, ttlMs = DEFAULT_TTL_MS) {
    this.maxEntries = maxEntries;
    this.ttlMs = ttlMs;
  }

  get(query: SyntaxQuery): SyntaxQueryResponse | null {
    const key = buildSyntaxCacheKey(query);
    const entry = this.store.get(key);
    if (!entry) return null;

    if (Date.now() - entry.createdAt > this.ttlMs) {
      this.store.delete(key);
      return null;
    }

    this.store.delete(key);
    this.store.set(key, entry);
    return { ...entry.value, fromCache: true };
  }

  set(query: SyntaxQuery, value: SyntaxQueryResponse): void {
    const key = buildSyntaxCacheKey(query);
    if (this.store.has(key)) {
      this.store.delete(key);
    } else if (this.store.size >= this.maxEntries) {
      const oldest = this.store.keys().next().value;
      if (oldest !== undefined) {
        this.store.delete(oldest);
      }
    }
    this.store.set(key, { value, createdAt: Date.now() });
  }
}
