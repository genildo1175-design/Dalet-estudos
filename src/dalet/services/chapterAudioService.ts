/**
 * Serviço de narração do capítulo usando a síntese de voz nativa do aparelho
 * (Web Speech API — gratuita, imediata e sem dependência de servidor).
 */

export const CHAPTER_AUDIO_SPEEDS = [0.85, 1, 1.25, 1.5] as const;
export type ChapterAudioSpeed = (typeof CHAPTER_AUDIO_SPEEDS)[number];

export interface ChapterAudioPreferences {
  rate: ChapterAudioSpeed;
  voiceURI: string | null;
  /**
   * Leitura falada contínua (pedido de Genildo, 17 dez 2026): ao
   * terminar o último versículo, seguir sozinho para o capítulo
   * seguinte, virando de livro, até o fim de Apocalipse. Nasce
   * ligado; desligado, para no fim do capítulo, como antes.
   */
  continueNextChapter: boolean;
}

const AUDIO_PREFS_STORAGE_KEY = 'dalet_reader_audio_prefs_v1';
const AUDIO_POSITION_STORAGE_KEY = 'dalet_reader_audio_position_v1';

const DEFAULT_AUDIO_PREFERENCES: ChapterAudioPreferences = {
  rate: 1,
  voiceURI: null,
  continueNextChapter: true,
};

export function isChapterSpeechSupported(): boolean {
  return (
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    typeof SpeechSynthesisUtterance !== 'undefined'
  );
}

export function sanitizeAudioSpeed(value: unknown): ChapterAudioSpeed {
  if (typeof value === 'number') {
    const matched = CHAPTER_AUDIO_SPEEDS.find((speed) => speed === value);
    if (matched) return matched;
  }
  return DEFAULT_AUDIO_PREFERENCES.rate;
}

export function getNextAudioSpeed(current: ChapterAudioSpeed): ChapterAudioSpeed {
  const index = CHAPTER_AUDIO_SPEEDS.indexOf(current);
  if (index < 0 || index === CHAPTER_AUDIO_SPEEDS.length - 1) {
    return CHAPTER_AUDIO_SPEEDS[0];
  }
  return CHAPTER_AUDIO_SPEEDS[index + 1];
}

export function loadChapterAudioPreferences(): ChapterAudioPreferences {
  if (typeof window === 'undefined') {
    return { ...DEFAULT_AUDIO_PREFERENCES };
  }
  try {
    const raw = window.localStorage.getItem(AUDIO_PREFS_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_AUDIO_PREFERENCES };
    const parsed = JSON.parse(raw) as Partial<ChapterAudioPreferences> | null;
    if (!parsed || typeof parsed !== 'object') {
      return { ...DEFAULT_AUDIO_PREFERENCES };
    }
    return {
      rate: sanitizeAudioSpeed(parsed.rate),
      voiceURI:
        typeof parsed.voiceURI === 'string' && parsed.voiceURI.trim().length > 0
          ? parsed.voiceURI.trim()
          : null,
      // Sem escolha salva (inclusive prefs antigas, de antes da
      // opção), nasce ligado; escolha salva volta igual.
      continueNextChapter:
        typeof parsed.continueNextChapter === 'boolean'
          ? parsed.continueNextChapter
          : DEFAULT_AUDIO_PREFERENCES.continueNextChapter,
    };
  } catch {
    return { ...DEFAULT_AUDIO_PREFERENCES };
  }
}

export function persistChapterAudioPreferences(
  prefs: ChapterAudioPreferences,
): void {
  if (typeof window === 'undefined') return;
  try {
    const sanitized: ChapterAudioPreferences = {
      rate: sanitizeAudioSpeed(prefs.rate),
      voiceURI:
        typeof prefs.voiceURI === 'string' && prefs.voiceURI.trim().length > 0
          ? prefs.voiceURI.trim()
          : null,
      continueNextChapter: prefs.continueNextChapter !== false,
    };
    window.localStorage.setItem(AUDIO_PREFS_STORAGE_KEY, JSON.stringify(sanitized));
  } catch {
    // Falha silenciosa em modo privado / armazenamento cheio.
  }
}

/** Posição salva da narração (pedido de Genildo, 24 dez 2026):
 * sair do Leitor e voltar retoma o versículo, sem voltar ao início.
 * A voz do aparelho retoma no começo daquele versículo. */
export interface ChapterAudioPosition {
  bookId: string;
  chapter: number;
  verse: number;
  editionId: string;
}

export function sanitizeChapterAudioPosition(
  value: unknown,
): ChapterAudioPosition | null {
  if (!value || typeof value !== 'object') return null;
  const raw = value as Partial<ChapterAudioPosition>;
  if (
    typeof raw.bookId !== 'string' || !raw.bookId.trim() ||
    typeof raw.editionId !== 'string' || !raw.editionId.trim() ||
    !Number.isInteger(raw.chapter) || (raw.chapter ?? 0) < 1 ||
    !Number.isInteger(raw.verse) || (raw.verse ?? 0) < 1
  ) return null;
  return {
    bookId: raw.bookId.trim(),
    chapter: raw.chapter as number,
    verse: raw.verse as number,
    editionId: raw.editionId.trim(),
  };
}

export function loadChapterAudioPosition(): ChapterAudioPosition | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(AUDIO_POSITION_STORAGE_KEY);
    return raw ? sanitizeChapterAudioPosition(JSON.parse(raw)) : null;
  } catch { return null; }
}

export function persistChapterAudioPosition(
  position: ChapterAudioPosition | null,
): void {
  if (typeof window === 'undefined') return;
  try {
    const clean = sanitizeChapterAudioPosition(position);
    if (clean) {
      window.localStorage.setItem(AUDIO_POSITION_STORAGE_KEY, JSON.stringify(clean));
    } else {
      window.localStorage.removeItem(AUDIO_POSITION_STORAGE_KEY);
    }
  } catch {
    // Falha silenciosa em modo privado / armazenamento cheio.
  }
}

export function audioPositionMatches(
  position: ChapterAudioPosition | null,
  bookId: string,
  chapter: number,
  editionId: string,
): boolean {
  return position !== null && position.bookId === bookId &&
    position.chapter === chapter && position.editionId === editionId;
}

export function listPortugueseVoices(): SpeechSynthesisVoice[] {
  if (!isChapterSpeechSupported()) return [];
  try {
    const all = window.speechSynthesis.getVoices();
    const portuguese = all.filter((voice) =>
      voice.lang.toLowerCase().startsWith('pt'),
    );
    return [...portuguese].sort((a, b) => {
      const aBr = a.lang.toLowerCase().includes('br') ? 0 : 1;
      const bBr = b.lang.toLowerCase().includes('br') ? 0 : 1;
      if (aBr !== bBr) return aBr - bBr;
      if (a.localService !== b.localService) return a.localService ? -1 : 1;
      return a.name.localeCompare(b.name, 'pt-BR');
    });
  } catch {
    return [];
  }
}

export function pickPreferredPortugueseVoice(
  voices: SpeechSynthesisVoice[],
  preferredVoiceURI: string | null,
): SpeechSynthesisVoice | null {
  if (voices.length === 0) return null;
  if (preferredVoiceURI) {
    const exact = voices.find((v) => v.voiceURI === preferredVoiceURI);
    if (exact) return exact;
  }
  const brVoice = voices.find((v) => v.lang.toLowerCase().includes('br'));
  return brVoice ?? voices[0] ?? null;
}

export function normalizeVerseForSpeech(text: string): string {
  return text.replace(/\s+/g, ' ').trim();
}

/* ------------------------------------------------------------------ */
/* Leitura contínua: para onde a narração vai ao acabar o capítulo     */
/* ------------------------------------------------------------------ */

/** Livro no mínimo que a virada precisa: ordem e total de capítulos. */
export interface AudioBookRef {
  id: string;
  order: number;
  chapters: number;
}

export interface AudioChapterTarget {
  bookId: string;
  chapter: number;
  /** Versículo de retomada; ausente = primeiro do capítulo. */
  verse?: number;
}

/**
 * Capítulo seguinte na ordem da Bíblia: dentro do livro, o próximo;
 * no último capítulo, o capítulo 1 do livro seguinte. No fim de
 * Apocalipse devolve null — nunca volta ao Gênesis sozinho.
 */
export function nextAudioChapter(
  books: readonly AudioBookRef[],
  currentBookOrder: number,
  currentChapter: number,
): AudioChapterTarget | null {
  const current = books.find((book) => book.order === currentBookOrder);
  if (!current) return null;
  if (currentChapter < current.chapters) {
    return { bookId: current.id, chapter: currentChapter + 1 };
  }
  const nextBook = books.find((book) => book.order === currentBookOrder + 1);
  if (!nextBook) return null;
  return { bookId: nextBook.id, chapter: 1 };
}

export type AudioChapterEndDecision =
  | { kind: 'advance'; target: AudioChapterTarget }
  | { kind: 'finished-chapter' }
  | { kind: 'finished-bible' };

/**
 * Decisão no fim do último versículo. Opção desligada: para no fim
 * do capítulo, como antes. Ligada: avança capítulo após capítulo;
 * no fim de Apocalipse para de forma honesta.
 */
export function decideAudioChapterEnd(input: {
  continueNextChapter: boolean;
  books: readonly AudioBookRef[];
  currentBookOrder: number;
  currentChapter: number;
}): AudioChapterEndDecision {
  if (!input.continueNextChapter) return { kind: 'finished-chapter' };
  const target = nextAudioChapter(
    input.books,
    input.currentBookOrder,
    input.currentChapter,
  );
  if (!target) return { kind: 'finished-bible' };
  return { kind: 'advance', target };
}

/**
 * Avanço automático pendente: armado quando o capítulo acaba e a
 * tela vira para o seguinte, consumido uma única vez quando os
 * versículos dele chegam. Pausar, parar/fechar, trocar de capítulo
 * ou de tradução manualmente cancela — sem leitura fantasma depois.
 */
export interface PendingAudioAdvance {
  arm(target: AudioChapterTarget & { editionId: string }): void;
  cancel(): void;
  peek(): (AudioChapterTarget & { editionId: string }) | null;
  /** True só se o pendente é exatamente este livro/capítulo/tradução. */
  matches(bookId: string, chapter: number, editionId: string): boolean;
  /** Consome o pendente se ele for este alvo; senão devolve null. */
  takeIfMatches(
    bookId: string,
    chapter: number,
    editionId: string,
  ): (AudioChapterTarget & { editionId: string }) | null;
}

export function createPendingAudioAdvance(): PendingAudioAdvance {
  let pending: (AudioChapterTarget & { editionId: string }) | null = null;
  const matches = (bookId: string, chapter: number, editionId: string) =>
    pending !== null &&
    pending.bookId === bookId &&
    pending.chapter === chapter &&
    pending.editionId === editionId;
  return {
    arm(target) {
      pending = { ...target };
    },
    cancel() {
      pending = null;
    },
    peek() {
      return pending ? { ...pending } : null;
    },
    matches,
    takeIfMatches(bookId, chapter, editionId) {
      if (!matches(bookId, chapter, editionId) || !pending) return null;
      const taken = pending;
      pending = null;
      return taken;
    },
  };
}
