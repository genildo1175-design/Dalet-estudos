import { ConcordanceQueryCache } from './cache';
import type {
  ConcordanceDataProvider,
  ConcordanceOccurrence,
  ConcordanceQuery,
  ConcordanceQueryResponse,
} from './contracts';

interface SupabaseEnvConfig {
  url: string;
  anonKey: string;
}

function readSupabaseConfig(): SupabaseEnvConfig | null {
  const env = (import.meta as { env?: Record<string, string | undefined> }).env;
  const url = env?.VITE_SUPABASE_URL?.trim();
  const anonKey = env?.VITE_SUPABASE_ANON_KEY?.trim();
  if (!url || !anonKey) return null;
  return { url: url.replace(/\/+$/, ''), anonKey };
}

interface RawSupabaseConcordanceRow {
  id?: string | number;
  book_id?: string;
  book_order?: number;
  book_name?: string;
  book_abbr?: string;
  testament?: 'AT' | 'NT';
  chapter?: number;
  verse?: number;
  verse_text?: string;
  prev_verse_num?: number | null;
  prev_verse_text?: string | null;
  next_verse_num?: number | null;
  next_verse_text?: string | null;
  strong_codes?: string[] | null;
  original_word?: string | null;
  book_occurrence_count?: number | null;
  total_count?: number | null;
}

/**
 * Provedor paginado e indexado para Supabase (RPC `dalet_concordance_search`).
 * Nunca carrega todos os versículos de uma só vez: utiliza paginação estrita e cache LRU.
 * Quando não há banco conectado, retorna `not_connected` sem simular resultados.
 */
export function createSupabaseConcordanceProvider(): ConcordanceDataProvider {
  const cache = new ConcordanceQueryCache();

  return {
    providerName: 'Supabase Concordance RPC',

    isConfigured() {
      return readSupabaseConfig() !== null;
    },

    async searchOccurrences(query: ConcordanceQuery): Promise<ConcordanceQueryResponse> {
      const cached = cache.get(query);
      if (cached) {
        return cached;
      }

      const config = readSupabaseConfig();
      if (!config) {
        return {
          status: 'not_connected',
          totalOccurrences: 0,
          bookBreakdownCount: 0,
          page: query.page,
          pageSize: query.pageSize,
          totalPages: 0,
          fromCache: false,
          items: [],
          message:
            'Supabase não configurado nesta etapa (VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY). Nenhuma consulta ou resultado foi simulado.',
        };
      }

      const offset = (Math.max(1, query.page) - 1) * query.pageSize;

      try {
        const res = await fetch(`${config.url}/rest/v1/rpc/dalet_concordance_search`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            apikey: config.anonKey,
            Authorization: `Bearer ${config.anonKey}`,
            Prefer: 'count=exact',
          },
          body: JSON.stringify({
            p_term: query.term.trim(),
            p_match_mode: query.matchMode,
            p_testament: query.testament === 'ALL' ? null : query.testament,
            p_book_id: query.bookId === 'ALL' ? null : query.bookId,
            p_chapter: query.chapter,
            p_verse: query.verse,
            p_original_script:
              query.originalScript === 'ALL' ? null : query.originalScript,
            p_strong_filter: query.strongFilter.trim() || null,
            p_sort_by: query.sortBy,
            p_limit: query.pageSize,
            p_offset: offset,
          }),
        });

        if (!res.ok) {
          return {
            status: 'error',
            totalOccurrences: 0,
            bookBreakdownCount: 0,
            page: query.page,
            pageSize: query.pageSize,
            totalPages: 0,
            fromCache: false,
            items: [],
            message: `Não foi possível consultar a concordância no Supabase (HTTP ${res.status}). Verifique o índice/RPC dalet_concordance_search.`,
          };
        }

        const rows = (await res.json()) as RawSupabaseConcordanceRow[];
        const totalOccurrences =
          rows.length > 0 && typeof rows[0].total_count === 'number'
            ? rows[0].total_count
            : rows.length;
        const totalPages = Math.max(1, Math.ceil(totalOccurrences / query.pageSize));

        const items: ConcordanceOccurrence[] = rows.map((row, idx) => ({
          id: String(row.id ?? `${row.book_id}-${row.chapter}-${row.verse}-${idx}`),
          bookId: row.book_id ?? '',
          bookOrder: row.book_order ?? 0,
          bookName: row.book_name ?? '',
          bookAbbr: row.book_abbr ?? '',
          testament: row.testament === 'NT' ? 'NT' : 'AT',
          chapter: row.chapter ?? 1,
          verse: row.verse ?? 1,
          verseText: row.verse_text ?? '',
          previousContext:
            row.prev_verse_num && row.prev_verse_text
              ? { verse: row.prev_verse_num, text: row.prev_verse_text }
              : null,
          nextContext:
            row.next_verse_num && row.next_verse_text
              ? { verse: row.next_verse_num, text: row.next_verse_text }
              : null,
          strongCodes: Array.isArray(row.strong_codes) ? row.strong_codes : [],
          originalWord: row.original_word ?? undefined,
          bookOccurrenceCount: row.book_occurrence_count ?? undefined,
        }));

        const distinctBooks = new Set(items.map((item) => item.bookId)).size;

        const response: ConcordanceQueryResponse = {
          status: 'ready',
          totalOccurrences,
          bookBreakdownCount: distinctBooks,
          page: query.page,
          pageSize: query.pageSize,
          totalPages,
          fromCache: false,
          items,
          message: `${totalOccurrences} ocorrências indexadas localizadas.`,
        };

        cache.set(query, response);
        return response;
      } catch {
        return {
          status: 'error',
          totalOccurrences: 0,
          bookBreakdownCount: 0,
          page: query.page,
          pageSize: query.pageSize,
          totalPages: 0,
          fromCache: false,
          items: [],
          message:
            'Falha de conexão ao consultar o serviço Supabase da Concordância Bíblica.',
        };
      }
    },
  };
}
