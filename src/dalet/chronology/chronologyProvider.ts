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
