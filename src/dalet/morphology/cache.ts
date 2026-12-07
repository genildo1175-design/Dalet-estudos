import type { MorphologyQuery, MorphologySearchResponse } from './contracts';

const DEFAULT_MAX_ENTRIES = 40;
const DEFAULT_TTL_MS = 5 * 60 * 1000;

interface CacheRecord {
  response: MorphologySearchResponse;
  createdAt: number;
}

export function buildMorphologyCacheKey(query: MorphologyQuery): string {
  return JSON.stringify({
    term: query.term.trim().toLowerCase(),
    language: query.language,
    posFilter: query.posFilter,
    page: query.page,
    pageSize: query.pageSize,
  });
}

export class MorphologyQueryCache {
  private readonly store = new Map<string, CacheRecord>();
  private readonly maxEntries: number;
  private readonly ttlMs: number;

  constructor(maxEntries = DEFAULT_MAX_ENTRIES, ttlMs = DEFAULT_TTL_MS) {
    this.maxEntries = maxEntries;
    this.ttlMs = ttlMs;
  }

  get(query: MorphologyQuery): MorphologySearchResponse | null {
    const key = buildMorphologyCacheKey(query);
    const record = this.store.get(key);
    if (!record) return null;

    if (Date.now() - record.createdAt > this.ttlMs) {
      this.store.delete(key);
      return null;
    }

    this.store.delete(key);
    this.store.set(key, record);
    return { ...record.response, fromCache: true };
  }

  set(query: MorphologyQuery, response: MorphologySearchResponse): void {
    const key = buildMorphologyCacheKey(query);
    if (this.store.has(key)) {
      this.store.delete(key);
    } else if (this.store.size >= this.maxEntries) {
      const oldest = this.store.keys().next().value;
      if (oldest !== undefined) {
        this.store.delete(oldest);
      }
    }
    this.store.set(key, { response, createdAt: Date.now() });
  }
}
