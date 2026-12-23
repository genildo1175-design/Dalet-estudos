/**
 * Provedor do Matthew Henry completo (16 dez 2026, LOCAL).
 *
 * Lê da base do Supabase, pelo portal de dados do core
 * (`core/dataPortal.ts`), só o capítulo aberto, via RPC
 * `dalet_full_commentary_chapter` (migration 010). Nada é baixado
 * antes de a aba "Texto completo" do cartão do Henry ser aberta:
 * quem chama é só esse painel, e só com o livro/capítulo da tela.
 * Sem biblioteca cliente do Supabase e sem chave nova — o portal já
 * carrega a configuração pública existente.
 *
 * Cache de sessão por capítulo, em memória: capítulo com texto já
 * consultado não volta à rede nesta sessão. Capítulo ainda sem
 * tradução e falha de rede NÃO entram no cache, para "tentar de
 * novo" e uma nova consulta depois de um lote novo funcionarem sem
 * fechar o aplicativo.
 *
 * Três resultados separados, sem confundir ausência com falha:
 * - `ok`: a base devolveu seções do capítulo pedido;
 * - `sem-traducao`: a base respondeu e não há seção deste capítulo
 *   (estado honesto, sem promessa de tradução a caminho);
 * - `erro`: rede, HTTP, base não configurada ou resposta inválida.
 *   Falha nunca vira "sem tradução".
 *
 * Seções de outro livro/capítulo que viessem numa resposta são
 * descartadas aqui, antes da tela: trocar de capítulo com o painel
 * aberto não pode vazar seção do capítulo anterior.
 */
import { dataPortal, type DataPortal } from '../../core/dataPortal';

export const HENRY_AUTHOR_ID = 'matthew-henry';
export const HENRY_COMPLETO_WORK_ID = 'henry-completo';

/** Selo padrão quando a obra na base não traz o seu. */
export const HENRY_COMPLETO_SEAL = 'Tradução por IA · não revisada';

export interface FullCommentaryWork {
  id: string;
  authorName: string;
  title: string;
  /** Cobertura declarada pela obra na base (sem fingir Bíblia inteira). */
  coverageDeclared: string;
  sourceEdition: string;
  sourceUrl: string;
  license: string;
  translationLabel: string;
}

export interface FullCommentarySection {
  id: string;
  bookId: string;
  chapter: number;
  kind: 'chapter_intro' | 'section' | 'book_intro';
  verseStart: number | null;
  verseEnd: number | null;
  sectionOrder: number;
  title: string;
  quoteText: string | null;
  body: string;
  paragraphCount: number;
  wordCount: number;
  /** 'henry' | 'continuadores' (Romanos–Apocalipse) | 'autor'. */
  authorship: string;
  attributedAuthor: string;
  translationStatus: string;
  translationNotes: string | null;
}

export interface FullCommentaryChapter {
  work: FullCommentaryWork | null;
  sections: FullCommentarySection[];
}

export type HenryCompletoResult =
  | { status: 'ok'; chapter: FullCommentaryChapter }
  | { status: 'sem-traducao'; work: FullCommentaryWork | null }
  | { status: 'erro'; message: string };

function asString(value: unknown): string {
  return typeof value === 'string' ? value : '';
}

function asNullableString(value: unknown): string | null {
  return typeof value === 'string' && value.trim() ? value : null;
}

function asNumber(value: unknown): number {
  return typeof value === 'number' && Number.isFinite(value) ? value : 0;
}

function asNullableNumber(value: unknown): number | null {
  return typeof value === 'number' && Number.isFinite(value) ? value : null;
}

function parseWork(raw: unknown): FullCommentaryWork | null {
  if (!raw || typeof raw !== 'object') return null;
  const work = raw as Record<string, unknown>;
  if (!asString(work.id)) return null;
  return {
    id: asString(work.id),
    authorName: asString(work.author_name),
    title: asString(work.title),
    coverageDeclared: asString(work.coverage_declared),
    sourceEdition: asString(work.source_edition),
    sourceUrl: asString(work.source_url),
    license: asString(work.license),
    translationLabel: asString(work.translation_label),
  };
}

function parseSection(
  raw: unknown,
  bookId: string,
  chapter: number,
): FullCommentarySection | null {
  if (!raw || typeof raw !== 'object') return null;
  const section = raw as Record<string, unknown>;
  const kind = asString(section.kind);
  if (kind !== 'chapter_intro' && kind !== 'section' && kind !== 'book_intro') {
    return null;
  }
  // Anti-vazamento: só entra seção do livro/capítulo pedidos.
  if (asString(section.book_id) !== bookId) return null;
  if (asNullableNumber(section.chapter) !== chapter) return null;
  const body = asString(section.body);
  if (!body.trim()) return null;
  const verseStart = asNullableNumber(section.verse_start);
  const verseEnd = asNullableNumber(section.verse_end);
  if (kind === 'section' && (verseStart === null || verseEnd === null)) {
    return null;
  }
  return {
    id: asString(section.id),
    bookId,
    chapter,
    kind,
    verseStart,
    verseEnd,
    sectionOrder: asNumber(section.section_order),
    title: asString(section.title),
    quoteText: asNullableString(section.quote_text),
    body,
    paragraphCount: asNumber(section.paragraph_count),
    wordCount: asNumber(section.word_count),
    authorship: asString(section.authorship),
    attributedAuthor: asString(section.attributed_author),
    translationStatus: asString(section.translation_status),
    translationNotes: asNullableString(section.translation_notes),
  };
}

/** Parágrafos do corpo (separados por linha em branco na base). */
export function splitParagraphs(body: string): string[] {
  return body
    .split(/\n\s*\n/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);
}

/**
 * Chave React única da seção, com obra, livro e capítulo: faixas de
 * versículos iguais se repetem e o capítulo muda com o painel
 * aberto — chave só pela faixa já vazou seção de capítulo anterior
 * uma vez (ver scripts/check-comentarios.ts).
 */
export function fullSectionKey(
  section: FullCommentarySection,
  sectionIndex: number,
): string {
  return `${HENRY_COMPLETO_WORK_ID}:${section.bookId}:${section.chapter}:${section.id || `${section.sectionOrder}:${section.verseStart}-${section.verseEnd}`}:${sectionIndex}`;
}

/** Autoria honesta da seção, para o selo na tela. */
export function authorshipLabel(section: FullCommentarySection): string {
  if (section.authorship === 'continuadores') {
    return section.attributedAuthor
      ? `continuadores de Henry · ${section.attributedAuthor}`
      : 'continuadores de Henry';
  }
  return section.attributedAuthor || 'Matthew Henry';
}

export function createHenryCompletoProvider(portal: DataPortal = dataPortal) {
  // Cache de sessão: só capítulos COM texto. Ausência e erro ficam
  // fora, para poderem ser reconsultados na mesma sessão.
  const cache = new Map<string, FullCommentaryChapter>();
  const inFlight = new Map<string, Promise<HenryCompletoResult>>();

  async function fetchChapter(
    bookId: string,
    chapter: number,
  ): Promise<HenryCompletoResult> {
    const cacheKey = `${HENRY_COMPLETO_WORK_ID}:${bookId}:${chapter}`;
    const cached = cache.get(cacheKey);
    if (cached) return { status: 'ok', chapter: cached };
    const pending = inFlight.get(cacheKey);
    if (pending) return pending;

    const promise = (async (): Promise<HenryCompletoResult> => {
      const result = await portal.rpc<unknown>(
        'dalet_full_commentary_chapter',
        {
          p_work_id: HENRY_COMPLETO_WORK_ID,
          p_book_id: bookId,
          p_chapter: chapter,
        },
      );
      if (result.status !== 'ok') {
        // not_configured / absent / error: tudo é falha de consulta,
        // nunca "capítulo sem tradução".
        return {
          status: 'erro',
          message:
            result.status === 'absent'
              ? 'A consulta do texto completo não respondeu como esperado.'
              : result.error.message,
        };
      }
      const payload = result.data;
      if (!payload || typeof payload !== 'object') {
        return { status: 'erro', message: 'Não consegui carregar o texto agora. Tente de novo.' };
      }
      const { work: rawWork, sections: rawSections } = payload as {
        work?: unknown;
        sections?: unknown;
      };
      if (!Array.isArray(rawSections)) {
        return { status: 'erro', message: 'Não consegui carregar o texto agora. Tente de novo.' };
      }
      const work = parseWork(rawWork);
      const sections = rawSections
        .map((raw) => parseSection(raw, bookId, chapter))
        .filter((section): section is FullCommentarySection => section !== null)
        .sort((a, b) => a.sectionOrder - b.sectionOrder);
      if (sections.length === 0) {
        return { status: 'sem-traducao', work };
      }
      const chapterData: FullCommentaryChapter = { work, sections };
      cache.set(cacheKey, chapterData);
      return { status: 'ok', chapter: chapterData };
    })();

    inFlight.set(cacheKey, promise);
    try {
      return await promise;
    } finally {
      inFlight.delete(cacheKey);
    }
  }

  return { fetchChapter };
}

export type HenryCompletoProvider = ReturnType<
  typeof createHenryCompletoProvider
>;

/** Provedor padrão do painel (portal padrão, cache da sessão). */
export const henryCompletoProvider: HenryCompletoProvider =
  createHenryCompletoProvider();
