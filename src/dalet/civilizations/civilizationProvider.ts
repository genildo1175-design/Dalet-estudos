import { BIBLICAL_CIVILIZATIONS } from './civilizationsData';
import type {
  CivilizationDataProvider,
  CivilizationDatasetSlice,
  CivilizationQueryFilter,
} from './contracts';

function normalizeText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

export function createCivilizationProvider(): CivilizationDataProvider {
  const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
  const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;
  const cache = new Map<string, CivilizationDatasetSlice>();

  const isSupabaseConfigured = () => Boolean(supabaseUrl && supabaseAnonKey);

  const loadCivilizations = async (
    filter: CivilizationQueryFilter,
  ): Promise<CivilizationDatasetSlice> => {
    const cacheKey = `${filter.region}::${normalizeText(filter.searchQuery)}`;
    const cached = cache.get(cacheKey);
    if (cached) {
      return cached;
    }

    if (supabaseUrl && supabaseAnonKey) {
      try {
        const response = await fetch(
          `${supabaseUrl}/rest/v1/rpc/dalet_civilizations_slice`,
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              apikey: supabaseAnonKey,
              Authorization: `Bearer ${supabaseAnonKey}`,
            },
            body: JSON.stringify({
              p_search_query: filter.searchQuery,
              p_region: filter.region,
            }),
          },
        );

        if (response.ok) {
          const remote = (await response.json()) as Partial<CivilizationDatasetSlice> | null;
          if (remote && Array.isArray(remote.items)) {
            const slice: CivilizationDatasetSlice = {
              items: remote.items,
              supabaseConnected: true,
              notice: 'Catálogo de povos e civilizações sincronizado via Supabase.',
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

    const items = BIBLICAL_CIVILIZATIONS.filter((civ) => {
      if (filter.region !== 'todas' && civ.macroRegion !== filter.region) {
        return false;
      }
      if (!query) return true;

      const haystack = normalizeText(
        [
          civ.name,
          civ.regionLabel,
          civ.keyCapitalsOrCenters.join(' '),
          civ.historicalOrigin,
          civ.geographicLocation,
          civ.religion,
          civ.knownRulers.join(' '),
          civ.relationsWithIsrael,
          civ.biblicalEvents.join(' '),
          civ.archaeologicalSources.join(' '),
          civ.biblicalReferences.map((r) => `${r.bookName} ${r.chapter}`).join(' '),
        ].join(' '),
      );

      return haystack.includes(query);
    });

    const slice: CivilizationDatasetSlice = {
      items,
      supabaseConnected: false,
      notice:
        'Acervo carregado sob demanda com cache local e separação explícita entre dados bíblicos, registros históricos e hipóteses acadêmicas.',
    };

    cache.set(cacheKey, slice);
    return slice;
  };

  return {
    isSupabaseConfigured,
    loadCivilizations,
  };
}
