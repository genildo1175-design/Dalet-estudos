import type { BibleTranslationId } from '../core/biblicalContext';
import { BIBLICAL_BOOKS, type BiblicalBook } from '../data/biblicalBooks';
import { dataPortal } from '../core/dataPortal';
import { lerCapituloBaixado } from '../downloads/downloadsOffline';

export type { BibleTranslationId } from '../core/biblicalContext';

export interface BibleTranslationInfo {
  id: BibleTranslationId;
  code: BibleTranslationId;
  name: string;
  shortLabel: string;
  tableSource: 'verses' | 'verses_cvc';
  language: 'pt';
  description: string;
}

export interface BibleVerseRecord {
  bookId: string;
  bookName: string;
  bookAbbr: string;
  chapter: number;
  verseNumber: number;
  text: string;
  translationId: BibleTranslationId;
  sourceTable: 'verses' | 'verses_cvc';
}

export interface BibleChapterResult {
  book: BiblicalBook;
  chapter: number;
  translation: BibleTranslationInfo;
  verses: BibleVerseRecord[];
  verseCount: number;
  fromCache: boolean;
  source: 'supabase' | 'api_proxy';
}

export interface BiblePassageResult {
  book: BiblicalBook;
  chapter: number;
  startVerse: number;
  endVerse: number;
  translation: BibleTranslationInfo;
  verses: BibleVerseRecord[];
  fromCache: boolean;
}

export interface BibleVerseReferenceInput {
  bookIdOrName: string;
  chapter: number;
  verse: number;
}

export interface BibleSearchParams {
  query: string;
  translationId?: BibleTranslationId;
  bookIdOrName?: string;
  page?: number;
  pageSize?: number;
}

export interface BibleSearchResult {
  items: BibleVerseRecord[];
  totalCount: number;
  page: number;
  pageSize: number;
  totalPages: number;
  translationId: BibleTranslationId;
}

export interface BiblicalTextService {
  getAvailableTranslations: () => BibleTranslationInfo[];
  getAvailableBooks: () => BiblicalBook[];
  resolveBook: (bookIdOrName: string) => BiblicalBook | null;
  resolveReference: (
    referenceInput: string,
  ) => { book: BiblicalBook; chapter: number; verse: number } | null;
  getBookChapters: (
    bookIdOrName: string,
    translationId?: BibleTranslationId,
  ) => Promise<number[]>;
  getChapterVerses: (
    bookIdOrName: string,
    chapter: number,
    translationId?: BibleTranslationId,
  ) => Promise<BibleChapterResult>;
  getVerse: (
    bookIdOrName: string,
    chapter: number,
    verse: number,
    translationId?: BibleTranslationId,
  ) => Promise<BibleVerseRecord | null>;
  getPassage: (
    bookIdOrName: string,
    chapter: number,
    startVerse: number,
    endVerse: number,
    translationId?: BibleTranslationId,
  ) => Promise<BiblePassageResult>;
  getVersesList: (
    references: BibleVerseReferenceInput[],
    translationId?: BibleTranslationId,
  ) => Promise<BibleVerseRecord[]>;
  searchVerses: (params: BibleSearchParams) => Promise<BibleSearchResult>;
  clearCache: () => void;
  getCacheMetrics: () => { memoryEntries: number; sessionEntries: number };
}

export const BIBLE_TRANSLATIONS: BibleTranslationInfo[] = [
  {
    id: 'ARC',
    code: 'ARC',
    name: 'Almeida Revista e Corrigida (ARC)',
    shortLabel: 'ARC',
    tableSource: 'verses',
    language: 'pt',
    description: 'Edição Almeida Revista e Corrigida completa (66 livros · tabela oficial verses).',
  },
  {
    id: 'CVC',
    code: 'CVC',
    name: 'Versão CVC (Texto Bíblico Integral)',
    shortLabel: 'CVC',
    tableSource: 'verses_cvc',
    language: 'pt',
    description: 'Tradução CVC completa em português (66 livros · tabela verses_cvc).',
  },
];

const CVC_BOOK_NAME_OVERRIDES: Record<string, string> = {
  can: 'canticos',
  lam: 'lamentacoes de jeremias',
};

const ALTERNATE_BOOK_ALIASES: Record<string, string> = {
  canticos: 'can',
  'cantico dos canticos': 'can',
  'cantares de salomao': 'can',
  'lamentacoes de jeremias': 'lam',
  salmo: 'sal',
  atos: 'ato',
  'atos dos apostolos': 'ato',
  revelacao: 'apo',
  apocalipse: 'apo',
};

function normalizeText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

export function getCvcBookKey(book: BiblicalBook): string {
  return CVC_BOOK_NAME_OVERRIDES[book.id] ?? normalizeText(book.name);
}

function escapeIlikePattern(value: string): string {
  return value.replace(/[\\%_]/g, '\\$&');
}

interface VerseRow {
  book?: string | null;
  chapter?: number | null;
  verse?: number | null;
  text?: string | null;
}

/** Total exato do PostgREST (`Prefer: count=exact` → content-range). */
function totalFromContentRange(headers: Headers): number | null {
  const range = headers.get('content-range') ?? '';
  const total = Number(range.split('/')[1]);
  return Number.isFinite(total) ? total : null;
}

const CHAPTER_CACHE_KEY = 'dalet_bible_chapters_cache_v1';
const MAX_MEMORY_CHAPTERS = 120;
const MAX_SESSION_CHAPTERS = 24;

interface SessionCachePayload {
  order: string[];
  entries: Record<string, BibleChapterResult>;
}

function readStoredChapter(key: string): BibleChapterResult | null {
  try {
    if (typeof window === 'undefined') return null;
    // Aparelho manda: localStorage sobrevive a fechar o app;
    // sessionStorage é só leitura do formato anterior.
    const raw =
      window.localStorage?.getItem(CHAPTER_CACHE_KEY) ??
      window.sessionStorage?.getItem(CHAPTER_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as SessionCachePayload;
    const hit = parsed?.entries?.[key];
    if (!hit || !Array.isArray(hit.verses)) return null;
    return { ...hit, fromCache: true };
  } catch {
    return null;
  }
}

function writeStoredChapter(key: string, result: BibleChapterResult): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    const raw = window.localStorage.getItem(CHAPTER_CACHE_KEY);
    const parsed: SessionCachePayload = raw
      ? (JSON.parse(raw) as SessionCachePayload)
      : { order: [], entries: {} };
    const nextOrder = [key, ...parsed.order.filter((k) => k !== key)];
    const trimmedOrder = nextOrder.slice(0, MAX_SESSION_CHAPTERS);
    const nextEntries: Record<string, BibleChapterResult> = {};
    for (const k of trimmedOrder) {
      if (k === key) {
        nextEntries[k] = { ...result, fromCache: true };
      } else if (parsed.entries[k]) {
        nextEntries[k] = parsed.entries[k];
      }
    }
    window.localStorage.setItem(
      CHAPTER_CACHE_KEY,
      JSON.stringify({ order: trimmedOrder, entries: nextEntries }),
    );
  } catch {
    // Quota ou modo privado ignorado sem erro
  }
}

function getSessionCacheCount(): number {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return 0;
    const raw = window.localStorage.getItem(CHAPTER_CACHE_KEY);
    if (!raw) return 0;
    const parsed = JSON.parse(raw) as SessionCachePayload;
    return Array.isArray(parsed?.order) ? parsed.order.length : 0;
  } catch {
    return 0;
  }
}

function deduplicateAndSortVerses(
  rows: Array<{ verse?: number | null; text?: string | null }>,
  book: BiblicalBook,
  chapter: number,
  translation: BibleTranslationInfo,
): BibleVerseRecord[] {
  const byVerseNumber = new Map<number, BibleVerseRecord>();

  for (const row of rows) {
    const verseNum = Number(row.verse);
    const text = typeof row.text === 'string' ? row.text.trim() : '';
    if (!Number.isInteger(verseNum) || verseNum <= 0 || !text) {
      continue;
    }
    if (!byVerseNumber.has(verseNum)) {
      byVerseNumber.set(verseNum, {
        bookId: book.id,
        bookName: book.name,
        bookAbbr: book.abbr,
        chapter,
        verseNumber: verseNum,
        text,
        translationId: translation.id,
        sourceTable: translation.tableSource,
      });
    }
  }

  return Array.from(byVerseNumber.values()).sort(
    (a, b) => a.verseNumber - b.verseNumber,
  );
}

class SupabaseBiblicalTextService implements BiblicalTextService {
  private readonly memoryCache = new Map<string, BibleChapterResult>();
  private readonly inFlightChapters = new Map<string, Promise<BibleChapterResult>>();
  private readonly inFlightVerses = new Map<string, Promise<BibleVerseRecord | null>>();

  getAvailableTranslations(): BibleTranslationInfo[] {
    return BIBLE_TRANSLATIONS;
  }

  getAvailableBooks(): BiblicalBook[] {
    return BIBLICAL_BOOKS;
  }

  resolveBook(bookIdOrName: string): BiblicalBook | null {
    const raw = bookIdOrName.trim();
    if (!raw) return null;

    const byId = BIBLICAL_BOOKS.find((b) => b.id === raw.toLowerCase());
    if (byId) return byId;

    const norm = normalizeText(raw).replace(/\s+/g, ' ');
    const aliasId = ALTERNATE_BOOK_ALIASES[norm];
    if (aliasId) {
      return BIBLICAL_BOOKS.find((b) => b.id === aliasId) ?? null;
    }

    return (
      BIBLICAL_BOOKS.find(
        (b) =>
          normalizeText(b.name) === norm ||
          normalizeText(b.abbr) === norm ||
          getCvcBookKey(b) === norm,
      ) ?? null
    );
  }

  resolveReference(
    referenceInput: string,
  ): { book: BiblicalBook; chapter: number; verse: number } | null {
    const cleaned = referenceInput.trim();
    if (!cleaned) return null;

    const normInput = normalizeText(cleaned);
    for (const book of BIBLICAL_BOOKS) {
      const candidates = [
        normalizeText(book.name),
        normalizeText(book.abbr),
        getCvcBookKey(book),
      ];
      for (const name of candidates) {
        const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const match = normInput.match(
          new RegExp(`(?:^|\\s)${escaped}\\s+(\\d+)(?::(\\d+))?`),
        );
        if (match) {
          const ch = Math.min(
            Math.max(1, Number.parseInt(match[1], 10) || 1),
            book.chapters,
          );
          const v = Math.max(1, Number.parseInt(match[2] || '1', 10) || 1);
          return { book, chapter: ch, verse: v };
        }
      }
    }
    return null;
  }

  async getBookChapters(
    bookIdOrName: string,
    _translationId: BibleTranslationId = 'ARC',
  ): Promise<number[]> {
    const book = this.resolveBook(bookIdOrName);
    if (!book) {
      throw new Error(`Livro bíblico não identificado: "${bookIdOrName}".`);
    }
    return Array.from({ length: book.chapters }, (_, i) => i + 1);
  }

  async getChapterVerses(
    bookIdOrName: string,
    chapter: number,
    translationId: BibleTranslationId = 'ARC',
  ): Promise<BibleChapterResult> {
    const book = this.resolveBook(bookIdOrName);
    if (!book) {
      throw new Error(`Livro bíblico não encontrado: "${bookIdOrName}".`);
    }

    const validChapter = Math.min(Math.max(1, Math.trunc(chapter)), book.chapters);
    const translation =
      BIBLE_TRANSLATIONS.find((t) => t.id === translationId) ??
      BIBLE_TRANSLATIONS[0];
    const cacheKey = `${translation.id}:${book.id}:${validChapter}`;

    // 1. Cache LRU em memória
    const memHit = this.memoryCache.get(cacheKey);
    if (memHit) {
      // Renova posição LRU
      this.memoryCache.delete(cacheKey);
      this.memoryCache.set(cacheKey, { ...memHit, fromCache: true });
      return { ...memHit, fromCache: true };
    }

    // 2. Capítulo guardado no aparelho: retomar a leitura abre
    // na hora, sem esperar a rede pelo texto já lido aqui.
    const storedHit = readStoredChapter(cacheKey);
    if (storedHit && storedHit.verses.length > 0) {
      this.setMemoryCache(cacheKey, storedHit);
      return storedHit;
    }

    // 2b. Pacote Base baixado (Downloads): capítulo guardado no
    // aparelho abre sem internet, antes de qualquer rede.
    const baixado = await lerCapituloBaixado(translation.id, book.id, validChapter);
    if (baixado && baixado.length > 0) {
      const verses = deduplicateAndSortVerses(baixado, book, validChapter, translation);
      if (verses.length > 0) {
        const resultado: BibleChapterResult = {
          book, chapter: validChapter, translation, verses,
          verseCount: verses.length, fromCache: true, source: 'supabase',
        };
        this.setMemoryCache(cacheKey, resultado);
        return resultado;
      }
    }

    // 3. Deduplicação de requisições simultâneas em voo
    const existingPromise = this.inFlightChapters.get(cacheKey);
    if (existingPromise) {
      return existingPromise;
    }

    const fetchPromise = this.fetchChapterFromSource(
      book,
      validChapter,
      translation,
    )
      .then((result) => {
        this.setMemoryCache(cacheKey, result);
        writeStoredChapter(cacheKey, result);
        return result;
      })
      .finally(() => {
        this.inFlightChapters.delete(cacheKey);
      });

    this.inFlightChapters.set(cacheKey, fetchPromise);
    return fetchPromise;
  }

  private setMemoryCache(key: string, result: BibleChapterResult): void {
    if (this.memoryCache.size >= MAX_MEMORY_CHAPTERS) {
      const oldestKey = this.memoryCache.keys().next().value;
      if (oldestKey) this.memoryCache.delete(oldestKey);
    }
    this.memoryCache.set(key, result);
  }

  private async fetchChapterFromSource(
    book: BiblicalBook,
    chapter: number,
    translation: BibleTranslationInfo,
  ): Promise<BibleChapterResult> {
    if (dataPortal.isConfigured()) {
      // REST direto pelo portal de dados, sem a biblioteca cliente
      // do Supabase no pacote (velocidade da abertura, 15 dez 2026).
      const isArc = translation.tableSource === 'verses';
      const params = new URLSearchParams({
        select: isArc
          ? 'id,book_id,book,book_abbrev,chapter,verse,text,language,version'
          : 'id,book,chapter,verse,text',
        // Tabela verses_cvc utiliza nomes exatos em minúsculas sem acentos
        book: `eq.${isArc ? book.name : getCvcBookKey(book)}`,
        chapter: `eq.${chapter}`,
        order: 'verse.asc',
      });
      if (isArc) params.set('version', 'eq.ARC');

      let rows: VerseRow[];
      try {
        const result = await dataPortal.tableOrThrow<VerseRow[]>(
          translation.tableSource,
          params,
        );
        rows = result.data ?? [];
      } catch (error) {
        throw new Error(
          `Erro ao consultar ${book.name} ${chapter} (${translation.code}): ${
            error instanceof Error ? error.message : 'falha de consulta'
          }`,
        );
      }

      const verses = deduplicateAndSortVerses(
        rows,
        book,
        chapter,
        translation,
      );
      if (verses.length === 0) {
        throw new Error(
          `Nenhum versículo retornado para ${book.name} ${chapter} (${translation.code}).`,
        );
      }

      return {
        book,
        chapter,
        translation,
        verses,
        verseCount: verses.length,
        fromCache: false,
        source: 'supabase',
      };
    }

    // Fallback seguro via proxy read-only do servidor quando VITE_* não foi injetado no bundle
    const res = await fetch(
      `/api/bible/chapter?bookId=${encodeURIComponent(book.id)}&chapter=${chapter}&version=${translation.id}`,
    );
    const payload = (await res.json().catch(() => null)) as
      | (BibleChapterResult & { error?: string })
      | null;

    if (!res.ok || !payload || !Array.isArray(payload.verses)) {
      throw new Error(
        payload?.error ||
          'Não foi possível carregar o texto bíblico. Verifique sua conexão e tente novamente.',
      );
    }

    return {
      ...payload,
      fromCache: false,
      source: 'api_proxy',
    };
  }

  async getVerse(
    bookIdOrName: string,
    chapter: number,
    verse: number,
    translationId: BibleTranslationId = 'ARC',
  ): Promise<BibleVerseRecord | null> {
    const book = this.resolveBook(bookIdOrName);
    if (!book) {
      throw new Error(`Livro bíblico não encontrado: "${bookIdOrName}".`);
    }
    const validChapter = Math.min(Math.max(1, Math.trunc(chapter)), book.chapters);
    const validVerse = Math.trunc(verse);
    if (!Number.isInteger(validVerse) || validVerse < 1) return null;
    const translation =
      BIBLE_TRANSLATIONS.find((t) => t.id === translationId) ??
      BIBLE_TRANSLATIONS[0];
    const cacheKey = `${translation.id}:${book.id}:${validChapter}`;

    // Capítulo já na memória, na sessão ou a caminho: reaproveita,
    // sem pedido novo (é o caso do versículo do capítulo aberto).
    if (
      this.memoryCache.has(cacheKey) ||
      this.inFlightChapters.has(cacheKey) ||
      readStoredChapter(cacheKey)
    ) {
      const chapterData = await this.getChapterVerses(
        book.id,
        validChapter,
        translation.id,
      );
      return chapterData.verses.find((v) => v.verseNumber === validVerse) ?? null;
    }

    // Sem o capítulo em mãos, pede só a linha do versículo
    // (20 dez 2026): antes baixava o capítulo inteiro para mostrar
    // um versículo — Palavra de hoje na abertura, comparação
    // ARC × CVC e quiz. Sem guardar o resultado: pedido repetido
    // depois busca de novo, nunca serve texto velho; só pedidos
    // iguais ao mesmo tempo dividem a mesma viagem.
    if (!dataPortal.isConfigured()) {
      const chapterData = await this.getChapterVerses(
        book.id,
        validChapter,
        translation.id,
      );
      return chapterData.verses.find((v) => v.verseNumber === validVerse) ?? null;
    }

    const verseKey = `${cacheKey}:${validVerse}`;
    const existing = this.inFlightVerses.get(verseKey);
    if (existing) return existing;

    const isArc = translation.tableSource === 'verses';
    const params = new URLSearchParams({
      select: 'id,verse,text',
      book: `eq.${isArc ? book.name : getCvcBookKey(book)}`,
      chapter: `eq.${validChapter}`,
      verse: `eq.${validVerse}`,
      order: 'id.asc',
      limit: '1',
    });
    if (isArc) params.set('version', 'eq.ARC');

    const request = dataPortal
      .tableOrThrow<VerseRow[]>(translation.tableSource, params)
      .then((result) => {
        const verses = deduplicateAndSortVerses(
          result.data ?? [],
          book,
          validChapter,
          translation,
        );
        return verses.find((v) => v.verseNumber === validVerse) ?? null;
      })
      .catch((error) => {
        throw new Error(
          `Erro ao consultar ${book.name} ${validChapter}:${validVerse} (${translation.code}): ${
            error instanceof Error ? error.message : 'falha de consulta'
          }`,
        );
      })
      .finally(() => {
        this.inFlightVerses.delete(verseKey);
      });
    this.inFlightVerses.set(verseKey, request);
    return request;
  }

  async getPassage(
    bookIdOrName: string,
    chapter: number,
    startVerse: number,
    endVerse: number,
    translationId: BibleTranslationId = 'ARC',
  ): Promise<BiblePassageResult> {
    const chapterData = await this.getChapterVerses(
      bookIdOrName,
      chapter,
      translationId,
    );
    const minV = Math.max(1, Math.min(startVerse, endVerse));
    const maxV = Math.max(startVerse, endVerse);
    return {
      book: chapterData.book,
      chapter: chapterData.chapter,
      startVerse: minV,
      endVerse: maxV,
      translation: chapterData.translation,
      verses: chapterData.verses.filter(
        (v) => v.verseNumber >= minV && v.verseNumber <= maxV,
      ),
      fromCache: chapterData.fromCache,
    };
  }

  async getVersesList(
    references: BibleVerseReferenceInput[],
    translationId: BibleTranslationId = 'ARC',
  ): Promise<BibleVerseRecord[]> {
    const results: BibleVerseRecord[] = [];
    const seen = new Set<string>();

    // Agrupa por capítulo para aproveitar cache e evitar múltiplas viagens
    const uniqueRefs = references.slice(0, 30);
    await Promise.all(
      uniqueRefs.map(async (ref) => {
        const verse = await this.getVerse(
          ref.bookIdOrName,
          ref.chapter,
          ref.verse,
          translationId,
        );
        if (verse) {
          const k = `${verse.bookId}:${verse.chapter}:${verse.verseNumber}`;
          if (!seen.has(k)) {
            seen.add(k);
            results.push(verse);
          }
        }
      }),
    );

    return results;
  }

  async searchVerses(params: BibleSearchParams): Promise<BibleSearchResult> {
    const translationId = params.translationId ?? 'ARC';
    const translation =
      BIBLE_TRANSLATIONS.find((t) => t.id === translationId) ??
      BIBLE_TRANSLATIONS[0];
    const page = Math.max(1, params.page ?? 1);
    const pageSize = Math.min(50, Math.max(5, params.pageSize ?? 20));
    const offset = (page - 1) * pageSize;
    const trimmed = params.query.trim().slice(0, 120);

    if (!trimmed) {
      return {
        items: [],
        totalCount: 0,
        page,
        pageSize,
        totalPages: 0,
        translationId,
      };
    }

    const escapedQuery = escapeIlikePattern(trimmed);
    const targetBook = params.bookIdOrName
      ? this.resolveBook(params.bookIdOrName)
      : null;

    if (!dataPortal.isConfigured()) {
      const res = await fetch(
        `/api/bible/search?q=${encodeURIComponent(trimmed)}&version=${translationId}&bookId=${encodeURIComponent(
          targetBook?.id ?? '',
        )}&page=${page}&pageSize=${pageSize}`,
      );
      if (!res.ok) {
        throw new Error('Falha ao pesquisar versículos no servidor.');
      }
      return (await res.json()) as BibleSearchResult;
    }

    const isArc = translation.tableSource === 'verses';
    const searchParams = new URLSearchParams({
      select: 'book,chapter,verse,text',
      text: `ilike.*${escapedQuery}*`,
      order: 'id.asc',
      limit: String(pageSize),
      offset: String(offset),
    });
    if (isArc) searchParams.set('version', 'eq.ARC');
    if (targetBook) {
      searchParams.set(
        'book',
        `eq.${isArc ? targetBook.name : getCvcBookKey(targetBook)}`,
      );
    }

    let rows: VerseRow[];
    let count: number | null;
    try {
      const result = await dataPortal.tableOrThrow<VerseRow[]>(
        translation.tableSource,
        searchParams,
        { headers: { Prefer: 'count=exact' } },
      );
      rows = result.data ?? [];
      count = totalFromContentRange(result.headers);
    } catch (error) {
      throw new Error(
        `${isArc ? 'Erro na busca bíblica' : 'Erro na busca bíblica CVC'}: ${
          error instanceof Error ? error.message : 'falha de consulta'
        }`,
      );
    }

    const items: BibleVerseRecord[] = rows.map((row) => {
      const resolved = this.resolveBook(String(row.book ?? '')) ?? BIBLICAL_BOOKS[0];
      return {
        bookId: resolved.id,
        bookName: resolved.name,
        bookAbbr: resolved.abbr,
        chapter: Number(row.chapter),
        verseNumber: Number(row.verse),
        text: String(row.text ?? ''),
        translationId,
        sourceTable: translation.tableSource,
      };
    });

    const totalCount = count ?? items.length;
    return {
      items,
      totalCount,
      page,
      pageSize,
      totalPages: totalCount > 0 ? Math.ceil(totalCount / pageSize) : 0,
      translationId,
    };
  }

  clearCache(): void {
    this.memoryCache.clear();
    this.inFlightChapters.clear();
    this.inFlightVerses.clear();
    try {
      if (typeof window !== 'undefined') {
        window.localStorage?.removeItem(CHAPTER_CACHE_KEY);
        window.sessionStorage?.removeItem(CHAPTER_CACHE_KEY);
      }
    } catch {
      // Ignora erro de storage
    }
  }

  getCacheMetrics(): { memoryEntries: number; sessionEntries: number } {
    return {
      memoryEntries: this.memoryCache.size,
      sessionEntries: getSessionCacheCount(),
    };
  }
}

let sharedBibleService: BiblicalTextService | null = null;

/**
 * Ponto único de acesso à camada bíblica para o Leitor e todos os micronúcleos.
 */
export function getBiblicalTextService(): BiblicalTextService {
  if (!sharedBibleService) {
    sharedBibleService = new SupabaseBiblicalTextService();
  }
  return sharedBibleService;
}
