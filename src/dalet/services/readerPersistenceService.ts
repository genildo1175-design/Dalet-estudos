import {
  BIBLICAL_BOOKS,
  VERSE_HIGHLIGHT_OPTIONS,
  type BiblicalBook,
  type VerseHighlightTone,
} from '../data/biblicalBooks';
import type { BibleTranslationId } from './biblicalTextService';
import type { VerseAnnotation } from '../components/VerseStudyPanel';
import {
  aplicarFavoritoVersiculoNaBase,
  CADERNO_STORAGE_KEY,
  cadernoStorageDoAparelho,
  salvarCaderno,
  sanearBase,
} from '../core/cadernoBase';

export const READER_STORAGE_VERSION = 1;

export const READER_STORAGE_KEYS = {
  highlights: 'dalet_reader_highlights_v1',
  favorites: 'dalet_reader_favorites_v1',
  notes: 'dalet_reader_notes_v1',
  history: 'dalet_reader_history_v1',
  position: 'dalet_reader_position_v1',
} as const;

const LEGACY_STORAGE_KEYS = {
  highlights: ['dalet_reader_highlights', 'dalet-reader-highlights'],
  favorites: ['dalet_reader_favorites', 'dalet-reader-favorites'],
  notes: ['dalet_reader_notes', 'dalet-reader-notes'],
  history: ['dalet_reader_history', 'dalet-reader-history'],
  position: ['dalet_reader_position', 'dalet-reader-position'],
  monolith: ['dalet_biblical_reader_v1', 'dalet_biblical_reader_state'],
} as const;

const VALID_TONES = new Set<VerseHighlightTone>(
  VERSE_HIGHLIGHT_OPTIONS.map((opt) => opt.id),
);

const MAX_HISTORY_ENTRIES = 30;
const FALLBACK_HISTORY_ENTRIES = 10;
const MIN_FONT_SIZE = 15;
const MAX_FONT_SIZE = 24;

/**
 * Tamanho padrão do texto de leitura: 18px (pedido de Genildo — um
 * ponto menor que o tamanho que ele achou grande). O usuário aumenta
 * ou diminui pelo controle "Aa" do Leitor, de 1 em 1px entre
 * MIN_FONT_SIZE e MAX_FONT_SIZE, e a escolha fica salva no aparelho
 * junto da posição de leitura.
 */
export const READER_DEFAULT_FONT_SIZE_PX = 18;

export interface ReaderFavoriteEntry {
  bookId: string;
  chapter: number;
  verse: number;
  reference: string;
  createdAt?: string;
}

export interface ReaderHistoryEntry {
  id: string;
  bookId: string;
  bookName: string;
  bookAbbr: string;
  chapter: number;
  verse: number | null;
  translationId: BibleTranslationId;
  reference: string;
  visitedAt: string;
}

export interface ReaderPositionState {
  bookId: string;
  chapter: number;
  translationId: BibleTranslationId;
  selectedVerseNumber: number | null;
  fontSizePx: number;
}

export interface VersionedEnvelope<T> {
  version: number;
  updatedAt: string;
  data: T;
}

export interface PersistenceWriteResult {
  ok: boolean;
  error?: string;
}

export interface ReaderPersistedSnapshot {
  highlights: Record<string, VerseHighlightTone>;
  favorites: Record<string, ReaderFavoriteEntry>;
  notes: Record<string, VerseAnnotation>;
  history: ReaderHistoryEntry[];
  position: ReaderPositionState;
}

const BOOK_BY_ID = new Map<string, BiblicalBook>(
  BIBLICAL_BOOKS.map((book) => [book.id, book]),
);

/**
 * Posição da PRIMEIRA abertura do Leitor: Gênesis 1. Antes era
 * Romanos 8 — por isso a Bíblia abria em Romanos mesmo na primeira
 * vez. Depois da primeira leitura, a posição salva (último livro /
 * capítulo / versículo lido) passa a valer — ver loadReaderPosition.
 */
export function getDefaultReaderPosition(): ReaderPositionState {
  const defaultBook = BOOK_BY_ID.get('gen') ?? BIBLICAL_BOOKS[0];
  return {
    bookId: defaultBook.id,
    chapter: 1,
    translationId: 'ARC',
    selectedVerseNumber: 1,
    fontSizePx: READER_DEFAULT_FONT_SIZE_PX,
  };
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function parseVerseKey(
  rawKey: string,
): { book: BiblicalBook; chapter: number; verse: number; canonicalKey: string } | null {
  const parts = rawKey.split(':');
  if (parts.length !== 3) return null;
  const book = BOOK_BY_ID.get(parts[0].trim());
  const chapter = Number.parseInt(parts[1], 10);
  const verse = Number.parseInt(parts[2], 10);
  if (!book || !Number.isInteger(chapter) || !Number.isInteger(verse)) return null;
  if (chapter < 1 || chapter > book.chapters || verse < 1) return null;
  return {
    book,
    chapter,
    verse,
    canonicalKey: `${book.id}:${chapter}:${verse}`,
  };
}

function unwrapPayload(raw: unknown): unknown {
  if (isPlainObject(raw) && 'version' in raw && 'data' in raw) {
    return raw.data;
  }
  return raw;
}

function safeGetRawItem(key: string): { found: boolean; parsed: unknown; failed: boolean } {
  if (typeof window === 'undefined') {
    return { found: false, parsed: null, failed: false };
  }
  try {
    const raw = window.localStorage.getItem(key);
    if (raw === null) {
      return { found: false, parsed: null, failed: false };
    }
    return { found: true, parsed: JSON.parse(raw), failed: false };
  } catch {
    return { found: false, parsed: null, failed: true };
  }
}

function safeSetEnvelope<T>(key: string, data: T): PersistenceWriteResult {
  if (typeof window === 'undefined') {
    return { ok: false, error: 'Armazenamento local indisponível fora do navegador.' };
  }
  const envelope: VersionedEnvelope<T> = {
    version: READER_STORAGE_VERSION,
    updatedAt: new Date().toISOString(),
    data,
  };
  try {
    window.localStorage.setItem(key, JSON.stringify(envelope));
    return { ok: true };
  } catch (err) {
    const message =
      err instanceof Error
        ? err.message
        : 'Não foi possível gravar os dados no armazenamento local.';
    return { ok: false, error: message };
  }
}

function readSliceWithLegacyFallback(
  primaryKey: string,
  legacyKeys: readonly string[],
  monolithField?: string,
): { found: boolean; payload: unknown; fromLegacy: boolean } {
  const primary = safeGetRawItem(primaryKey);
  if (primary.found) {
    return { found: true, payload: unwrapPayload(primary.parsed), fromLegacy: false };
  }

  for (const legacyKey of legacyKeys) {
    const legacy = safeGetRawItem(legacyKey);
    if (legacy.found) {
      return { found: true, payload: unwrapPayload(legacy.parsed), fromLegacy: true };
    }
  }

  if (monolithField) {
    for (const monoKey of LEGACY_STORAGE_KEYS.monolith) {
      const mono = safeGetRawItem(monoKey);
      if (mono.found) {
        const unwrapped = unwrapPayload(mono.parsed);
        if (isPlainObject(unwrapped) && monolithField in unwrapped) {
          return { found: true, payload: unwrapped[monolithField], fromLegacy: true };
        }
      }
    }
  }

  return { found: false, payload: null, fromLegacy: false };
}

function sanitizeHighlights(raw: unknown): Record<string, VerseHighlightTone> {
  if (!isPlainObject(raw)) return {};
  const result: Record<string, VerseHighlightTone> = {};
  for (const [key, tone] of Object.entries(raw)) {
    const parsedKey = parseVerseKey(key);
    if (!parsedKey) continue;
    if (typeof tone === 'string' && VALID_TONES.has(tone as VerseHighlightTone)) {
      const typedTone = tone as VerseHighlightTone;
      if (typedTone !== 'none') {
        result[parsedKey.canonicalKey] = typedTone;
      }
    }
  }
  return result;
}

function sanitizeFavorites(raw: unknown): Record<string, ReaderFavoriteEntry> {
  if (!isPlainObject(raw)) return {};
  const result: Record<string, ReaderFavoriteEntry> = {};
  for (const [key, entry] of Object.entries(raw)) {
    if (!isPlainObject(entry)) continue;
    const parsedFromKey = parseVerseKey(key);
    const rawBookId =
      typeof entry.bookId === 'string' ? entry.bookId.trim() : parsedFromKey?.book.id ?? '';
    const book = BOOK_BY_ID.get(rawBookId);
    const rawChapter =
      typeof entry.chapter === 'number' ? entry.chapter : parsedFromKey?.chapter ?? 0;
    const rawVerse =
      typeof entry.verse === 'number' ? entry.verse : parsedFromKey?.verse ?? 0;

    if (
      !book ||
      !Number.isInteger(rawChapter) ||
      rawChapter < 1 ||
      rawChapter > book.chapters ||
      !Number.isInteger(rawVerse) ||
      rawVerse < 1
    ) {
      continue;
    }

    const canonicalKey = `${book.id}:${rawChapter}:${rawVerse}`;
    const reference =
      typeof entry.reference === 'string' && entry.reference.trim().length > 0
        ? entry.reference.trim()
        : `${book.name} ${rawChapter}:${rawVerse}`;

    result[canonicalKey] = {
      bookId: book.id,
      chapter: rawChapter,
      verse: rawVerse,
      reference,
      ...(typeof entry.createdAt === 'string' ? { createdAt: entry.createdAt } : {}),
    };
  }
  return result;
}

function sanitizeNotes(raw: unknown): Record<string, VerseAnnotation> {
  if (!isPlainObject(raw)) return {};
  const result: Record<string, VerseAnnotation> = {};
  for (const [mapKey, entry] of Object.entries(raw)) {
    if (!isPlainObject(entry)) continue;
    const rawKey = typeof entry.key === 'string' && entry.key.trim() ? entry.key.trim() : mapKey;
    const parsedKey = parseVerseKey(rawKey);
    const text = typeof entry.text === 'string' ? entry.text.trim() : '';
    if (!text) continue;

    const canonicalKey = parsedKey?.canonicalKey ?? rawKey;
    const reference =
      typeof entry.reference === 'string' && entry.reference.trim().length > 0
        ? entry.reference.trim()
        : parsedKey
          ? `${parsedKey.book.name} ${parsedKey.chapter}:${parsedKey.verse}`
          : canonicalKey;

    const updatedAt =
      typeof entry.updatedAt === 'string' && entry.updatedAt.trim().length > 0
        ? entry.updatedAt.trim()
        : 'Salvo localmente';

    result[canonicalKey] = {
      key: canonicalKey,
      reference,
      text,
      updatedAt,
    };
  }
  return result;
}

function sanitizeHistory(raw: unknown): ReaderHistoryEntry[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const result: ReaderHistoryEntry[] = [];

  for (const item of raw) {
    if (!isPlainObject(item)) continue;
    const bookId = typeof item.bookId === 'string' ? item.bookId.trim() : '';
    const book = BOOK_BY_ID.get(bookId);
    const chapter = typeof item.chapter === 'number' ? item.chapter : 0;
    if (!book || !Number.isInteger(chapter) || chapter < 1 || chapter > book.chapters) {
      continue;
    }

    const dedupeId = `${book.id}:${chapter}`;
    if (seen.has(dedupeId)) continue;
    seen.add(dedupeId);

    const verse =
      typeof item.verse === 'number' && Number.isInteger(item.verse) && item.verse >= 1
        ? item.verse
        : null;
    const translationId: BibleTranslationId = item.translationId === 'CVC' ? 'CVC' : 'ARC';
    const reference =
      typeof item.reference === 'string' && item.reference.trim().length > 0
        ? item.reference.trim()
        : verse
          ? `${book.name} ${chapter}:${verse}`
          : `${book.name} ${chapter}`;
    const visitedAt =
      typeof item.visitedAt === 'string' && item.visitedAt.trim().length > 0
        ? item.visitedAt.trim()
        : new Date().toISOString();

    result.push({
      id: dedupeId,
      bookId: book.id,
      bookName: book.name,
      bookAbbr: book.abbr,
      chapter,
      verse,
      translationId,
      reference,
      visitedAt,
    });

    if (result.length >= MAX_HISTORY_ENTRIES) break;
  }

  return result;
}

function sanitizePosition(raw: unknown): ReaderPositionState {
  const defaults = getDefaultReaderPosition();
  if (!isPlainObject(raw)) return defaults;

  const rawBookId = typeof raw.bookId === 'string' ? raw.bookId.trim() : '';
  const book = BOOK_BY_ID.get(rawBookId) ?? BOOK_BY_ID.get(defaults.bookId) ?? BIBLICAL_BOOKS[0];

  const rawChapter =
    typeof raw.chapter === 'number' && Number.isInteger(raw.chapter)
      ? raw.chapter
      : defaults.chapter;
  const chapter = Math.min(Math.max(1, rawChapter), book.chapters);

  const translationId: BibleTranslationId = raw.translationId === 'CVC' ? 'CVC' : 'ARC';

  const selectedVerseNumber =
    raw.selectedVerseNumber === null
      ? null
      : typeof raw.selectedVerseNumber === 'number' &&
          Number.isInteger(raw.selectedVerseNumber) &&
          raw.selectedVerseNumber >= 1
        ? raw.selectedVerseNumber
        : defaults.selectedVerseNumber;

  const rawFont =
    typeof raw.fontSizePx === 'number' && Number.isFinite(raw.fontSizePx)
      ? Math.round(raw.fontSizePx)
      : defaults.fontSizePx;
  const fontSizePx = Math.min(MAX_FONT_SIZE, Math.max(MIN_FONT_SIZE, rawFont));

  return {
    bookId: book.id,
    chapter,
    translationId,
    selectedVerseNumber,
    fontSizePx,
  };
}

export function loadReaderHighlights(): Record<string, VerseHighlightTone> {
  const { found, payload, fromLegacy } = readSliceWithLegacyFallback(
    READER_STORAGE_KEYS.highlights,
    LEGACY_STORAGE_KEYS.highlights,
    'highlights',
  );
  if (!found) return {};
  const sanitized = sanitizeHighlights(payload);
  if (fromLegacy && Object.keys(sanitized).length > 0) {
    safeSetEnvelope(READER_STORAGE_KEYS.highlights, sanitized);
  }
  return sanitized;
}

export function loadReaderFavorites(): Record<string, ReaderFavoriteEntry> {
  const { found, payload, fromLegacy } = readSliceWithLegacyFallback(
    READER_STORAGE_KEYS.favorites,
    LEGACY_STORAGE_KEYS.favorites,
    'favorites',
  );
  if (!found) return {};
  const sanitized = sanitizeFavorites(payload);
  if (fromLegacy && Object.keys(sanitized).length > 0) {
    safeSetEnvelope(READER_STORAGE_KEYS.favorites, sanitized);
  }
  return sanitized;
}

export function loadReaderNotes(): Record<string, VerseAnnotation> {
  const { found, payload, fromLegacy } = readSliceWithLegacyFallback(
    READER_STORAGE_KEYS.notes,
    LEGACY_STORAGE_KEYS.notes,
    'notes',
  );
  if (!found) return {};
  const sanitized = sanitizeNotes(payload);
  if (fromLegacy && Object.keys(sanitized).length > 0) {
    safeSetEnvelope(READER_STORAGE_KEYS.notes, sanitized);
  }
  return sanitized;
}

export function loadReaderHistory(): ReaderHistoryEntry[] {
  const { found, payload, fromLegacy } = readSliceWithLegacyFallback(
    READER_STORAGE_KEYS.history,
    LEGACY_STORAGE_KEYS.history,
    'history',
  );
  if (!found) return [];
  const sanitized = sanitizeHistory(payload);
  if (fromLegacy && sanitized.length > 0) {
    safeSetEnvelope(READER_STORAGE_KEYS.history, sanitized);
  }
  return sanitized;
}

export function loadReaderPosition(): ReaderPositionState {
  const { found, payload, fromLegacy } = readSliceWithLegacyFallback(
    READER_STORAGE_KEYS.position,
    LEGACY_STORAGE_KEYS.position,
    'position',
  );
  if (!found) return getDefaultReaderPosition();
  const sanitized = sanitizePosition(payload);
  if (fromLegacy) {
    safeSetEnvelope(READER_STORAGE_KEYS.position, sanitized);
  }
  return sanitized;
}

export function loadAllReaderState(): ReaderPersistedSnapshot {
  return {
    highlights: loadReaderHighlights(),
    favorites: loadReaderFavorites(),
    notes: loadReaderNotes(),
    history: loadReaderHistory(),
    position: loadReaderPosition(),
  };
}

function readCurrentSliceOrFallback<T>(
  primaryKey: string,
  sanitizeFn: (raw: unknown) => T,
  fallback: T,
): T {
  const raw = safeGetRawItem(primaryKey);
  if (raw.found) {
    return sanitizeFn(unwrapPayload(raw.parsed));
  }
  return fallback;
}

/**
 * Atualiza um único destaque por chave sem tocar favoritos, anotações ou histórico.
 */
export function persistHighlightChange(
  verseKey: string,
  tone: VerseHighlightTone,
  fallbackCurrent: Record<string, VerseHighlightTone>,
): { next: Record<string, VerseHighlightTone>; result: PersistenceWriteResult } {
  const parsedKey = parseVerseKey(verseKey);
  const base = readCurrentSliceOrFallback(
    READER_STORAGE_KEYS.highlights,
    sanitizeHighlights,
    sanitizeHighlights(fallbackCurrent),
  );
  const next = { ...base };
  const targetKey = parsedKey?.canonicalKey ?? verseKey;

  if (tone === 'none') {
    delete next[targetKey];
  } else {
    next[targetKey] = tone;
  }

  const result = safeSetEnvelope(READER_STORAGE_KEYS.highlights, next);
  return { next, result };
}

/**
 * Alterna um único versículo favorito sem alterar destaques, anotações ou histórico.
 */
export function persistFavoriteToggle(
  verseKey: string,
  entry: ReaderFavoriteEntry,
  fallbackCurrent: Record<string, ReaderFavoriteEntry>,
): { next: Record<string, ReaderFavoriteEntry>; result: PersistenceWriteResult } {
  const parsedKey = parseVerseKey(verseKey);
  const targetKey = parsedKey?.canonicalKey ?? verseKey;
  const base = readCurrentSliceOrFallback(
    READER_STORAGE_KEYS.favorites,
    sanitizeFavorites,
    sanitizeFavorites(fallbackCurrent),
  );
  const next = { ...base };

  if (next[targetKey]) {
    delete next[targetKey];
  } else {
    next[targetKey] = {
      ...entry,
      createdAt: entry.createdAt ?? new Date().toISOString(),
    };
  }

  const result = safeSetEnvelope(READER_STORAGE_KEYS.favorites, next);
  // Espelho no Caderno (Minha Biblioteca, lote 2): favoritar pelo
  // Leitor entra na base única na hora e desfavoritar manda a
  // entrada para a lixeira preservando pasta/etiquetas/observação.
  // Nenhuma chave é apagada; se o espelho falhar, o favorito do
  // Leitor continua valendo e a migração reconcilia ao abrir o
  // Caderno, como antes.
  try {
    const storage = cadernoStorageDoAparelho();
    if (storage) {
      const bruto = storage.getItem(CADERNO_STORAGE_KEY);
      const base = sanearBase(bruto ? (JSON.parse(bruto) as unknown) : null);
      const gravado = next[targetKey];
      const nova = aplicarFavoritoVersiculoNaBase(
        base,
        {
          chave: targetKey,
          referencia: entry.reference,
          bookId: entry.bookId,
          chapter: entry.chapter,
          verse: entry.verse,
          criadoEm: gravado?.createdAt ?? entry.createdAt ?? '',
        },
        Boolean(gravado),
      );
      if (nova !== base) salvarCaderno(nova, storage);
    }
  } catch {
    // Espelho é reconciliação, nunca trava o favorito do Leitor.
  }
  return { next, result };
}

/**
 * Salva ou remove uma anotação específica preservando todas as demais e os outros domínios.
 */
export function persistNoteChange(
  verseKey: string,
  annotation: VerseAnnotation | null,
  fallbackCurrent: Record<string, VerseAnnotation>,
): { next: Record<string, VerseAnnotation>; result: PersistenceWriteResult } {
  const parsedKey = parseVerseKey(verseKey);
  const targetKey = parsedKey?.canonicalKey ?? verseKey;
  const base = readCurrentSliceOrFallback(
    READER_STORAGE_KEYS.notes,
    sanitizeNotes,
    sanitizeNotes(fallbackCurrent),
  );
  const next = { ...base };

  if (!annotation || !annotation.text.trim()) {
    delete next[targetKey];
  } else {
    next[targetKey] = {
      ...annotation,
      key: targetKey,
      text: annotation.text.trim(),
    };
  }

  const result = safeSetEnvelope(READER_STORAGE_KEYS.notes, next);
  return { next, result };
}

/**
 * Registra passagem visitada no topo do histórico sem apagar favoritos, destaques ou notas.
 */
export function persistHistoryVisit(
  visit: {
    book: BiblicalBook;
    chapter: number;
    verse: number | null;
    translationId: BibleTranslationId;
  },
  fallbackCurrent: ReaderHistoryEntry[],
): { next: ReaderHistoryEntry[]; result: PersistenceWriteResult } {
  const validChapter = Math.min(Math.max(1, visit.chapter), visit.book.chapters);
  const dedupeId = `${visit.book.id}:${validChapter}`;
  const validVerse =
    visit.verse !== null && Number.isInteger(visit.verse) && visit.verse >= 1
      ? visit.verse
      : null;

  const newEntry: ReaderHistoryEntry = {
    id: dedupeId,
    bookId: visit.book.id,
    bookName: visit.book.name,
    bookAbbr: visit.book.abbr,
    chapter: validChapter,
    verse: validVerse,
    translationId: visit.translationId,
    reference: validVerse
      ? `${visit.book.name} ${validChapter}:${validVerse}`
      : `${visit.book.name} ${validChapter}`,
    visitedAt: new Date().toISOString(),
  };

  const base = readCurrentSliceOrFallback(
    READER_STORAGE_KEYS.history,
    sanitizeHistory,
    sanitizeHistory(fallbackCurrent),
  );
  const filtered = base.filter((item) => item.id !== dedupeId);
  const next = [newEntry, ...filtered].slice(0, MAX_HISTORY_ENTRIES);

  let result = safeSetEnvelope(READER_STORAGE_KEYS.history, next);
  if (!result.ok && next.length > FALLBACK_HISTORY_ENTRIES) {
    const trimmed = next.slice(0, FALLBACK_HISTORY_ENTRIES);
    result = safeSetEnvelope(READER_STORAGE_KEYS.history, trimmed);
    if (result.ok) {
      return { next: trimmed, result };
    }
  }
  return { next, result };
}

export function persistClearHistory(): {
  next: ReaderHistoryEntry[];
  result: PersistenceWriteResult;
} {
  const next: ReaderHistoryEntry[] = [];
  const result = safeSetEnvelope(READER_STORAGE_KEYS.history, next);
  return { next, result };
}

export function persistReaderPosition(
  position: ReaderPositionState,
): { next: ReaderPositionState; result: PersistenceWriteResult } {
  const next = sanitizePosition(position);
  const result = safeSetEnvelope(READER_STORAGE_KEYS.position, next);
  return { next, result };
}

/**
 * Destaques por PALAVRA (modo de anotações do Leitor, modelo Strong).
 * Chave: `bookId:chapter:verse:translationId:wordIndex`, onde wordIndex é
 * a posição da palavra no texto do versículo naquela tradução (índice da
 * parte em splitVerseWords). Fica só neste aparelho, sem sincronização —
 * mesmo envelope versionado dos destaques de versículo.
 */
export const READER_WORD_HIGHLIGHTS_KEY = 'dalet_reader_word_highlights_v1';

function sanitizeWordHighlights(
  raw: unknown,
): Record<string, VerseHighlightTone> {
  if (!isPlainObject(raw)) return {};
  const result: Record<string, VerseHighlightTone> = {};
  for (const [key, tone] of Object.entries(raw)) {
    const parts = key.split(':');
    if (parts.length !== 5) continue;
    const book = BOOK_BY_ID.get(parts[0].trim());
    const chapter = Number.parseInt(parts[1], 10);
    const verse = Number.parseInt(parts[2], 10);
    const translationId = parts[3].trim();
    const wordIndex = Number.parseInt(parts[4], 10);
    if (!book || chapter < 1 || chapter > book.chapters || verse < 1) continue;
    if (translationId !== 'ARC' && translationId !== 'CVC') continue;
    if (!Number.isInteger(wordIndex) || wordIndex < 0) continue;
    if (typeof tone === 'string' && VALID_TONES.has(tone as VerseHighlightTone)) {
      const typedTone = tone as VerseHighlightTone;
      if (typedTone !== 'none') {
        result[`${book.id}:${chapter}:${verse}:${translationId}:${wordIndex}`] =
          typedTone;
      }
    }
  }
  return result;
}

export function loadReaderWordHighlights(): Record<string, VerseHighlightTone> {
  const raw = safeGetRawItem(READER_WORD_HIGHLIGHTS_KEY);
  if (!raw.found) return {};
  return sanitizeWordHighlights(unwrapPayload(raw.parsed));
}

export function persistWordHighlightChange(
  wordKey: string,
  tone: VerseHighlightTone,
  fallbackCurrent: Record<string, VerseHighlightTone>,
): { next: Record<string, VerseHighlightTone>; result: PersistenceWriteResult } {
  const base = readCurrentSliceOrFallback(
    READER_WORD_HIGHLIGHTS_KEY,
    sanitizeWordHighlights,
    sanitizeWordHighlights(fallbackCurrent),
  );
  const next = { ...base };
  if (tone === 'none') {
    delete next[wordKey];
  } else {
    next[wordKey] = tone;
  }
  const result = safeSetEnvelope(READER_WORD_HIGHLIGHTS_KEY, next);
  return { next, result };
}
