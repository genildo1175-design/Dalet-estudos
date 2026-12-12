/**
 * Serviço de narração do capítulo usando a síntese de voz nativa do aparelho
 * (Web Speech API — gratuita, imediata e sem dependência de servidor).
 */

export const CHAPTER_AUDIO_SPEEDS = [0.85, 1, 1.25, 1.5] as const;
export type ChapterAudioSpeed = (typeof CHAPTER_AUDIO_SPEEDS)[number];

export interface ChapterAudioPreferences {
  rate: ChapterAudioSpeed;
  voiceURI: string | null;
}

const AUDIO_PREFS_STORAGE_KEY = 'dalet_reader_audio_prefs_v1';

const DEFAULT_AUDIO_PREFERENCES: ChapterAudioPreferences = {
  rate: 1,
  voiceURI: null,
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
    };
    window.localStorage.setItem(AUDIO_PREFS_STORAGE_KEY, JSON.stringify(sanitized));
  } catch {
    // Falha silenciosa em modo privado / armazenamento cheio.
  }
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
