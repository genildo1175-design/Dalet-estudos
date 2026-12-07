import type { ConcordanceQuery, ConcordanceQueryResponse } from './contracts';

interface CacheRecord {
  response: ConcordanceQueryResponse;
  expiresAt: number;
}

const DEFAULT_MAX_ENTRIES = 40;
const DEFAULT_TTL_MS = 5 * 60 * 1000;

/**
 * Gera chave determinística de cache considerando termo, filtros, ordenação e página.
 */
export function buildConcordanceCacheKey(query: ConcordanceQuery): string {
  return JSON.stringify([
    query.term.trim().toLowerCase(),
    query.matchMode,
    query.testament,
    query.bookId,
    query.chapter,
    query.verse,
    query.originalScript,
    query.strongFilter.trim().toUpperCase(),
    query.sortBy,
    query.page,
    query.pageSize,
  ]);
}

/**
 * Cache em memória LRU com expiração por TTL para evitar consultas repetidas no Supabase
 * durante navegação paginada e retorno pelo histórico.
 */
export class ConcordanceQueryCache {
  private readonly store = new Map<string, CacheRecord>();
  private readonly maxEntries: number;
  private readonly ttlMs: number;

  constructor(maxEntries = DEFAULT_MAX_ENTRIES, ttlMs = DEFAULT_TTL_MS) {
    this.maxEntries = maxEntries;
    this.ttlMs = ttlMs;
  }

  get(query: ConcordanceQuery): ConcordanceQueryResponse | null {
    const key = buildConcordanceCacheKey(query);
    const record = this.store.get(key);
    if (!record) return null;

    if (Date.now() > record.expiresAt) {
      this.store.delete(key);
      return null;
    }

    // Atualiza posição LRU
    this.store.delete(key);
    this.store.set(key, record);
    return {
      ...record.response,
      fromCache: true,
    };
  }

  set(query: ConcordanceQuery, response: ConcordanceQueryResponse): void {
    const key = buildConcordanceCacheKey(query);
    if (this.store.has(key)) {
      this.store.delete(key);
    } else if (this.store.size >= this.maxEntries) {
      const oldestKey = this.store.keys().next().value;
      if (oldestKey !== undefined) {
        this.store.delete(oldestKey);
      }
    }
    this.store.set(key, {
      response,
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
