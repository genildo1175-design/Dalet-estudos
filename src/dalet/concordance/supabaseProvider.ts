import { dataPortal, dataResultHttpStatus } from '../core/dataPortal';
import { ocorrenciasStrongComTexto } from '../core/buscaInterlinear';
import { ConcordanceQueryCache } from './cache';
import type {
  ConcordanceDataProvider,
  ConcordanceOccurrence,
  ConcordanceQuery,
  ConcordanceQueryResponse,
} from './contracts';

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
 * Provedor paginado e indexado: texto pela RPC `dalet_concordance_search`
 * (verses) e filtro Strong pelos arquivos do interlinear.
 * Nunca carrega todos os versículos de uma só vez: utiliza paginação estrita e cache LRU.
 * Quando não há banco conectado, retorna `not_connected` sem simular resultados.
 */
export function createSupabaseConcordanceProvider(): ConcordanceDataProvider {
  const cache = new ConcordanceQueryCache();

  return {
    providerName: 'Concordância Dalet',

    isConfigured() {
      return dataPortal.isConfigured();
    },

    async searchOccurrences(query: ConcordanceQuery): Promise<ConcordanceQueryResponse> {
      const cached = cache.get(query);
      if (cached) {
        return cached;
      }

      if (!dataPortal.isConfigured()) {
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
            'Não consegui consultar agora. Tente de novo.',
        };
      }

      const offset = (Math.max(1, query.page) - 1) * query.pageSize;

      // Filtro Strong: ocorrências dos arquivos do interlinear +
      // texto ARC em lote, sem a tabela do Supabase. O termo
      // textual é ignorado neste modo, como na RPC antiga.
      if (query.strongFilter.trim()) {
        try {
          const codigo = query.strongFilter.trim().toUpperCase();
          const pagina = await ocorrenciasStrongComTexto(
            codigo,
            {
              testament: query.testament === 'ALL' ? null : query.testament,
              bookId: query.bookId === 'ALL' ? null : query.bookId,
              chapter: query.chapter,
              verse: query.verse,
              originalScript:
                query.originalScript === 'ALL' ? null : query.originalScript,
              sortBy: query.sortBy,
              comVizinhos: true,
            },
            query.pageSize,
            offset,
          );
          const totalPages = Math.max(
            1,
            Math.ceil(pagina.totalCount / query.pageSize),
          );
          const response: ConcordanceQueryResponse = {
            status: 'ready',
            totalOccurrences: pagina.totalCount,
            bookBreakdownCount: new Set(
              pagina.items.map((item) => item.bookId),
            ).size,
            page: query.page,
            pageSize: query.pageSize,
            totalPages,
            fromCache: false,
            items: pagina.items.map((item) => ({
              id: `${item.bookId}-${item.chapter}-${item.verse}-${item.tokenOrder}`,
              bookId: item.bookId,
              bookOrder: item.bookOrder,
              bookName: item.bookName,
              bookAbbr: item.bookAbbr,
              testament: item.testament,
              chapter: item.chapter,
              verse: item.verse,
              verseText: item.verseText,
              previousContext: item.prevVerse,
              nextContext: item.nextVerse,
              strongCodes: [codigo],
              originalWord: item.originalWord,
              bookOccurrenceCount: item.bookOccurrenceCount,
            })),
            message: `${pagina.totalCount} ocorrências.`,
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
              'Falha de conexão ao consultar a Concordância Bíblica.',
          };
        }
      }

      try {
        const resultado = await dataPortal.rpc<RawSupabaseConcordanceRow[]>(
          'dalet_concordance_search',
          {
            p_term: query.term.trim(),
            p_match_mode: query.matchMode,
            p_testament: query.testament === 'ALL' ? null : query.testament,
            p_book_id: query.bookId === 'ALL' ? null : query.bookId,
            p_chapter: query.chapter,
            p_verse: query.verse,
            p_original_script:
              query.originalScript === 'ALL' ? null : query.originalScript,
            p_strong_filter: null,
            p_sort_by: query.sortBy,
            p_limit: query.pageSize,
            p_offset: offset,
          },
          { headers: { Prefer: 'count=exact' } },
        );

        if (resultado.status === 'error' && resultado.error.kind !== 'http') {
          // Rede/resposta inválida: mesmo caminho de antes (catch abaixo).
          throw resultado.error;
        }
        if (resultado.status !== 'ok') {
          return {
            status: 'error',
            totalOccurrences: 0,
            bookBreakdownCount: 0,
            page: query.page,
            pageSize: query.pageSize,
            totalPages: 0,
            fromCache: false,
            items: [],
            message: `Não foi possível consultar a concordância agora. Tente novamente em instantes.`,
          };
        }

        const rows = resultado.data;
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
          message: `${totalOccurrences} ocorrências.`,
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
            'Falha de conexão ao consultar a Concordância Bíblica.',
        };
      }
    },
  };
}
