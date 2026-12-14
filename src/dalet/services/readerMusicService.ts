/**
 * Música instrumental opcional da leitura (13 dez 2026).
 *
 * Loja externa simples, fora dos módulos: o elemento de áudio só é
 * criado no primeiro toque em tocar (nada baixa antes disso, nunca
 * há autoplay) e continua vivo quando a pessoa troca de capítulo ou
 * de tela, porque quem desenha a barra é o shell. Faixas de Kevin
 * MacLeod / Incompetech em CC BY 4.0, escolhidas de ouvido por
 * Genildo; créditos conferidos no catálogo e no gerador oficiais
 * em 13 dez 2026 (as 5 têm ISRC e entram no gerador Creative
 * Commons da página de licenças). Áudio recomprimido para 96 kbps.
 */
import { useSyncExternalStore } from 'react';

export interface ReaderMusicTrack {
  id: string;
  /** Nome de apresentação em português. */
  label: string;
  /** Título original exato do catálogo oficial. */
  title: string;
  durationLabel: string;
  file: string;
  note?: string;
}

export const READER_MUSIC_TRACKS: ReaderMusicTrack[] = [
  {
    id: 'gymnopedie-no-1',
    label: 'Ginopédia nº 1',
    title: 'Gymnopedie No. 1',
    durationLabel: '3:07',
    file: 'gymnopedie-no-1.mp3',
    note: 'Composição de Erik Satie.',
  },
  {
    id: 'meditation-impromptu-01',
    label: 'Meditação — impromptu 1',
    title: 'Meditation Impromptu 01',
    durationLabel: '3:33',
    file: 'meditation-impromptu-01.mp3',
  },
  {
    id: 'meditation-impromptu-02',
    label: 'Meditação — impromptu 2',
    title: 'Meditation Impromptu 02',
    durationLabel: '4:09',
    file: 'meditation-impromptu-02.mp3',
  },
  {
    id: 'meditation-impromptu-03',
    label: 'Meditação — impromptu 3',
    title: 'Meditation Impromptu 03',
    durationLabel: '4:15',
    file: 'meditation-impromptu-03.mp3',
  },
  {
    id: 'morning',
    label: 'Manhã',
    title: 'Morning',
    durationLabel: '2:33',
    file: 'morning.mp3',
  },
];

export const READER_MUSIC_LICENSE_URL =
  'https://creativecommons.org/licenses/by/4.0/';

/** Crédito no formato gerado pela página oficial de licenças. */
export function readerMusicCredit(track: ReaderMusicTrack): string {
  return `"${track.title}" — Kevin MacLeod (incompetech.com). Licensed under Creative Commons: By Attribution 4.0.`;
}

export type ReaderMusicStatus =
  | 'idle'
  | 'loading'
  | 'playing'
  | 'paused'
  | 'error';

export interface ReaderMusicState {
  trackId: string;
  status: ReaderMusicStatus;
  volume: number;
  repeatOne: boolean;
  panelOpen: boolean;
  narrationPlaying: boolean;
  narrationBarOpen: boolean;
}

const PREFS_KEY = 'dalet_reader_music_prefs_v1';
const DEFAULT_VOLUME = 0.35;

function loadPrefs(): Pick<ReaderMusicState, 'trackId' | 'volume' | 'repeatOne'> {
  const fallback = {
    trackId: READER_MUSIC_TRACKS[0].id,
    volume: DEFAULT_VOLUME,
    repeatOne: false,
  };
  try {
    const raw = window.localStorage.getItem(PREFS_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<typeof fallback>;
    return {
      trackId: READER_MUSIC_TRACKS.some((t) => t.id === parsed.trackId)
        ? (parsed.trackId as string)
        : fallback.trackId,
      volume:
        typeof parsed.volume === 'number' && Number.isFinite(parsed.volume)
          ? Math.min(1, Math.max(0, parsed.volume))
          : fallback.volume,
      repeatOne: parsed.repeatOne === true,
    };
  } catch {
    return fallback;
  }
}

let state: ReaderMusicState = {
  ...(typeof window === 'undefined'
    ? { trackId: READER_MUSIC_TRACKS[0].id, volume: DEFAULT_VOLUME, repeatOne: false }
    : loadPrefs()),
  status: 'idle',
  panelOpen: false,
  narrationPlaying: false,
  narrationBarOpen: false,
};

const listeners = new Set<() => void>();
let audio: HTMLAudioElement | null = null;

function emit(patch: Partial<ReaderMusicState>) {
  state = { ...state, ...patch };
  listeners.forEach((listener) => listener());
}

function persist() {
  try {
    window.localStorage.setItem(
      PREFS_KEY,
      JSON.stringify({
        trackId: state.trackId,
        volume: state.volume,
        repeatOne: state.repeatOne,
      }),
    );
  } catch {
    // Preferência é conforto; sem armazenamento, a música segue.
  }
}

export function useReaderMusic(): ReaderMusicState {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => state,
    () => state,
  );
}

export function currentReaderMusicTrack(): ReaderMusicTrack {
  return (
    READER_MUSIC_TRACKS.find((t) => t.id === state.trackId) ??
    READER_MUSIC_TRACKS[0]
  );
}

function applyVolume() {
  if (!audio) return;
  // Durante a narração, fundo bem baixo; ao parar, volta ao escolhido.
  audio.volume = state.narrationPlaying
    ? Math.min(state.volume * 0.25, 0.08)
    : state.volume;
}

function ensureAudio(): HTMLAudioElement {
  if (audio) return audio;
  audio = new Audio();
  audio.preload = 'none';
  audio.addEventListener('playing', () => emit({ status: 'playing' }));
  audio.addEventListener('error', () => {
    if (state.status === 'loading' || state.status === 'playing') {
      emit({ status: 'error' });
    }
  });
  audio.addEventListener('ended', () => {
    if (state.repeatOne) {
      void playTrack(state.trackId, true);
      return;
    }
    const index = READER_MUSIC_TRACKS.findIndex((t) => t.id === state.trackId);
    const next = READER_MUSIC_TRACKS[(index + 1) % READER_MUSIC_TRACKS.length];
    void playTrack(next.id, true);
  });
  return audio;
}

async function playTrack(trackId: string, restart: boolean) {
  const track =
    READER_MUSIC_TRACKS.find((t) => t.id === trackId) ?? READER_MUSIC_TRACKS[0];
  const element = ensureAudio();
  const src = `${import.meta.env.BASE_URL}musicas/${track.file}`;
  emit({ trackId: track.id, status: 'loading' });
  persist();
  if (restart || !element.src.endsWith(src)) {
    element.src = src;
    element.load();
  }
  applyVolume();
  try {
    await element.play();
    emit({ status: 'playing' });
  } catch (error) {
    // Troca rápida de faixa aborta o play anterior: não é falha de rede.
    if (error instanceof DOMException && error.name === 'AbortError') return;
    emit({ status: 'error' });
  }
}

export function toggleReaderMusic(trackId?: string) {
  const target = trackId ?? state.trackId;
  if (target === state.trackId && state.status === 'playing' && audio) {
    audio.pause();
    emit({ status: 'paused' });
    return;
  }
  const restart = target !== state.trackId || state.status === 'error';
  void playTrack(target, restart);
}

export function nextReaderMusicTrack() {
  const index = READER_MUSIC_TRACKS.findIndex((t) => t.id === state.trackId);
  const next = READER_MUSIC_TRACKS[(index + 1) % READER_MUSIC_TRACKS.length];
  void playTrack(next.id, true);
}

export function stopReaderMusic() {
  if (audio) {
    audio.pause();
    audio.removeAttribute('src');
    audio.load();
  }
  emit({ status: 'idle' });
}

export function setReaderMusicVolume(volume: number) {
  emit({ volume: Math.min(1, Math.max(0, volume)) });
  persist();
  applyVolume();
}

export function setReaderMusicRepeatOne(repeatOne: boolean) {
  emit({ repeatOne });
  persist();
}

export function setReaderMusicPanelOpen(panelOpen: boolean) {
  emit({ panelOpen });
}

/** Ligação mínima com a narração do Leitor: abaixa e empilha as barras. */
export function setReaderNarrationState(playing: boolean, barOpen: boolean) {
  if (state.narrationPlaying === playing && state.narrationBarOpen === barOpen) {
    return;
  }
  emit({ narrationPlaying: playing, narrationBarOpen: barOpen });
  applyVolume();
}
