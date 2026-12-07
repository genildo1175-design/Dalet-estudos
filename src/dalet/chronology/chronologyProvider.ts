import { CHRONOLOGY_EVENTS } from './chronologyData';
import type {
  ChronologyDataProvider,
  ChronologyDatasetSlice,
  ChronologyQueryFilter,
} from './contracts';

function normalizeText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

export function createChronologyProvider(): ChronologyDataProvider {
  const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
  const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

  const isSupabaseConfigured = () => Boolean(supabaseUrl && supabaseAnonKey);

  const loadChronology = async (
    filter: ChronologyQueryFilter,
  ): Promise<ChronologyDatasetSlice> => {
    const allCharacters = Array.from(
      new Set(CHRONOLOGY_EVENTS.flatMap((event) => event.keyCharacters)),
    ).sort((a, b) => a.localeCompare(b, 'pt-BR'));

    if (supabaseUrl && supabaseAnonKey) {
      try {
        const response = await fetch(`${supabaseUrl}/rest/v1/rpc/dalet_chronology_slice`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            apikey: supabaseAnonKey,
            Authorization: `Bearer ${supabaseAnonKey}`,
          },
          body: JSON.stringify({
            p_search_query: filter.searchQuery,
            p_testament: filter.testament,
            p_era_id: filter.eraId,
            p_character: filter.characterFilter,
            p_only_divergent: filter.onlyDivergent,
          }),
        });

        if (response.ok) {
          const remote = (await response.json()) as Partial<ChronologyDatasetSlice> | null;
          if (remote && Array.isArray(remote.events)) {
            return {
              events: remote.events,
              availableCharacters: remote.availableCharacters ?? allCharacters,
              supabaseConnected: true,
              notice: 'Linha cronológica sincronizada via Supabase.',
            };
          }
        }
      } catch {
        // Fallback silencioso para o catálogo local verificado
      }
    }

    const query = normalizeText(filter.searchQuery);

    const events = CHRONOLOGY_EVENTS.filter((event) => {
      if (filter.testament !== 'todos' && event.testament !== filter.testament) {
        return false;
      }
      if (filter.eraId !== 'todas' && event.eraId !== filter.eraId) {
        return false;
      }
      if (
        filter.characterFilter !== 'todos' &&
        !event.keyCharacters.includes(filter.characterFilter)
      ) {
        return false;
      }
      if (filter.onlyDivergent && !event.hasDivergence) {
        return false;
      }
      if (!query) return true;

      const haystack = normalizeText(
        [
          event.title,
          event.eraLabel,
          event.estimatedDateDisplay,
          event.summary,
          event.divergenceSummary,
          event.keyCharacters.join(' '),
          event.biblicalReferences.map((r) => `${r.bookName} ${r.chapter}`).join(' '),
        ].join(' '),
      );

      return haystack.includes(query);
    }).sort((a, b) => a.sortOrderYear - b.sortOrderYear);

    return {
      events,
      availableCharacters: allCharacters,
      supabaseConnected: false,
      notice:
        'Cronologia histórica processada sob demanda com propostas comparadas e identificação de incertezas.',
    };
  };

  return {
    isSupabaseConfigured,
    loadChronology,
  };
}
