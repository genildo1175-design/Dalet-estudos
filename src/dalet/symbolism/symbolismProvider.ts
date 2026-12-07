import { BIBLICAL_SYMBOLS, SYMBOL_CATEGORIES } from './symbolismData';
import type {
  BiblicalSymbolEntry,
  SymbolQueryFilter,
  SymbolismDataProvider,
  SymbolismDatasetSlice,
} from './contracts';

function normalizeText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

export function getSymbolById(id: string): BiblicalSymbolEntry | undefined {
  return BIBLICAL_SYMBOLS.find((item) => item.id === id);
}

export function getRelatedSymbols(ids: string[]): BiblicalSymbolEntry[] {
  if (!ids.length) return [];
  const lookup = new Set(ids);
  return BIBLICAL_SYMBOLS.filter((item) => lookup.has(item.id));
}

export function createSymbolismProvider(): SymbolismDataProvider {
  const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
  const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;
  const cache = new Map<string, SymbolismDatasetSlice>();

  const isSupabaseConfigured = () => Boolean(supabaseUrl && supabaseAnonKey);

  const loadSymbolismData = async (
    filter: SymbolQueryFilter,
  ): Promise<SymbolismDatasetSlice> => {
    const cacheKey = `${filter.category}::${normalizeText(filter.searchQuery)}::${normalizeText(filter.numberQuery)}`;
    const cached = cache.get(cacheKey);
    if (cached) {
      return cached;
    }

    if (supabaseUrl && supabaseAnonKey) {
      try {
        const response = await fetch(
          `${supabaseUrl}/rest/v1/rpc/dalet_symbolism_slice`,
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              apikey: supabaseAnonKey,
              Authorization: `Bearer ${supabaseAnonKey}`,
            },
            body: JSON.stringify({
              p_search_query: filter.searchQuery,
              p_number_query: filter.numberQuery,
              p_category: filter.category,
            }),
          },
        );

        if (response.ok) {
          const remote = (await response.json()) as Partial<SymbolismDatasetSlice> | null;
          if (remote && Array.isArray(remote.items)) {
            const slice: SymbolismDatasetSlice = {
              items: remote.items,
              allCategories: SYMBOL_CATEGORIES,
              supabaseConnected: true,
              notice: 'Acervo de simbolismo e tipologia sincronizado via Supabase.',
            };
            cache.set(cacheKey, slice);
            return slice;
          }
        }
      } catch {
        // Fallback silencioso para catálogo verificado local
      }
    }

    const query = normalizeText(filter.searchQuery);
    const numQuery = normalizeText(filter.numberQuery);

    const items = BIBLICAL_SYMBOLS.filter((entry) => {
      if (filter.category !== 'todas' && entry.category !== filter.category) {
        return false;
      }

      if (numQuery) {
        const numericMatches =
          entry.numericKeys?.some((key) => normalizeText(key) === numQuery || normalizeText(key).includes(numQuery)) ||
          normalizeText(entry.title).includes(numQuery) ||
          normalizeText(entry.summary).includes(numQuery);

        if (!numericMatches) return false;
      }

      if (!query) return true;

      const haystack = normalizeText(
        [
          entry.title,
          entry.categoryLabel,
          entry.hebrewAndGreekTerms,
          entry.summary,
          entry.explicitTextualSymbolism,
          entry.interpretivePatterns,
          entry.bookParallels.join(' '),
          entry.occurrences.map((o) => `${o.bookName} ${o.chapter} ${o.contextSummary}`).join(' '),
        ].join(' '),
      );

      return haystack.includes(query);
    });

    const slice: SymbolismDatasetSlice = {
      items,
      allCategories: SYMBOL_CATEGORIES,
      supabaseConnected: false,
      notice:
        'Consultas carregadas sob demanda com distinção rigorosa entre simbolismo explícito no texto, padrões tipológicos e especulações.',
    };

    cache.set(cacheKey, slice);
    return slice;
  };

  return {
    isSupabaseConfigured,
    loadSymbolismData,
  };
}
