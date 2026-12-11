import {
  BIBLICAL_BOOKS,
  type BiblicalBook,
  type BiblicalTestament,
} from '../data/biblicalBooks';
import type { BibleTranslationId } from './biblicalTextService';
import type { DaletModuleId, DaletToolItem } from '../types/navigation';

export interface StudyHandoffContext {
  handoffId: string;
  sourceModuleId: DaletModuleId;
  targetModuleId: DaletModuleId;
  bookId: string;
  bookName: string;
  bookAbbr: string;
  testament: BiblicalTestament;
  chapter: number;
  verse: number;
  reference: string;
  translationId: BibleTranslationId;
  translationName?: string;
  verseText: string;
  selectedTerm?: string;
  createdAt: string;
  expiresAt: number;
}

const STORAGE_KEY = 'dalet_study_handoff_context_v1';
const HANDOFF_GRACE_MS = 10_000;

let memoryHandoff: StudyHandoffContext | null = null;

/**
 * Mapa de equivalência entre abreviações externas/OSIS usadas em amostras
 * e os IDs canônicos de `BIBLICAL_BOOKS`.
 */
const BOOK_ID_ALIASES: Record<string, string> = {
  jdg: 'jui',
  '1sa': '1sa',
  '2sa': '2sa',
  '1ki': '1re',
  '2ki': '2re',
  '1ch': '1cr',
  '2ch': '2cr',
  ezr: 'esd',
  neh: 'nee',
  est: 'est',
  job: 'jo',
  psa: 'sal',
  ecc: 'ecl',
  sng: 'can',
  ezk: 'eze',
  hos: 'ose',
  jol: 'joe',
  nam: 'nau',
  zep: 'sof',
  hag: 'age',
  zec: 'zac',
  mrk: 'mar',
  luk: 'luc',
  jhn: 'joa',
  act: 'ato',
  eph: 'efe',
  php: 'fil',
  '1th': '1te',
  '2th': '2te',
  phm: 'flm',
  jas: 'tia',
  '1jn': '1jo',
  '2jn': '2jo',
  '3jn': '3jo',
  rev: 'apo',
};

const REVERSE_SPECIMEN_ALIASES: Record<string, string[]> = {
  joa: ['joa', 'jhn'],
  efe: ['efe', 'eph'],
  sal: ['sal', 'psa'],
  apo: ['apo', 'rev'],
  '1jo': ['1jo', '1jn'],
  fil: ['fil', 'php'],
  mar: ['mar', 'mrk'],
  luc: ['luc', 'luk'],
  ato: ['ato', 'act'],
  tia: ['tia', 'jas'],
};

export function normalizeCanonicalBookId(bookId: string): string {
  const lower = bookId.trim().toLowerCase();
  return BOOK_ID_ALIASES[lower] ?? lower;
}

export function getBookIdLookupCandidates(bookId: string): string[] {
  const canonical = normalizeCanonicalBookId(bookId);
  const aliases = REVERSE_SPECIMEN_ALIASES[canonical] ?? [canonical];
  return Array.from(new Set([canonical, bookId.trim().toLowerCase(), ...aliases]));
}

export function resolveCanonicalBook(bookId: string): BiblicalBook | null {
  const canonical = normalizeCanonicalBookId(bookId);
  return BIBLICAL_BOOKS.find((b) => b.id === canonical) ?? null;
}

export function createStudyHandoffId(targetModuleId: DaletModuleId): string {
  return `reader-handoff-${targetModuleId}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export function publishStudyHandoff(
  input: Omit<StudyHandoffContext, 'handoffId' | 'createdAt' | 'expiresAt'>,
): { context: StudyHandoffContext; tool: DaletToolItem } {
  const handoffId = createStudyHandoffId(input.targetModuleId);
  const context: StudyHandoffContext = {
    ...input,
    bookId: normalizeCanonicalBookId(input.bookId),
    handoffId,
    createdAt: new Date().toISOString(),
    expiresAt: Date.now() + HANDOFF_GRACE_MS,
  };

  memoryHandoff = context;
  try {
    if (typeof window !== 'undefined' && window.sessionStorage) {
      window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(context));
    }
  } catch {
    // Fallback silencioso em modo privado
  }

  const contextNotes = [
    `Passagem: ${context.reference} (${context.translationId})`,
    context.selectedTerm
      ? `Termo selecionado: ${context.selectedTerm}`
      : 'Nenhum termo específico destacado; passagem integral transmitida.',
    context.verseText
      ? `Texto (${context.translationId}): "${context.verseText.slice(0, 140)}${context.verseText.length > 140 ? '…' : ''}"`
      : '',
  ].filter(Boolean);

  const tool: DaletToolItem = {
    id: handoffId,
    code: context.translationId,
    title: context.selectedTerm
      ? `${context.reference} · ${context.selectedTerm}`
      : context.reference,
    category: 'Contexto do Leitor Bíblico',
    summary: `Investigação iniciada a partir de ${context.reference} (${context.translationId}).`,
    availabilityLabel: `Origem: ${context.reference}`,
    iconName: 'book',
    targetModuleId: context.targetModuleId,
    contextNotes,
  };

  return { context, tool };
}

function readStoredHandoff(): StudyHandoffContext | null {
  if (memoryHandoff) return memoryHandoff;
  try {
    if (typeof window === 'undefined' || !window.sessionStorage) return null;
    const raw = window.sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as StudyHandoffContext;
    if (!parsed || typeof parsed.targetModuleId !== 'string') return null;
    memoryHandoff = parsed;
    return parsed;
  } catch {
    return null;
  }
}

export function readStudyHandoffForModule(
  moduleId: DaletModuleId,
  selectedTool: DaletToolItem | null,
): StudyHandoffContext | null {
  const stored = readStoredHandoff();

  // Se o usuário selecionou explicitamente um subitem de menu que NÃO veio do leitor,
  // não reaproveita handoff antigo do leitor.
  if (
    selectedTool &&
    selectedTool.targetModuleId === moduleId &&
    !selectedTool.id.startsWith('reader-handoff-')
  ) {
    return null;
  }

  if (stored && stored.targetModuleId === moduleId) {
    if (selectedTool?.id === stored.handoffId) {
      return stored;
    }
    if (Date.now() <= stored.expiresAt) {
      return stored;
    }
  }

  return null;
}

export function clearStudyHandoff(): void {
  memoryHandoff = null;
  try {
    if (typeof window !== 'undefined' && window.sessionStorage) {
      window.sessionStorage.removeItem(STORAGE_KEY);
    }
  } catch {
    // Ignora falha de storage
  }
}
