import { dataPortal } from '../core/dataPortal';
import { carregarPersonagens } from './characterData';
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

export function createCharacterProvider(): CharacterDataProvider {
  const queryCache = new Map<string, CharacterPaginatedResult>();

  const isSupabaseConfigured = () => dataPortal.isConfigured();

  const getCharacterById = async (id: string) => {
    const personagens = await carregarPersonagens();
    return personagens.find((item) => item.id === id);
  };

  const queryCharacters = async (
    params: CharacterQueryParams,
  ): Promise<CharacterPaginatedResult> => {
    const cacheKey = `${params.category}::${normalizeText(params.searchQuery)}::${params.page}::${params.pageSize}`;
    const cached = queryCache.get(cacheKey);
    if (cached) {
      return cached;
    }

    const query = normalizeText(params.searchQuery);

    const personagens = await carregarPersonagens();
    const filtered = personagens.filter((character) => {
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
        'Personagens com etimologia verificada e homônimos distinguidos.',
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
