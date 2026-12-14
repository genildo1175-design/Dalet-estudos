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
