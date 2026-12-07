import type {
  HebrewLexiconEntry,
  HebrewLexiconQuery,
  HebrewLexiconSearchResponse,
} from './contracts';

const DEFAULT_MAX_ENTRIES = 48;
const DEFAULT_TTL_MS = 5 * 60 * 1000;

interface CacheRecord<T> {
  value: T;
  createdAt: number;
}

export function buildHebrewLexiconCacheKey(query: HebrewLexiconQuery): string {
  return JSON.stringify({
    term: query.term.trim().toLowerCase(),
    mode: query.mode,
    partOfSpeech: query.partOfSpeech,
    page: query.page,
    pageSize: query.pageSize,
  });
}

/**
 * Cache LRU em sessão com TTL para evitar consultas repetidas ao léxico.
 */
export class HebrewLexiconCache {
  private readonly searchStore = new Map<
    string,
    CacheRecord<HebrewLexiconSearchResponse>
  >();
  private readonly entryStore = new Map<string, CacheRecord<HebrewLexiconEntry>>();
  private readonly maxEntries: number;
  private readonly ttlMs: number;

  constructor(maxEntries = DEFAULT_MAX_ENTRIES, ttlMs = DEFAULT_TTL_MS) {
    this.maxEntries = maxEntries;
    this.ttlMs = ttlMs;
  }

  getSearch(query: HebrewLexiconQuery): HebrewLexiconSearchResponse | null {
    const key = buildHebrewLexiconCacheKey(query);
    const record = this.searchStore.get(key);
    if (!record) return null;

    if (Date.now() - record.createdAt > this.ttlMs) {
      this.searchStore.delete(key);
      return null;
    }

    this.searchStore.delete(key);
    this.searchStore.set(key, record);
    return { ...record.value, fromCache: true };
  }

  setSearch(
    query: HebrewLexiconQuery,
    response: HebrewLexiconSearchResponse,
  ): void {
    const key = buildHebrewLexiconCacheKey(query);
    if (this.searchStore.has(key)) {
      this.searchStore.delete(key);
    } else if (this.searchStore.size >= this.maxEntries) {
      const oldestKey = this.searchStore.keys().next().value;
      if (oldestKey !== undefined) {
        this.searchStore.delete(oldestKey);
      }
    }

    this.searchStore.set(key, {
      value: response,
      createdAt: Date.now(),
    });
  }

  getEntry(idOrStrong: string): HebrewLexiconEntry | null {
    const key = idOrStrong.trim().toUpperCase();
    const record = this.entryStore.get(key);
    if (!record) return null;

    if (Date.now() - record.createdAt > this.ttlMs) {
      this.entryStore.delete(key);
      return null;
    }

    this.entryStore.delete(key);
    this.entryStore.set(key, record);
    return record.value;
  }

  setEntry(entry: HebrewLexiconEntry): void {
    const keys = [entry.id.toUpperCase(), ...entry.strongNumbers.map((s) => s.toUpperCase())];
    for (const key of keys) {
      if (this.entryStore.has(key)) {
        this.entryStore.delete(key);
      } else if (this.entryStore.size >= this.maxEntries * 2) {
        const oldestKey = this.entryStore.keys().next().value;
        if (oldestKey !== undefined) {
          this.entryStore.delete(oldestKey);
        }
      }
      this.entryStore.set(key, {
        value: entry,
        createdAt: Date.now(),
      });
    }
  }
}
