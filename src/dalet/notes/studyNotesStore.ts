/**
 * Caderno de Estudos — persistência local (localStorage).
 *
 * As notas ficam salvas NESTE aparelho, na chave `dalet_study_notes_v1`.
 * Não há sincronização com o Supabase nesta etapa: a nuvem vem depois
 * e será uma camada separada sobre este mesmo formato.
 * Nenhuma nota de exemplo é criada: o caderno começa vazio.
 */

export interface StudyNote {
  id: string;
  title: string;
  /** Referência em texto livre, ex.: "Romanos 8:28". */
  reference: string;
  /** bookId canônico (ex.: "rom") quando a referência foi reconhecida. */
  bookId: string | null;
  chapter: number | null;
  verse: number | null;
  body: string;
  tags: string[];
  createdAt: string;
  updatedAt: string;
}

export interface StudyNoteInput {
  title: string;
  reference: string;
  bookId: string | null;
  chapter: number | null;
  verse: number | null;
  body: string;
  tags: string[];
}

const STORAGE_KEY = 'dalet_study_notes_v1';
const MAX_NOTES = 500;

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function sanitizeTags(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const item of raw) {
    if (typeof item !== 'string') continue;
    const tag = item.trim();
    if (!tag || seen.has(tag.toLowerCase())) continue;
    seen.add(tag.toLowerCase());
    out.push(tag);
    if (out.length >= 20) break;
  }
  return out;
}

function sanitizeNote(raw: unknown): StudyNote | null {
  if (!isPlainObject(raw)) return null;
  const id = typeof raw.id === 'string' && raw.id.trim() ? raw.id.trim() : null;
  const title = typeof raw.title === 'string' ? raw.title.trim() : '';
  const body = typeof raw.body === 'string' ? raw.body.trim() : '';
  if (!id || !title || !body) return null;
  const createdAt =
    typeof raw.createdAt === 'string' && raw.createdAt.trim()
      ? raw.createdAt.trim()
      : new Date().toISOString();
  const updatedAt =
    typeof raw.updatedAt === 'string' && raw.updatedAt.trim()
      ? raw.updatedAt.trim()
      : createdAt;
  const chapter =
    typeof raw.chapter === 'number' && Number.isInteger(raw.chapter) && raw.chapter >= 1
      ? raw.chapter
      : null;
  const verse =
    typeof raw.verse === 'number' && Number.isInteger(raw.verse) && raw.verse >= 1
      ? raw.verse
      : null;
  return {
    id,
    title,
    reference: typeof raw.reference === 'string' ? raw.reference.trim() : '',
    bookId:
      typeof raw.bookId === 'string' && raw.bookId.trim() ? raw.bookId.trim() : null,
    chapter,
    verse,
    body,
    tags: sanitizeTags(raw.tags),
    createdAt,
    updatedAt,
  };
}

export function loadStudyNotes(): StudyNote[] {
  try {
    if (typeof window === 'undefined') return [];
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const notes = parsed
      .map(sanitizeNote)
      .filter((n): n is StudyNote => n !== null);
    notes.sort((a, b) => (a.updatedAt < b.updatedAt ? 1 : -1));
    return notes;
  } catch {
    return [];
  }
}

/** Devolve false quando não foi possível gravar (storage indisponível/cheio). */
export function persistStudyNotes(notes: StudyNote[]): boolean {
  try {
    if (typeof window === 'undefined') return false;
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(notes.slice(0, MAX_NOTES)),
    );
    return true;
  } catch {
    return false;
  }
}

export function createStudyNote(input: StudyNoteInput): StudyNote {
  const now = new Date().toISOString();
  return {
    id: `note-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    title: input.title.trim() || 'Nota sem título',
    reference: input.reference.trim(),
    bookId: input.bookId,
    chapter: input.chapter,
    verse: input.verse,
    body: input.body.trim(),
    tags: sanitizeTags(input.tags),
    createdAt: now,
    updatedAt: now,
  };
}

export function updateStudyNote(
  note: StudyNote,
  input: StudyNoteInput,
): StudyNote {
  return {
    ...note,
    title: input.title.trim() || note.title,
    reference: input.reference.trim(),
    bookId: input.bookId,
    chapter: input.chapter,
    verse: input.verse,
    body: input.body.trim(),
    tags: sanitizeTags(input.tags),
    updatedAt: new Date().toISOString(),
  };
}

export function searchStudyNotes(notes: StudyNote[], query: string): StudyNote[] {
  const term = query.trim().toLowerCase();
  if (!term) return notes;
  return notes.filter((note) => {
    const haystack = [
      note.title,
      note.reference,
      note.body,
      ...note.tags,
    ]
      .join('\n')
      .toLowerCase();
    return haystack.includes(term);
  });
}

/** "tag1, tag2" -> ["tag1", "tag2"]. */
export function parseTagsInput(raw: string): string[] {
  return sanitizeTags(
    raw
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean),
  );
}
