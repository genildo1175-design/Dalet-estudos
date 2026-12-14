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
