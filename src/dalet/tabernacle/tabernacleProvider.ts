import {
  CONSTRUCTION_HISTORY,
  SANCTUARY_ELEMENTS,
  TEMPLE_COMPARISONS,
} from './tabernacleData';
import type {
  SanctuaryElementEntry,
  TabernacleDataProvider,
  TabernacleDatasetSlice,
  TabernacleQueryFilter,
} from './contracts';

function normalizeText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

export function getElementById(id: string): SanctuaryElementEntry | undefined {
  return SANCTUARY_ELEMENTS.find((item) => item.id === id);
}

export function createTabernacleProvider(): TabernacleDataProvider {
  const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
  const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;
  const cache = new Map<string, TabernacleDatasetSlice>();

  const isSupabaseConfigured = () => Boolean(supabaseUrl && supabaseAnonKey);

  const loadTabernacleData = async (
    filter: TabernacleQueryFilter,
  ): Promise<TabernacleDatasetSlice> => {
    const cacheKey = `${filter.category}::${normalizeText(filter.searchQuery)}`;
    const cached = cache.get(cacheKey);
    if (cached) {
      return cached;
    }

    if (supabaseUrl && supabaseAnonKey) {
      try {
        const response = await fetch(
          `${supabaseUrl}/rest/v1/rpc/dalet_tabernacle_slice`,
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              apikey: supabaseAnonKey,
              Authorization: `Bearer ${supabaseAnonKey}`,
            },
            body: JSON.stringify({
              p_search_query: filter.searchQuery,
              p_category: filter.category,
            }),
          },
        );

        if (response.ok) {
          const remote = (await response.json()) as Partial<TabernacleDatasetSlice> | null;
          if (
            remote &&
            Array.isArray(remote.elements) &&
            Array.isArray(remote.comparisons) &&
            Array.isArray(remote.historyTimeline)
          ) {
            const slice: TabernacleDatasetSlice = {
              elements: remote.elements,
              comparisons: remote.comparisons,
              historyTimeline: remote.historyTimeline,
              supabaseConnected: true,
              notice: 'Acervo do Tabernáculo e Templos sincronizado via Supabase.',
            };
            cache.set(cacheKey, slice);
            return slice;
          }
        }
      } catch {
        // Fallback silencioso para acervo estruturado local
      }
    }

    const query = normalizeText(filter.searchQuery);

    const elements = SANCTUARY_ELEMENTS.filter((item) => {
      if (filter.category !== 'todas' && item.category !== filter.category) {
        return false;
      }
      if (!query) return true;

      const haystack = normalizeText(
        [
          item.name,
          item.hebrewTerm,
          item.transliteration,
          item.zoneLabel,
          item.biblicalDimensions,
          item.materials.join(' '),
          item.liturgicalFunction,
          item.textualData,
          item.archaeologicalAndHistoricalContext,
          item.references.map((r) => `${r.bookName} ${r.chapter}`).join(' '),
        ].join(' '),
      );

      return haystack.includes(query);
    });

    const slice: TabernacleDatasetSlice = {
      elements,
      comparisons: TEMPLE_COMPARISONS,
      historyTimeline: CONSTRUCTION_HISTORY,
      supabaseConnected: false,
      notice:
        'Consulta carregada sob demanda com separação explícita entre texto bíblico, evidência arqueológica/histórica e reconstrução didática.',
    };

    cache.set(cacheKey, slice);
    return slice;
  };

  return {
    isSupabaseConfigured,
    loadTabernacleData,
  };
}
