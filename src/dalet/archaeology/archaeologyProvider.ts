import { ARCHAEOLOGY_CATALOG } from './archaeologyData';
import type {
  ArchaeologyArtifactRecord,
  ArchaeologyDataProvider,
  ArchaeologyPagedResult,
  ArchaeologyQueryParams,
} from './contracts';

const MAX_CACHE_ENTRIES = 60;

function normalizeText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

function buildCacheKey(params: ArchaeologyQueryParams): string {
  return JSON.stringify({
    q: normalizeText(params.searchQuery),
    t: params.testament,
    r: params.region,
    c: params.category,
    p: params.page,
    s: params.pageSize,
  });
}

function filterArtifactsLocally(params: ArchaeologyQueryParams): ArchaeologyArtifactRecord[] {
  const query = normalizeText(params.searchQuery);

  return ARCHAEOLOGY_CATALOG.filter((item) => {
    if (params.testament !== 'todos' && item.testament !== params.testament) {
      return false;
    }
    if (params.region !== 'todas' && !item.regions.includes(params.region)) {
      return false;
    }
    if (params.category !== 'todos' && item.category !== params.category) {
      return false;
    }
    if (!query) return true;

    const haystack = normalizeText(
      [
        item.title,
        item.originalOrTechnicalName ?? '',
        item.discoveryLocation,
        item.museumOrInstitution,
        item.periodLabel,
        item.description,
        item.regions.join(' '),
        item.biblicalReferences.map((ref) => `${ref.bookName} ${ref.chapter}`).join(' '),
      ].join(' '),
    );

    return haystack.includes(query);
  }).sort((a, b) => a.datingYearSort - b.datingYearSort);
}

export function createArchaeologyProvider(): ArchaeologyDataProvider {
  const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
  const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;
  const cache = new Map<string, ArchaeologyPagedResult>();

  const isSupabaseConfigured = () => Boolean(supabaseUrl && supabaseAnonKey);

  const setCache = (key: string, value: ArchaeologyPagedResult) => {
    if (cache.size >= MAX_CACHE_ENTRIES) {
      const oldestKey = cache.keys().next().value;
      if (oldestKey) {
        cache.delete(oldestKey);
      }
    }
    cache.set(key, value);
  };

  const queryArtifacts = async (
    params: ArchaeologyQueryParams,
  ): Promise<ArchaeologyPagedResult> => {
    const cacheKey = buildCacheKey(params);
    const cached = cache.get(cacheKey);
    if (cached) {
      return {
        ...cached,
        fromCache: true,
      };
    }

    const filtered = filterArtifactsLocally(params);
    const total = filtered.length;
    const totalPages = Math.max(1, Math.ceil(total / params.pageSize));
    const safePage = Math.max(1, Math.min(params.page, totalPages));
    const startIdx = (safePage - 1) * params.pageSize;
    const items = filtered.slice(startIdx, startIdx + params.pageSize);

    const result: ArchaeologyPagedResult = {
      items,
      timelineItems: filtered,
      total,
      page: safePage,
      pageSize: params.pageSize,
      totalPages,
      fromCache: false,
      supabaseConnected: false,
      notice:
        'Catálogo museológico verificado com carregamento de imagens sob demanda, paginação e cache local.',
    };

    setCache(cacheKey, result);
    return result;
  };

  const clearCache = () => {
    cache.clear();
  };

  return {
    isSupabaseConfigured,
    queryArtifacts,
    clearCache,
  };
}
