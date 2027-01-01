import { BIBLICAL_BOOKS } from './biblicalBooks';
import {
  linhasInterlinearCapitulo,
  linhasInterlinearVersiculo,
  type LinhaInterlinear,
} from './interlinearArquivos';
import { explicarMorfologia } from './morfologiaExplicada';
/**
 * Dono único do interlinear no core (arquitetura lote 3, 1 jan 2027).
 *
 * Leitor, Chave Exegética, ficha da palavra, Exegese e o módulo
 * Bíblia Interlinear consultam os tokens por aqui, sem o núcleo
 * importar a ferramenta interlinear nem ferramenta importar outra.
 * O lugar antigo (`interlinear/interlinearProvider.ts`) reexporta
 * para nenhum importador quebrar de uma vez.
 *
 * Desde 1 jan 2027 os tokens vêm dos arquivos estáticos por livro
 * (core/interlinearArquivos.ts), exportados sem perda da tabela
 * interlinear_words do Supabase (291 MB). Mesmos campos, mesma tela;
 * a tabela continua no Supabase até a exclusão aprovada em etapa
 * própria. Os campos supabaseConnected/isSupabaseConfigured ficam
 * no contrato por compatibilidade e valem "base disponível".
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
  /** Código morfológico explicado em português simples (Fase 1). */
  morphologyExplained?: string;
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
  /** Créditos da edição do livro aberto (Fase 1). */
  fontes: string[];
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


/**
 * Mapeia uma linha do banco para InterlinearWordToken.
 *
 * Honestidade sobre a tradução: portuguese_text é NULL na maioria dos
 * tokens; na Fase 1 (1 jan 2027) Gênesis e João trazem glossa PT por
 * ocorrência gerada por IA, sempre com o selo na tela.
 * Nesse caso portugueseText fica VAZIO (nunca inventado, e o
 * lexical_meaning em inglês NÃO é passado por tradução portuguesa: ele
 * vai para lexicalMeaning, onde o painel já o exibe como tal). O módulo
 * avisa isso ao usuário e exibe "Tradução por palavra indisponível".
 * portugueseOrder também é NULL: cai para token_order e o módulo avisa
 * que a ordem portuguesa ainda não está disponível.
 */
function mapRowToToken(
  row: LinhaInterlinear,
  testament: InterlinearTestament,
): InterlinearWordToken {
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
    morphologyExplained: explicarMorfologia(
      row.morphology_code ?? row.morphology ?? '',
      testament,
    ),
    rootWord: row.root_word ?? '',
    linguisticNotes: '',
    relatedReferences: [],
  };
}

export function createInterlinearProvider(): InterlinearProvider {
  return {
    providerName: 'Bíblia Interlinear Dalet',

    isSupabaseConfigured() {
      // Base em arquivos estáticos: sempre disponível no servidor.
      return true;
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
        fontes: [],
      };

      try {
        const rows = await linhasInterlinearVersiculo(
          ref.bookId,
          ref.chapter,
          ref.verse,
        );
        const tokens = rows.map((r) => mapRowToToken(r, testament));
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
          fontes: rows[0]?.fontes ?? [],
          notice:
            tokens.length === 0
              ? `Nenhuma palavra do interlinear encontrada para ${reference}.`
              : portugueseTranslationAvailable
                ? `Interlinear de ${reference}. Glossa em português de cada palavra: glossa por IA · não revisada.`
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
      try {
        // Capítulo inteiro do arquivo do livro, sem o teto de 1.000
        // linhas por resposta que truncava Salmo 119 na consulta antiga.
        const linhas = await linhasInterlinearCapitulo(bookId, chapter);
        const tokensByVerse = new Map<number, InterlinearWordToken[]>();
        let total = 0;
        for (const [verse, rows] of linhas) {
          total += rows.length;
          tokensByVerse.set(
          verse,
          rows.map((r) =>
            mapRowToToken(r, BIBLICAL_BOOKS.find((b) => b.id === bookId)?.testament ?? 'AT'),
          ),
        );
        }
        return {
          status: 'ready',
          tokensByVerse,
          notice:
            total === 0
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
