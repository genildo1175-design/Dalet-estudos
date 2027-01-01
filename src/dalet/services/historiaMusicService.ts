/**
 * Música do módulo de História (escolha de Genildo, 18 dez 2026).
 *
 * Três faixas escolhidas por ele da lista de candidatas, para tocar
 * só na cronologia — cards passando e mapa, parecendo um filme —
 * com opção de parar. Regra firme dele: estas músicas NÃO tocam
 * quando a tela do texto bíblico está acionada; são apenas do
 * módulo de História. Quem garante é o ciclo de vida do módulo da
 * cronologia: ao montar, `iniciarMusicaHistoria`; ao desmontar
 * (sair para o Leitor ou qualquer outra tela),
 * `pararMusicaHistoriaAoSair`, que pausa e solta o arquivo.
 *
 * Licenças conferidas de novo nas páginas do Wikimedia Commons em
 * 18 dez 2026 (API imageinfo/extmetadata):
 * - Abertura 1812: composição de Tchaikovsky (m. 1893) e gravação
 *   da Skidmore College Orchestra liberada em domínio público
 *   (Musopen). Crédito ao Musopen mantido na tela.
 * - Curse of the Scarab e Noble Race: Kevin MacLeod, CC BY 3.0;
 *   crédito com título, autor e licença na tela, como a licença
 *   pede.
 *
 * Transmissão progressiva do Backblaze B2 pelo /api/audio, só ao tocar:
 * nenhum elemento de áudio nasce antes de a cronologia abrir, e
 * preload é 'none' até o play. Ao terminar uma faixa, passa para a
 * próxima das três, voltando à primeira depois da última.
 */
import { useSyncExternalStore } from 'react';
import { pausarMusicaLeituraSeTocando } from './readerMusicService';
import { EVENTO_RADIO_LIGOU, radioLigada } from '../player/radioDalet';
if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') window.addEventListener(EVENTO_RADIO_LIGOU, () => pararMusicaHistoriaPelaLeitura());

export interface HistoriaMusicTrack {
  id: string;
  label: string;
  title: string;
  durationLabel: string;
  /** Endereço de transmissão pelo /api/audio (Backblaze B2). */
  url: string;
  /** Reserva na fonte original se o Backblaze não responder. */
  reservaUrl: string;
  /** Página da fonte, com a licença. */
  fonteUrl: string;
  /** Crédito completo, no título do link para a fonte. */
  credito: string;
  /** Crédito curto visível na barra, sob o nome da faixa. */
  creditoCurto: string;
}

export const HISTORIA_MUSIC_TRACKS: HistoriaMusicTrack[] = [
  {
    id: 'tchaikovsky-1812',
    label: 'Abertura 1812 — Tchaikovsky',
    title: '1812 Overture',
    durationLabel: '16:39',
    url: '/api/audio?f=historia/tchaikovsky-1812-overture.ogg',
    reservaUrl: 'https://upload.wikimedia.org/wikipedia/commons/0/04/Pyotr_Ilyich_Tchaikovsky_-_1812_overture.ogg',
    fonteUrl:
      'https://commons.wikimedia.org/wiki/File:Pyotr_Ilyich_Tchaikovsky_-_1812_overture.ogg',
    credito:
      '"1812 Overture" — Tchaikovsky, Skidmore College Orchestra (Musopen). Domínio público.',
    creditoCurto: 'Musopen · domínio público',
  },
  {
    id: 'curse-of-the-scarab',
    label: 'Curse of the Scarab — Kevin MacLeod',
    title: 'Curse of the Scarab',
    durationLabel: '5:27',
    url: '/api/audio?f=historia/kevin-macleod-curse-of-the-scarab.mp3',
    reservaUrl: 'https://upload.wikimedia.org/wikipedia/commons/b/b2/Curse_of_the_Scarab_%28ISRC_USUAN1600014%29.mp3',
    fonteUrl:
      'https://commons.wikimedia.org/wiki/File:Curse_of_the_Scarab_(ISRC_USUAN1600014).mp3',
    credito:
      '"Curse of the Scarab" — Kevin MacLeod (incompetech.com). Licensed under Creative Commons: By Attribution 3.0.',
    creditoCurto: 'Kevin MacLeod · CC BY 3.0',
  },
  {
    id: 'noble-race',
    label: 'Noble Race — Kevin MacLeod',
    title: 'Noble Race',
    durationLabel: '5:15',
    url: '/api/audio?f=historia/kevin-macleod-noble-race.mp3',
    reservaUrl: 'https://upload.wikimedia.org/wikipedia/commons/8/8d/Noble_Race_%28ISRC_USUAN1100888%29.mp3',
    fonteUrl:
      'https://commons.wikimedia.org/wiki/File:Noble_Race_(ISRC_USUAN1100888).mp3',
    credito:
      '"Noble Race" — Kevin MacLeod (incompetech.com). Licensed under Creative Commons: By Attribution 3.0.',
    creditoCurto: 'Kevin MacLeod · CC BY 3.0',
  },
];

/** Próxima das três ao terminar; depois da última, volta à primeira. */
export function proximaFaixaHistoria(trackId: string): string {
  const index = HISTORIA_MUSIC_TRACKS.findIndex((t) => t.id === trackId);
  return HISTORIA_MUSIC_TRACKS[(index + 1) % HISTORIA_MUSIC_TRACKS.length].id;
}

export type HistoriaMusicStatus =
  | 'parada'
  | 'carregando'
  | 'tocando'
  | 'bloqueada'
  | 'erro';

export interface HistoriaMusicState {
  trackId: string;
  status: HistoriaMusicStatus;
  volume: number;
  /** Parada pelo usuário: persiste e não volta a tocar sozinha. */
  paradoPeloUsuario: boolean;
}

const PREFS_KEY = 'dalet_historia_music_prefs_v1';
const DEFAULT_VOLUME = 0.4;

interface HistoriaMusicPrefs {
  trackId: string;
  volume: number;
  paradoPeloUsuario: boolean;
}

export function loadHistoriaMusicPrefs(): HistoriaMusicPrefs {
  const fallback: HistoriaMusicPrefs = {
    trackId: HISTORIA_MUSIC_TRACKS[0].id,
    volume: DEFAULT_VOLUME,
    paradoPeloUsuario: false,
  };
  try {
    const raw = window.localStorage.getItem(PREFS_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<HistoriaMusicPrefs>;
    return {
      trackId: HISTORIA_MUSIC_TRACKS.some((t) => t.id === parsed.trackId)
        ? (parsed.trackId as string)
        : fallback.trackId,
      volume:
        typeof parsed.volume === 'number' && Number.isFinite(parsed.volume)
          ? Math.min(1, Math.max(0, parsed.volume))
          : fallback.volume,
      paradoPeloUsuario: parsed.paradoPeloUsuario === true,
    };
  } catch {
    return fallback;
  }
}

let state: HistoriaMusicState = {
  ...(typeof window === 'undefined'
    ? {
        trackId: HISTORIA_MUSIC_TRACKS[0].id,
        volume: DEFAULT_VOLUME,
        paradoPeloUsuario: false,
      }
    : loadHistoriaMusicPrefs()),
  status: 'parada',
};

const listeners = new Set<() => void>();

function emit(patch: Partial<HistoriaMusicState>) {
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
        paradoPeloUsuario: state.paradoPeloUsuario,
      }),
    );
  } catch {
    // Preferência é conforto; sem armazenamento, a música segue.
  }
}

export function useHistoriaMusic(): HistoriaMusicState {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => state,
    () => state,
  );
}

export function faixaHistoriaAtual(): HistoriaMusicTrack {
  return (
    HISTORIA_MUSIC_TRACKS.find((t) => t.id === state.trackId) ??
    HISTORIA_MUSIC_TRACKS[0]
  );
}

/*
 * Um tocador só, nascido no primeiro play dentro da cronologia.
 * Token de geração: evento de faixa já trocada ou de saída do
 * módulo é ignorado. A posição é lembrada em memória ao sair, para
 * voltar de onde parou dentro da mesma sessão; o arquivo é solto
 * na saída, para nada baixar nem tocar por trás em outra tela.
 */
let elemento: HTMLAudioElement | null = null;
let token = 0;
let posicaoGuardada = 0;
let faixaGuardada: string | null = null;

function garantirElemento(): HTMLAudioElement {
  if (!elemento) {
    elemento = new Audio();
    elemento.preload = 'none';
  }
  return elemento;
}

async function tocarFaixa(trackId: string) {
  const faixa =
    HISTORIA_MUSIC_TRACKS.find((t) => t.id === trackId) ??
    HISTORIA_MUSIC_TRACKS[0];
  // Uma pausa a outra: a música da leitura nunca toca junto.
  pausarMusicaLeituraSeTocando();
  const audio = garantirElemento();
  const meuToken = ++token;
  const atual = () => token === meuToken;
  audio.onended = () => {
    if (atual()) void tocarFaixa(proximaFaixaHistoria(faixa.id));
  };
  let usouReserva = false;
  audio.onerror = () => {
    if (!atual() || state.status === 'parada') return;
    if (!usouReserva) {
      usouReserva = true;
      audio.src = faixa.reservaUrl;
      void audio.play().catch(() => { if (atual()) emit({ status: 'erro' }); });
      return;
    }
    emit({ status: 'erro' });
  };
  audio.onplaying = () => {
    if (atual()) emit({ status: 'tocando' });
  };
  audio.volume = state.volume;
  audio.src = faixa.url;
  emit({ trackId: faixa.id, status: 'carregando' });
  persist();
  const retomar =
    faixaGuardada === faixa.id && posicaoGuardada > 5
      ? posicaoGuardada
      : 0;
  if (retomar > 0) {
    audio.addEventListener(
      'loadedmetadata',
      () => {
        if (atual() && Number.isFinite(audio.duration)) {
          audio.currentTime = Math.min(retomar, Math.max(0, audio.duration - 2));
        }
      },
      { once: true },
    );
  }
  try {
    await audio.play();
  } catch (error) {
    if (!atual()) return;
    if (error instanceof DOMException && error.name === 'AbortError') return;
    // Som automático sem toque: o navegador pode recusar. Estado
    // honesto, com botão de tocar visível; a escolha de tocar
    // continua guardada.
    if (error instanceof DOMException && error.name === 'NotAllowedError') {
      emit({ status: 'bloqueada' });
      return;
    }
    emit({ status: 'erro' });
    return;
  }
  if (!atual()) return;
  emit({ status: 'tocando' });
}

/**
 * A cronologia abriu (cards ou mapa): toca, salvo se o usuário
 * tiver parado — aí continua parado até ele mandar tocar.
 */
export function iniciarMusicaHistoria() {
  if (radioLigada()) return;
  if (state.paradoPeloUsuario) {
    emit({ status: 'parada' });
    return;
  }
  if (state.status === 'tocando' || state.status === 'carregando') return;
  void tocarFaixa(state.trackId);
}

/** Botão de parar/continuar do controle da cronologia. */
export function alternarMusicaHistoria() {
  if (state.status === 'tocando' || state.status === 'carregando') {
    token += 1;
    if (elemento) {
      posicaoGuardada = elemento.currentTime;
      faixaGuardada = state.trackId;
      elemento.pause();
    }
    emit({ status: 'parada', paradoPeloUsuario: true });
    persist();
    return;
  }
  if (radioLigada()) return;
  emit({ paradoPeloUsuario: false });
  persist();
  void tocarFaixa(state.trackId);
}

/** Escolha entre as três; tocando, troca já; parado, só guarda. */
export function escolherFaixaHistoria(trackId: string) {
  if (!HISTORIA_MUSIC_TRACKS.some((t) => t.id === trackId)) return;
  posicaoGuardada = 0;
  faixaGuardada = null;
  emit({ trackId });
  persist();
  if (!state.paradoPeloUsuario && !radioLigada()) void tocarFaixa(trackId);
}

export function setHistoriaMusicVolume(volume: number) {
  const clamped = Math.min(1, Math.max(0, volume));
  emit({ volume: clamped });
  persist();
  if (elemento) elemento.volume = clamped;
}

/**
 * Saiu da cronologia: para de verdade e solta o arquivo, para não
 * tocar nem baixar por trás do texto bíblico ou de outra tela. A
 * escolha (faixa, parada, volume) fica guardada como estava.
 */
/**
 * A música da leitura chamou: a da História para e fica parada
 * (escolha guardada), para nunca tocarem juntas.
 */
export function pararMusicaHistoriaPelaLeitura() {
  if (state.status !== 'tocando' && state.status !== 'carregando') return;
  emit({ paradoPeloUsuario: true });
  persist();
  pararMusicaHistoriaAoSair();
}

export function pararMusicaHistoriaAoSair() {
  token += 1;
  if (elemento) {
    if (state.status === 'tocando' || state.status === 'carregando') {
      posicaoGuardada = elemento.currentTime;
      faixaGuardada = state.trackId;
    }
    elemento.pause();
    elemento.removeAttribute('src');
    elemento.load();
  }
  emit({ status: 'parada' });
}
