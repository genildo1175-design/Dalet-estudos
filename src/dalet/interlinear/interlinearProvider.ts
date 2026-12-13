import { BIBLICAL_BOOKS } from '../data/biblicalBooks';
import type {
  InterlinearTestament,
  InterlinearWordToken,
} from '../data/interlinearData';

interface SupabaseEnvConfig {
  url: string;
  anonKey: string;
}

/**
 * Mesma leitura de configuração dos demais providers (ex.:
 * hebrew-lexicon/lexiconProvider.ts): VITE_SUPABASE_URL e
 * VITE_SUPABASE_ANON_KEY. Sem elas, o módulo usa os trechos
 * demonstrativos — nunca inventa tokens.
 */
function readSupabaseConfig(): SupabaseEnvConfig | null {
  const env = (import.meta as { env?: Record<string, string | undefined> }).env;
  const url = env?.VITE_SUPABASE_URL?.trim();
  const anonKey = env?.VITE_SUPABASE_ANON_KEY?.trim();
  if (!url || !anonKey) return null;
  return { url: url.replace(/\/+$/, ''), anonKey };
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
    providerName: 'Bíblia Interlinear Dalet (Supabase · interlinear_words)',

    isSupabaseConfigured() {
      return readSupabaseConfig() !== null;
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

      const config = readSupabaseConfig();
      if (!config) {
        return {
          ...base,
          status: 'not_configured',
          supabaseConnected: false,
          tokens: [],
          notice:
            'Supabase não configurado neste ambiente; exibindo passagem demonstrativa.',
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
        const res = await fetch(
          `${config.url}/rest/v1/interlinear_words?${params.toString()}`,
          {
            headers: {
              apikey: config.anonKey,
              Authorization: `Bearer ${config.anonKey}`,
            },
          },
        );

        if (!res.ok) {
          return {
            ...base,
            status: 'error',
            supabaseConnected: true,
            tokens: [],
            notice: `A base interlinear não respondeu (HTTP ${res.status}).`,
            error: `HTTP ${res.status} ao consultar interlinear_words para ${reference}.`,
          };
        }

        const rows = (await res.json()) as InterlinearRow[];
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
              ? `Nenhum token interlinear encontrado para ${reference} na base.`
              : portugueseTranslationAvailable
                ? `${tokens.length} palavra(s) do interlinear completo (Supabase) para ${reference}.`
                : `${tokens.length} palavra(s) do interlinear completo (Supabase) para ${reference}. Tradução por palavra em português ainda não disponível (Fase 2b); cada palavra traz o significado lexical em inglês.`,
        };
      } catch (err) {
        return {
          ...base,
          status: 'error',
          supabaseConnected: true,
          tokens: [],
          notice: `Falha de rede ao consultar o interlinear no Supabase para ${reference}.`,
          error: err instanceof Error ? err.message : 'Erro de rede desconhecido.',
        };
      }
    },

    async getChapter(
      bookId: string,
      chapter: number,
    ): Promise<InterlinearChapterResult> {
      const config = readSupabaseConfig();
      if (!config) {
        return {
          status: 'not_configured',
          tokensByVerse: new Map(),
          notice:
            'Supabase não configurado neste ambiente; tokens do capítulo indisponíveis.',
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
          const res = await fetch(
            `${config.url}/rest/v1/interlinear_words?${params.toString()}`,
            {
              headers: {
                apikey: config.anonKey,
                Authorization: `Bearer ${config.anonKey}`,
              },
            },
          );
          if (!res.ok) {
            return {
              status: 'error',
              tokensByVerse: new Map(),
              notice: `A base interlinear não respondeu (HTTP ${res.status}).`,
            };
          }
          const page = (await res.json()) as InterlinearRow[];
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
              ? 'Nenhum token interlinear encontrado para este capítulo na base.'
              : '',
        };
      } catch {
        return {
          status: 'error',
          tokensByVerse: new Map(),
          notice: 'Falha de rede ao consultar o interlinear no Supabase.',
        };
      }
    },
  };
}
