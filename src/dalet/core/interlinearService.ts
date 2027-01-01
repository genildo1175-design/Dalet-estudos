import { BIBLICAL_BOOKS } from './biblicalBooks';
import { dataPortal, dataResultHttpStatus } from './dataPortal';
/**
 * Dono único do interlinear no core (arquitetura lote 3, 1 jan 2027).
 *
 * Leitor, Chave Exegética, ficha da palavra, Exegese e o módulo
 * Bíblia Interlinear consultam os tokens por aqui, sem o núcleo
 * importar a ferramenta interlinear nem ferramenta importar outra.
 * O lugar antigo (`interlinear/interlinearProvider.ts`) reexporta
 * para nenhum importador quebrar de uma vez. A consulta continua a
 * mesma: portal de dados do core, sem mudar tela nem comportamento.
 */

export type InterlinearTestament = 'AT' | 'NT';
export type InterlinearOrderMode = 'original' | 'portuguese';

export interface InterlinearWordToken {
  id: string;
  originalOrder: number;
  portugueseOrder: number;
  portugueseText: string;
  originalWord: string;
  transliteration: string;
  pronunciation: string;
  strongCode: string;
  lexicalMeaning: string;
  partOfSpeech: string;
  morphology: string;
  rootWord: string;
  linguisticNotes: string;
  relatedReferences: {
    reference: string;
    note: string;
  }[];
}

export interface InterlinearVerseRef {
  bookId: string;
  chapter: number;
  verse: number;
}

export type InterlinearVerseStatus =
  | 'ready'
  | 'not_configured'
  | 'error';

export interface InterlinearVerseResult {
  status: InterlinearVerseStatus;
  supabaseConnected: boolean;
  tokens: InterlinearWordToken[];
  bookId: string;
  bookName: string;
  chapter: number;
  verse: number;
  testament: InterlinearTestament;
  languageLabel: string;
  reference: string;
  /** True quando pelo menos um token traz portuguese_text do banco. */
  portugueseTranslationAvailable: boolean;
  /** True quando pelo menos um token traz portuguese_order do banco. */
  portugueseOrderAvailable: boolean;
  notice: string;
  error?: string;
}

export interface InterlinearChapterResult {
  status: InterlinearVerseStatus;
  /** Tokens do capítulo inteiro, indexados pelo número do versículo. */
  tokensByVerse: Map<number, InterlinearWordToken[]>;
  notice: string;
}

export interface InterlinearProvider {
  providerName: string;
  isSupabaseConfigured(): boolean;
  getVerse(ref: InterlinearVerseRef): Promise<InterlinearVerseResult>;
  /** Capítulo inteiro numa consulta só (Chave Exegética, glossário). */
  getChapter(
    bookId: string,
    chapter: number,
  ): Promise<InterlinearChapterResult>;
}

/** Linha de public.interlinear_words (só os campos usados aqui). */
interface InterlinearRow {
  book_id: string;
  chapter: number;
  verse: number;
  token_order: number;
  original_word: string;
  transliteration: string | null;
  pronunciation: string | null;
  strong_number: string | null;
  lexical_meaning: string | null;
  part_of_speech: string | null;
  morphology: string | null;
  morphology_code: string | null;
  root_word: string | null;
  portuguese_text: string | null;
  portuguese_order: number | null;
}

const INTERLINEAR_COLUMNS = [
  'book_id',
  'chapter',
  'verse',
  'token_order',
  'original_word',
  'transliteration',
  'pronunciation',
  'strong_number',
  'lexical_meaning',
  'part_of_speech',
  'morphology',
  'morphology_code',
  'root_word',
  'portuguese_text',
  'portuguese_order',
].join(',');

/**
 * Mapeia uma linha do banco para InterlinearWordToken.
 *
 * Honestidade sobre a tradução: portuguese_text é NULL em todos os
 * tokens (Fase 2b — nenhuma fonte aberta traz tradução PT por palavra).
 * Nesse caso portugueseText fica VAZIO (nunca inventado, e o
 * lexical_meaning em inglês NÃO é passado por tradução portuguesa: ele
 * vai para lexicalMeaning, onde o painel já o exibe como tal). O módulo
 * avisa isso ao usuário e exibe "Tradução por palavra indisponível".
 * portugueseOrder também é NULL: cai para token_order e o módulo avisa
 * que a ordem portuguesa ainda não está disponível.
 */
function mapRowToToken(row: InterlinearRow): InterlinearWordToken {
  const order = row.token_order;
  return {
    id: `${row.book_id}-${row.chapter}-${row.verse}-${order}`,
    originalOrder: order,
    portugueseOrder: row.portuguese_order ?? order,
    portugueseText: row.portuguese_text?.trim() ?? '',
    originalWord: row.original_word,
    transliteration: row.transliteration ?? '',
    pronunciation: row.pronunciation ?? '',
    strongCode: row.strong_number ?? '',
    lexicalMeaning: row.lexical_meaning ?? '',
    partOfSpeech: row.part_of_speech ?? 'Não classificado',
    morphology: row.morphology_code ?? row.morphology ?? '',
    rootWord: row.root_word ?? '',
    linguisticNotes: '',
    relatedReferences: [],
  };
}

export function createInterlinearProvider(): InterlinearProvider {
  return {
    providerName: 'Bíblia Interlinear Dalet',

    isSupabaseConfigured() {
      return dataPortal.isConfigured();
    },

    async getVerse(ref: InterlinearVerseRef): Promise<InterlinearVerseResult> {
      const book = BIBLICAL_BOOKS.find((b) => b.id === ref.bookId);
      const bookName = book?.name ?? ref.bookId;
      const testament: InterlinearTestament = book?.testament ?? 'AT';
      const languageLabel =
        testament === 'AT' ? 'Hebraico Bíblico (AT)' : 'Grego Koiné (NT)';
      const reference = `${bookName} ${ref.chapter}:${ref.verse}`;

      const base: Omit<
        InterlinearVerseResult,
        'status' | 'supabaseConnected' | 'tokens' | 'notice'
      > = {
        bookId: ref.bookId,
        bookName,
        chapter: ref.chapter,
        verse: ref.verse,
        testament,
        languageLabel,
        reference,
        portugueseTranslationAvailable: false,
        portugueseOrderAvailable: false,
      };

      if (!dataPortal.isConfigured()) {
        return {
          ...base,
          status: 'not_configured',
          supabaseConnected: false,
          tokens: [],
          notice:
            'Não consegui carregar agora. Exemplo:',
        };
      }

      try {
        const params = new URLSearchParams({
          select: INTERLINEAR_COLUMNS,
          book_id: `eq.${ref.bookId}`,
          chapter: `eq.${ref.chapter}`,
          verse: `eq.${ref.verse}`,
          order: 'token_order.asc',
          limit: '200',
        });
        const resultado = await dataPortal.table<InterlinearRow[]>(
          'interlinear_words',
          params,
        );

        if (resultado.status === 'error' && resultado.error.kind !== 'http') {
          throw resultado.error;
        }
        if (resultado.status !== 'ok') {
          const status = dataResultHttpStatus(resultado);
          return {
            ...base,
            status: 'error',
            supabaseConnected: true,
            tokens: [],
            notice: 'Não consegui carregar o interlinear agora. Tente de novo.',
            error: 'Não consegui carregar o interlinear agora.',
          };
        }

        const rows = resultado.data;
        const tokens = rows.map(mapRowToToken);
        const portugueseTranslationAvailable = rows.some(
          (r) => r.portuguese_text !== null && r.portuguese_text.trim() !== '',
        );
        const portugueseOrderAvailable = rows.some(
          (r) => r.portuguese_order !== null,
        );

        return {
          ...base,
          status: 'ready',
          supabaseConnected: true,
          tokens,
          portugueseTranslationAvailable,
          portugueseOrderAvailable,
          notice:
            tokens.length === 0
              ? `Nenhuma palavra do interlinear encontrada para ${reference}.`
              : portugueseTranslationAvailable
                ? `Interlinear de ${reference}.`
                : `Interlinear de ${reference}. Tradução por palavra em português ainda não disponível; cada palavra traz o significado lexical em inglês.`,
        };
      } catch (err) {
        return {
          ...base,
          status: 'error',
          supabaseConnected: true,
          tokens: [],
          notice: `Não foi possível consultar o interlinear de ${reference} agora.`,
          error: err instanceof Error ? err.message : 'Erro de rede desconhecido.',
        };
      }
    },

    async getChapter(
      bookId: string,
      chapter: number,
    ): Promise<InterlinearChapterResult> {
      if (!dataPortal.isConfigured()) {
        return {
          status: 'not_configured',
          tokensByVerse: new Map(),
          notice:
            'Não consegui carregar as palavras do capítulo agora.',
        };
      }
      try {
        // Capítulo inteiro numa carga só, paginando de 1.000 em 1.000:
        // o PostgREST corta cada resposta nesse teto, e capítulos
        // longos (Salmo 119 passa de 1.000 tokens) truncariam em
        // silêncio com um limit maior.
        const PAGE_SIZE = 1000;
        const rows: InterlinearRow[] = [];
        for (let offset = 0; ; offset += PAGE_SIZE) {
          const params = new URLSearchParams({
            select: INTERLINEAR_COLUMNS,
            book_id: `eq.${bookId}`,
            chapter: `eq.${chapter}`,
            order: 'verse.asc,token_order.asc',
            limit: String(PAGE_SIZE),
            offset: String(offset),
          });
          const resultado = await dataPortal.table<InterlinearRow[]>(
            'interlinear_words',
            params,
          );
          if (resultado.status === 'error' && resultado.error.kind !== 'http') {
            throw resultado.error;
          }
          if (resultado.status !== 'ok') {
            return {
              status: 'error',
              tokensByVerse: new Map(),
              notice: 'Não consegui carregar o interlinear agora. Tente de novo.',
            };
          }
          const page = resultado.data;
          rows.push(...page);
          if (page.length < PAGE_SIZE) break;
        }
        const tokensByVerse = new Map<number, InterlinearWordToken[]>();
        for (const row of rows) {
          const list = tokensByVerse.get(row.verse) ?? [];
          list.push(mapRowToToken(row));
          tokensByVerse.set(row.verse, list);
        }
        return {
          status: 'ready',
          tokensByVerse,
          notice:
            rows.length === 0
              ? 'Nenhuma palavra do interlinear encontrada para este capítulo.'
              : '',
        };
      } catch {
        return {
          status: 'error',
          tokensByVerse: new Map(),
          notice: 'Não foi possível consultar o interlinear agora.',
        };
      }
    },
  };
}
