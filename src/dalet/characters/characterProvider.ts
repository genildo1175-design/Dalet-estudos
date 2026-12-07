import { BIBLICAL_CHARACTERS } from './characterData';
import type {
  BiblicalCharacterEntry,
  CharacterDataProvider,
  CharacterPaginatedResult,
  CharacterQueryParams,
} from './contracts';

function normalizeText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

const CHARACTER_MAP = new Map<string, BiblicalCharacterEntry>(
  BIBLICAL_CHARACTERS.map((item) => [item.id, item]),
);

export function createCharacterProvider(): CharacterDataProvider {
  const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
  const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;
  const queryCache = new Map<string, CharacterPaginatedResult>();

  const isSupabaseConfigured = () => Boolean(supabaseUrl && supabaseAnonKey);

  const getCharacterById = (id: string) => CHARACTER_MAP.get(id);

  const queryCharacters = async (
    params: CharacterQueryParams,
  ): Promise<CharacterPaginatedResult> => {
    const cacheKey = `${params.category}::${normalizeText(params.searchQuery)}::${params.page}::${params.pageSize}`;
    const cached = queryCache.get(cacheKey);
    if (cached) {
      return cached;
    }

    if (supabaseUrl && supabaseAnonKey) {
      try {
        const response = await fetch(`${supabaseUrl}/rest/v1/rpc/dalet_characters_page`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            apikey: supabaseAnonKey,
            Authorization: `Bearer ${supabaseAnonKey}`,
          },
          body: JSON.stringify({
            p_search_query: params.searchQuery,
            p_category: params.category,
            p_page: params.page,
            p_page_size: params.pageSize,
          }),
        });

        if (response.ok) {
          const remote = (await response.json()) as Partial<CharacterPaginatedResult> | null;
          if (remote && Array.isArray(remote.items)) {
            const total = remote.total ?? remote.items.length;
            const totalPages = Math.max(1, Math.ceil(total / params.pageSize));
            const result: CharacterPaginatedResult = {
              items: remote.items,
              total,
              page: remote.page ?? params.page,
              pageSize: params.pageSize,
              totalPages,
              supabaseConnected: true,
              notice: 'Enciclopédia de Personagens sincronizada com consulta paginada via Supabase.',
            };
            queryCache.set(cacheKey, result);
            return result;
          }
        }
      } catch {
        // Fallback silencioso para o catálogo bíblico local
      }
    }

    const query = normalizeText(params.searchQuery);

    const filtered = BIBLICAL_CHARACTERS.filter((character) => {
      if (
        params.category !== 'todas' &&
        !character.categories.includes(params.category)
      ) {
        return false;
      }

      if (!query) return true;

      const haystack = normalizeText(
        [
          character.name,
          character.originalName.transliteration,
          character.originalName.script,
          character.originalName.strongCode ?? '',
          character.nameMeaning,
          character.historicalPeriod,
          character.locations.join(' '),
          character.summary,
          character.relatedEvents.join(' '),
          character.similarNames.map((s) => `${s.name} ${s.distinction}`).join(' '),
          character.references.map((r) => `${r.bookName} ${r.chapter}`).join(' '),
        ].join(' '),
      );

      return haystack.includes(query);
    });

    const total = filtered.length;
    const totalPages = Math.max(1, Math.ceil(total / params.pageSize));
    const safePage = Math.min(Math.max(1, params.page), totalPages);
    const startIndex = (safePage - 1) * params.pageSize;
    const items = filtered.slice(startIndex, startIndex + params.pageSize);

    const result: CharacterPaginatedResult = {
      items,
      total,
      page: safePage,
      pageSize: params.pageSize,
      totalPages,
      supabaseConnected: false,
      notice:
        'Consultas paginadas sob demanda com etimologias rigorosamente verificadas e desambiguação de homônimos.',
    };

    queryCache.set(cacheKey, result);
    return result;
  };

  return {
    isSupabaseConfigured,
    queryCharacters,
    getCharacterById,
  };
}
