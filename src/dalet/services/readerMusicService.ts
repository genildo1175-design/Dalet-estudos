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
 *
 * Transição suave sem pausa (14 dez 2026, ligada por padrão): dois
 * elementos de áudio se alternam — o segundo só nasce quando uma
 * mistura é preparada. A próxima faixa só começa a baixar quando
 * faltam cerca de 20 s para a transição, e a mistura de 6 s (curva
 * de potência igual, cosseno/seno) só acontece se ela já estiver
 * pronta para tocar; se não estiver, a faixa atual termina normal e
 * o fim dela tenta a próxima pelo caminho normal, uma vez, sem laço
 * de erros. Desligada, é como antes: um tocador só, sem pré-carga.
 */
import { useSyncExternalStore } from 'react';

export type ReaderMusicCategoria = 'leitura' | 'epica' | 'medieval';

export interface ReaderMusicTrack {
  id: string;
  /** Nome de apresentação em português. */
  label: string;
  /** Título original exato do catálogo oficial. */
  title: string;
  durationLabel: string;
  /** Arquivo local em public/musicas (faixas da leitura). */
  file?: string;
  /**
   * Endereço de transmissão progressiva (Wikimedia Commons):
   * nada baixa ao abrir; só toca quando a pessoa pede, faixa a
   * faixa, sem hospedar binário grande no projeto.
   */
  url?: string;
  categoria: ReaderMusicCategoria;
  /** Compositor e intérprete, para o crédito na tela. */
  artista: string;
  /** Crédito completo da gravação, com a licença. */
  credito?: string;
  /** Página da fonte, para conferir a licença. */
  fonteUrl?: string;
  note?: string;
}

export const READER_MUSIC_TRACKS: ReaderMusicTrack[] = [
  {
    id: 'gymnopedie-no-1',
    label: 'Ginopédia nº 1',
    title: 'Gymnopedie No. 1',
    durationLabel: '3:07',
    file: 'gymnopedie-no-1.mp3',
    categoria: 'leitura',
    artista: 'Kevin MacLeod',
    note: 'Composição de Erik Satie (m. 1925).',
  },
  {
    id: 'meditation-impromptu-01',
    label: 'Meditação — impromptu 1',
    title: 'Meditation Impromptu 01',
    durationLabel: '3:33',
    file: 'meditation-impromptu-01.mp3',
    categoria: 'leitura',
    artista: 'Kevin MacLeod',
  },
  {
    id: 'meditation-impromptu-02',
    label: 'Meditação — impromptu 2',
    title: 'Meditation Impromptu 02',
    durationLabel: '4:09',
    file: 'meditation-impromptu-02.mp3',
    categoria: 'leitura',
    artista: 'Kevin MacLeod',
  },
  {
    id: 'meditation-impromptu-03',
    label: 'Meditação — impromptu 3',
    title: 'Meditation Impromptu 03',
    durationLabel: '4:15',
    file: 'meditation-impromptu-03.mp3',
    categoria: 'leitura',
    artista: 'Kevin MacLeod',
  },
  {
    id: 'morning',
    label: 'Manhã',
    title: 'Morning',
    durationLabel: '2:33',
    file: 'morning.mp3',
    categoria: 'leitura',
    artista: 'Kevin MacLeod',
  },
  // Épicas instrumentais e medievais (pedido de Genildo, 18 dez
  // 2026): composição e gravação em domínio público ou licença
  // aberta conferidas uma a uma nas páginas do Wikimedia Commons
  // em 18 dez 2026. Transmissão progressiva do Commons, sem baixar
  // nada ao abrir e sem binário grande no projeto.
  {
    id: 'holst-marte',
    label: 'Marte, o mensageiro da guerra',
    title: 'The Planets, Op. 32 — I. Mars, the Bringer of War',
    durationLabel: '8:18',
    url: 'https://upload.wikimedia.org/wikipedia/commons/transcoded/5/54/Gustav_Holst_-_the_planets%2C_op._32_-_i._mars%2C_the_bringer_of_war.ogg/Gustav_Holst_-_the_planets%2C_op._32_-_i._mars%2C_the_bringer_of_war.ogg.mp3',
    categoria: 'epica',
    artista: 'Gustav Holst (m. 1934) · Skidmore College Orchestra',
    credito: 'Gravação do Musopen, liberada em domínio público; crédito ao Musopen pedido na página da fonte.',
    fonteUrl: 'https://commons.wikimedia.org/wiki/File:Gustav_Holst_-_the_planets,_op._32_-_i._mars,_the_bringer_of_war.ogg',
  },
  {
    id: 'wagner-valquirias',
    label: 'Cavalgada das Valquírias',
    title: 'Die Walküre — Ride of the Valkyries',
    durationLabel: '4:18',
    url: 'https://upload.wikimedia.org/wikipedia/commons/transcoded/2/29/Richard_Wagner_-_Ride_of_the_Valkyries.ogg/Richard_Wagner_-_Ride_of_the_Valkyries.ogg.mp3',
    categoria: 'epica',
    artista: 'Richard Wagner (m. 1883) · American Symphony Orchestra (1921)',
    credito: 'Gravação de 1921 em domínio público nos Estados Unidos (publicada antes de 1926), via Edison Records/Wikimedia Commons.',
    fonteUrl: 'https://commons.wikimedia.org/wiki/File:Richard_Wagner_-_Ride_of_the_Valkyries.ogg',
  },
  {
    id: 'mussorgsky-porta-kiev',
    label: 'A Grande Porta de Kiev',
    title: 'Pictures at an Exhibition — X. La grande porte de Kiev',
    durationLabel: '5:28',
    url: 'https://upload.wikimedia.org/wikipedia/commons/transcoded/b/be/Modest_Mussorgsky_-_pictures_at_an_exhibition_-_x._la_grande_porte_de_kiev_-_allegro_alla_breve._maestoso._con_grandezza.ogg/Modest_Mussorgsky_-_pictures_at_an_exhibition_-_x._la_grande_porte_de_kiev_-_allegro_alla_breve._maestoso._con_grandezza.ogg.mp3',
    categoria: 'epica',
    artista: 'Modest Mussorgsky (m. 1881) · gravação do Musopen',
    credito: 'Gravação liberada em domínio público pelo Musopen, via Wikimedia Commons.',
    fonteUrl: 'https://commons.wikimedia.org/wiki/File:Modest_Mussorgsky_-_pictures_at_an_exhibition_-_x._la_grande_porte_de_kiev_-_allegro_alla_breve._maestoso._con_grandezza.ogg',
  },
  {
    id: 'grieg-rei-montanha',
    label: 'No salão do Rei da Montanha',
    title: 'Peer Gynt Suite No. 1, Op. 46 — IV. In the Hall of the Mountain King',
    durationLabel: '2:34',
    url: 'https://upload.wikimedia.org/wikipedia/commons/transcoded/b/bb/Musopen_-_In_the_Hall_Of_The_Mountain_King.ogg/Musopen_-_In_the_Hall_Of_The_Mountain_King.ogg.mp3',
    categoria: 'epica',
    artista: 'Edvard Grieg (m. 1907) · Czech National Symphony Orchestra',
    credito: 'Gravação do projeto Musopen liberada em domínio público, via Wikimedia Commons.',
    fonteUrl: 'https://commons.wikimedia.org/wiki/File:Musopen_-_In_the_Hall_Of_The_Mountain_King.ogg',
  },
  {
    id: 'cantiga-santa-maria-100',
    label: 'Cantiga 100 — Santa Maria, estrela do dia',
    title: 'Santa Maria, Strela do Dia (Cantigas de Santa Maria, séc. XIII)',
    durationLabel: '2:30',
    url: 'https://upload.wikimedia.org/wikipedia/commons/transcoded/1/13/Santa_Maria.ogg/Santa_Maria.ogg.mp3',
    categoria: 'medieval',
    artista: 'Corte de Afonso X (m. 1284) · Magdalen Kadel',
    credito: 'Composição medieval em domínio público; gravação liberada em domínio público pela intérprete, via Wikimedia Commons.',
    fonteUrl: 'https://commons.wikimedia.org/wiki/File:Santa_Maria.ogg',
  },
  {
    id: 'breves-dies-hominis',
    label: 'Breves dies hominis',
    title: 'Breves dies hominis (escola de Notre-Dame, séc. XII–XIII)',
    durationLabel: '3:32',
    url: 'https://upload.wikimedia.org/wikipedia/commons/transcoded/d/dd/Breves_dies_hominis.ogg/Breves_dies_hominis.ogg.mp3',
    categoria: 'medieval',
    artista: 'Léonin ou Pérotin · Magdalen Kadel',
    credito: 'Composição medieval em domínio público; gravação liberada em domínio público pela intérprete, via Wikimedia Commons.',
    fonteUrl: 'https://commons.wikimedia.org/wiki/File:Breves_dies_hominis.ogg',
  },
  {
    id: 'hildegard-o-frondens',
    label: 'O frondens virga',
    title: 'O frondens virga (Ordo Virtutum)',
    durationLabel: '1:58',
    url: 'https://upload.wikimedia.org/wikipedia/commons/transcoded/3/37/O_frondens.ogg/O_frondens.ogg.mp3',
    categoria: 'medieval',
    artista: 'Hildegarda de Bingen (m. 1179) · Magdalen Kadel',
    credito: 'Composição medieval em domínio público; gravação em CC BY-SA 3.0, via Wikimedia Commons.',
    fonteUrl: 'https://commons.wikimedia.org/wiki/File:O_frondens.ogg',
  },
];

export const READER_MUSIC_LICENSE_URL =
  'https://creativecommons.org/licenses/by/4.0/';

/** Crédito da faixa: formato oficial do Incompetech ou o da fonte. */
export function readerMusicCredit(track: ReaderMusicTrack): string {
  if (track.credito) return `"${track.title}" — ${track.artista}. ${track.credito}`;
  return `"${track.title}" — Kevin MacLeod (incompetech.com). Licensed under Creative Commons: By Attribution 4.0.`;
}

export const READER_MUSIC_CATEGORIA_LABELS: Record<ReaderMusicCategoria, string> = {
  leitura: 'Para a leitura',
  epica: 'Épicas instrumentais',
  medieval: 'Medievais',
};

/**
 * Silêncios de cada arquivo, medidos com ffmpeg (limiar de -50 dB)
 * em 14 dez 2026. Fora da tabela, nenhum silêncio de 0,5 s ou mais
 * (Meditação 2 não tem nenhum; as outras, só os listados), por isso
 * valem zero. A transição conta a partir do fim audível, não do fim
 * do arquivo — sem isso, "Manhã" teria quase 6 s de buraco. E a
 * faixa que entra na mistura começa depois do silêncio inicial dela
 * (só a Meditação 1 tem um), senão o começo da mistura seria mudo;
 * tocada à mão ou pelo caminho normal, ela começa do zero, como
 * sempre.
 */
const TRACK_SILENCE_SECONDS: Record<
  string,
  { leading: number; trailing: number }
> = {
  'gymnopedie-no-1': { leading: 0, trailing: 1.61 },
  'meditation-impromptu-01': { leading: 1.61, trailing: 1.08 },
  'meditation-impromptu-03': { leading: 0, trailing: 2.85 },
  morning: { leading: 0, trailing: 5.78 },
};

/** Duração da mistura entre duas faixas. */
export const READER_MUSIC_CROSSFADE_SECONDS = 6;
/** A próxima só é preparada quando faltam estes segundos para a mistura. */
const PREPARE_LEAD_SECONDS = 20;
/** Passo do ajuste de volume, só enquanto a mistura dura. */
const CROSSFADE_TICK_MS = 100;

/**
 * Instante (em segundos do arquivo) em que a mistura deve começar:
 * 6 s antes do fim audível. Devolve null enquanto a duração não é
 * conhecida (antes dos metadados ela vem NaN).
 */
export function readerMusicCrossfadeStart(
  durationSeconds: number,
  trailingSilenceSeconds: number,
): number | null {
  if (!Number.isFinite(durationSeconds) || durationSeconds <= 0) return null;
  return Math.max(
    0,
    durationSeconds -
      trailingSilenceSeconds -
      READER_MUSIC_CROSSFADE_SECONDS,
  );
}

/**
 * Multiplicadores da mistura em potência igual: quem sai desce em
 * cosseno, quem entra sobe em seno, e a soma das potências fica
 * constante (sem o mergulho de volume da rampa reta).
 */
export function readerMusicCrossfadeGains(progress: number): {
  outgoing: number;
  incoming: number;
} {
  const clamped = Math.min(1, Math.max(0, progress));
  const angle = (clamped * Math.PI) / 2;
  return { outgoing: Math.cos(angle), incoming: Math.sin(angle) };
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
  /** Transição suave sem pausa; ligada por padrão, preferência salva. */
  crossfade: boolean;
  /**
   * Barra da música visível. Sessão nova (saindo de idle) e erro a
   * mostram; parar (X) volta a idle com ela visível para a próxima
   * sessão. Pausar e abrir/fechar o painel não mexem nisto.
   */
  barVisible: boolean;
  panelOpen: boolean;
  narrationPlaying: boolean;
  /** Barra da narração VISÍVEL (não apenas narração aberta). */
  narrationBarOpen: boolean;
}

const PREFS_KEY = 'dalet_reader_music_prefs_v1';
const DEFAULT_VOLUME = 0.35;

function loadPrefs(): Pick<
  ReaderMusicState,
  'trackId' | 'volume' | 'repeatOne' | 'crossfade'
> {
  const fallback = {
    trackId: READER_MUSIC_TRACKS[0].id,
    volume: DEFAULT_VOLUME,
    repeatOne: false,
    crossfade: true,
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
      // Preferências antigas não têm o campo: ligada por padrão.
      crossfade: parsed.crossfade !== false,
    };
  } catch {
    return fallback;
  }
}

let state: ReaderMusicState = {
  ...(typeof window === 'undefined'
    ? {
        trackId: READER_MUSIC_TRACKS[0].id,
        volume: DEFAULT_VOLUME,
        repeatOne: false,
        crossfade: true,
      }
    : loadPrefs()),
  status: 'idle',
  barVisible: true,
  panelOpen: false,
  narrationPlaying: false,
  narrationBarOpen: false,
};

const listeners = new Set<() => void>();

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
        crossfade: state.crossfade,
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

/*
 * Tocadores. Cada atribuição de faixa a um tocador ganha um token de
 * geração novo, e os ouvintes daquela atribuição fecham sobre ele:
 * evento velho (erro, fim, timeupdate de uma faixa já trocada) vê o
 * token diferente e é ignorado. As promessas de play() conferem o
 * token do mesmo jeito antes de mexer no estado.
 */
interface Player {
  element: HTMLAudioElement;
  token: number;
  trackId: string | null;
  /** Multiplicador da mistura; 1 fora dela, 0 enquanto só prepara. */
  multiplier: number;
  detach: (() => void) | null;
}

interface Preparation {
  player: Player;
  trackId: string;
  /** Token da faixa atual para a qual esta preparação foi feita. */
  activeToken: number;
  /** Erro ao preparar não vira erro na tela: só cancela a mistura. */
  failed: boolean;
}

interface Crossfade {
  outgoing: Player;
  incoming: Player;
  outgoingToken: number;
  incomingToken: number;
  /**
   * Posição de quem sai quando a mistura engrenou; null enquanto o
   * play() de quem entra ainda não deu certo. O avanço da mistura
   * mede-se por essa posição, não pelo relógio: pausar congela os
   * dois e retomar continua de onde parou.
   */
  startedAt: number | null;
  timer: ReturnType<typeof setInterval> | null;
}

let tokenCounter = 0;
let active: Player | null = null;
let standby: Player | null = null;
let preparation: Preparation | null = null;
let crossfadeInCourse: Crossfade | null = null;
/** Faixa (token) cuja mistura já foi perdida: termina normal, sem insistir. */
let missedCrossfadeToken: number | null = null;

function trackById(trackId: string): ReaderMusicTrack {
  return READER_MUSIC_TRACKS.find((t) => t.id === trackId) ?? READER_MUSIC_TRACKS[0];
}

function sequenceNextTrackId(trackId: string): string {
  const index = READER_MUSIC_TRACKS.findIndex((t) => t.id === trackId);
  return READER_MUSIC_TRACKS[(index + 1) % READER_MUSIC_TRACKS.length].id;
}

/** O que vem depois sem a pessoa pedir: a mesma, ou a seguinte. */
function automaticNextTrackId(trackId: string): string {
  return state.repeatOne ? trackId : sequenceNextTrackId(trackId);
}

/**
 * Volume base: o escolhido, abaixado durante a narração. A mistura
 * é só um multiplicador por tocador por cima disto, então mexer no
 * volume ou a narração começar no meio dela vale para os dois.
 */
function applyVolume() {
  const base = state.narrationPlaying
    ? Math.min(state.volume * 0.25, 0.08)
    : state.volume;
  for (const player of [active, standby]) {
    if (player) {
      player.element.volume = Math.min(1, Math.max(0, base * player.multiplier));
    }
  }
}

function createPlayer(): Player {
  const element = new Audio();
  element.preload = 'none';
  return { element, token: 0, trackId: null, multiplier: 1, detach: null };
}

function clearPlayer(player: Player) {
  player.token = ++tokenCounter;
  player.trackId = null;
  player.multiplier = 1;
  player.detach?.();
  player.detach = null;
  player.element.pause();
  player.element.removeAttribute('src');
  player.element.preload = 'none';
  player.element.load();
}

function assignPlayer(
  player: Player,
  track: ReaderMusicTrack,
  options: { preload: 'none' | 'auto'; multiplier: number; startAtSeconds?: number },
) {
  player.detach?.();
  const token = ++tokenCounter;
  player.token = token;
  player.trackId = track.id;
  player.multiplier = options.multiplier;
  const element = player.element;
  const current = () => player.token === token;
  const onTimeUpdate = () => {
    // Fora da mistura, quem vigia a hora é o timeupdate normal.
    if (current() && player === active) checkCrossfadeSchedule();
  };
  const onLoadedMetadata = () => {
    if (!current()) return;
    const startAt = options.startAtSeconds ?? 0;
    if (startAt > 0 && Number.isFinite(element.duration)) {
      element.currentTime = Math.min(startAt, element.duration);
    }
    if (player === active) checkCrossfadeSchedule();
  };
  const onPlaying = () => {
    if (current() && player === active && state.status === 'loading') {
      emit({ status: 'playing' });
    }
  };
  const onError = () => {
    if (current()) onPlayerError(player);
  };
  const onEnded = () => {
    if (current()) onPlayerEnded(player);
  };
  element.addEventListener('timeupdate', onTimeUpdate);
  element.addEventListener('loadedmetadata', onLoadedMetadata);
  element.addEventListener('playing', onPlaying);
  element.addEventListener('error', onError);
  element.addEventListener('ended', onEnded);
  player.detach = () => {
    element.removeEventListener('timeupdate', onTimeUpdate);
    element.removeEventListener('loadedmetadata', onLoadedMetadata);
    element.removeEventListener('playing', onPlaying);
    element.removeEventListener('error', onError);
    element.removeEventListener('ended', onEnded);
  };
  element.preload = options.preload;
  element.src = track.url ?? `${import.meta.env.BASE_URL}musicas/${track.file}`;
  element.load();
  applyVolume();
}

function safePlay(player: Player): Promise<void> {
  try {
    return player.element.play();
  } catch (error) {
    return Promise.reject(error);
  }
}

function showError() {
  // Erro faz a barra reaparecer: escondida, ninguém veria o aviso.
  emit({ status: 'error', barVisible: true });
}

function discardPreparation() {
  if (!preparation) return;
  clearPlayer(preparation.player);
  preparation = null;
}

function stopCrossfadeTimer(fade: Crossfade) {
  if (fade.timer !== null) {
    clearInterval(fade.timer);
    fade.timer = null;
  }
}

function isCrossfadeCurrent(fade: Crossfade): boolean {
  return (
    crossfadeInCourse === fade &&
    fade.outgoing.token === fade.outgoingToken &&
    fade.incoming.token === fade.incomingToken
  );
}

/** Mistura concluída (ou quem saía acabou/falhou): quem entrou é a faixa. */
function finishCrossfade() {
  const fade = crossfadeInCourse;
  if (!fade) return;
  stopCrossfadeTimer(fade);
  crossfadeInCourse = null;
  fade.incoming.multiplier = 1;
  clearPlayer(fade.outgoing);
  active = fade.incoming;
  standby = fade.outgoing;
  applyVolume();
}

/**
 * Quem entrava falhou: volta tudo para quem saía, em volume cheio, e
 * esta faixa não tenta misturar de novo — termina normal e o fim
 * dela tenta a próxima pelo caminho normal. Devolve true se quem
 * saía já tinha acabado e a próxima já foi pedida por aqui.
 */
function abortCrossfade(): boolean {
  const fade = crossfadeInCourse;
  if (!fade) return false;
  stopCrossfadeTimer(fade);
  crossfadeInCourse = null;
  clearPlayer(fade.incoming);
  active = fade.outgoing;
  standby = fade.incoming;
  fade.outgoing.multiplier = 1;
  missedCrossfadeToken = fade.outgoing.token;
  applyVolume();
  if (fade.outgoing.trackId && state.trackId !== fade.outgoing.trackId) {
    emit({ trackId: fade.outgoing.trackId });
    persist();
  }
  if (
    fade.outgoing.element.ended &&
    fade.outgoing.trackId &&
    (state.status === 'playing' || state.status === 'loading')
  ) {
    void playTrack(automaticNextTrackId(fade.outgoing.trackId));
    return true;
  }
  return false;
}

function onPlayerError(player: Player) {
  if (preparation?.player === player) {
    // A faixa atual segue tocando; só a mistura fica sem efeito, e a
    // preparação falhada não é repetida a cada timeupdate.
    preparation.failed = true;
    return;
  }
  const fade = crossfadeInCourse;
  if (fade && (player === fade.incoming || player === fade.outgoing)) {
    // Ainda engrenando, quem decide é o resultado dos play().
    if (fade.startedAt === null) return;
    if (player === fade.incoming) abortCrossfade();
    else finishCrossfade();
    return;
  }
  if (
    player === active &&
    (state.status === 'loading' || state.status === 'playing')
  ) {
    discardPreparation();
    showError();
  }
}

function onPlayerEnded(player: Player) {
  const fade = crossfadeInCourse;
  if (fade && (player === fade.incoming || player === fade.outgoing)) {
    // Quem sai pode acabar um fio antes de a mistura fechar (faixa
    // sem silêncio final, timeupdate atrasado): fecha na hora, com
    // quem entrou em volume cheio. Ainda engrenando, o resultado do
    // play() decide. Quem entrou acabar durante a mistura não
    // acontece com faixas destes tamanhos; se acontecesse, ignorar
    // evita avanço em dobro.
    if (player === fade.outgoing && fade.startedAt !== null) finishCrossfade();
    return;
  }
  if (player !== active || !player.trackId || state.status === 'idle') return;
  // Caminho normal (mistura desligada, perdida ou sem preparação):
  // uma tentativa da próxima; se ela falhar, erro na tela, sem laço.
  void playTrack(automaticNextTrackId(player.trackId));
}

function prepareNext(trackId: string) {
  if (!active) return;
  if (
    preparation &&
    preparation.trackId === trackId &&
    preparation.activeToken === active.token
  ) {
    return;
  }
  discardPreparation();
  // O segundo tocador só nasce aqui, quando é mesmo necessário.
  const player = standby ?? createPlayer();
  standby = player;
  assignPlayer(player, trackById(trackId), {
    preload: 'auto',
    multiplier: 0,
    startAtSeconds: TRACK_SILENCE_SECONDS[trackId]?.leading ?? 0,
  });
  preparation = { player, trackId, activeToken: active.token, failed: false };
}

/**
 * Vigia da transição, chamada pelo timeupdate da faixa atual e
 * quando uma preferência muda perto do fim. Antes da janela, nada
 * baixa; dentro dela, a próxima prepara; na hora, só mistura se a
 * próxima já der para tocar — senão a atual termina normal.
 */
function checkCrossfadeSchedule() {
  if (!state.crossfade || crossfadeInCourse || !active?.trackId) return;
  if (state.status !== 'playing' && state.status !== 'paused') return;
  if (missedCrossfadeToken === active.token) return;
  const start = readerMusicCrossfadeStart(
    active.element.duration,
    TRACK_SILENCE_SECONDS[active.trackId]?.trailing ?? 0,
  );
  if (start === null) return;
  const now = active.element.currentTime;
  if (now < start - PREPARE_LEAD_SECONDS) return;
  const nextId = automaticNextTrackId(active.trackId);
  if (now < start) {
    prepareNext(nextId);
    return;
  }
  // Na hora ou um fio depois (o timeupdate não é relógio fino).
  // Pausada aqui, a decisão fica para a retomada.
  if (state.status !== 'playing') return;
  const ready =
    preparation !== null &&
    preparation.trackId === nextId &&
    preparation.activeToken === active.token &&
    !preparation.failed &&
    preparation.player.element.readyState >=
      HTMLMediaElement.HAVE_FUTURE_DATA &&
    !preparation.player.element.seeking;
  if (!ready) {
    // Sem preparação (ligou tarde, salto de timeupdate), ainda a
    // baixar ou falhada: nada de mistura atrasada nem de buraco
    // à espera — a faixa termina normal.
    missedCrossfadeToken = active.token;
    discardPreparation();
    return;
  }
  beginCrossfade();
}

function beginCrossfade() {
  if (!active || !preparation) return;
  const incoming = preparation.player;
  preparation = null;
  incoming.multiplier = 0;
  const fade: Crossfade = {
    outgoing: active,
    incoming,
    outgoingToken: active.token,
    incomingToken: incoming.token,
    startedAt: null,
    timer: null,
  };
  crossfadeInCourse = fade;
  applyVolume();
  void startCrossfadePlayback(fade);
}

/**
 * Põe quem entra a tocar (e quem sai, quando isto é uma retomada de
 * mistura ainda por engrenar). O título só passa à faixa nova quando
 * o play() dela dá certo; se o navegador recusar (por exemplo, um
 * elemento que nunca tocou, fora de um toque), a atual continua em
 * volume cheio e termina normal — recusa da mistura não é erro.
 */
async function startCrossfadePlayback(fade: Crossfade) {
  // play() num elemento acabado recomeça a faixa do zero: nunca.
  const outgoingPlay = fade.outgoing.element.ended
    ? Promise.reject(new Error('faixa já terminada'))
    : safePlay(fade.outgoing);
  const [outgoingResult, incomingResult] = await Promise.allSettled([
    outgoingPlay,
    safePlay(fade.incoming),
  ]);
  if (!isCrossfadeCurrent(fade)) return;
  if (state.status === 'paused') {
    // Pausou enquanto engrenava: os dois parados, mistura pendente;
    // retomar tenta de novo por aqui.
    fade.outgoing.element.pause();
    fade.incoming.element.pause();
    return;
  }
  if (incomingResult.status === 'rejected') {
    if (outgoingResult.status === 'fulfilled' || fade.outgoing.element.ended) {
      if (!abortCrossfade()) emit({ status: 'playing' });
    } else {
      showError();
    }
    return;
  }
  active = fade.incoming;
  standby = fade.outgoing;
  if (fade.incoming.trackId) {
    emit({ trackId: fade.incoming.trackId, status: 'playing' });
    persist();
  }
  if (
    outgoingResult.status === 'rejected' ||
    fade.outgoing.element.ended ||
    fade.outgoing.element.error
  ) {
    finishCrossfade();
    return;
  }
  fade.startedAt = fade.outgoing.element.currentTime;
  updateCrossfadeGains();
  startCrossfadeTimer(fade);
}

function startCrossfadeTimer(fade: Crossfade) {
  stopCrossfadeTimer(fade);
  if (crossfadeInCourse !== fade) return;
  fade.timer = setInterval(updateCrossfadeGains, CROSSFADE_TICK_MS);
}

function updateCrossfadeGains() {
  const fade = crossfadeInCourse;
  if (!fade || fade.startedAt === null) return;
  const progress =
    (fade.outgoing.element.currentTime - fade.startedAt) /
    READER_MUSIC_CROSSFADE_SECONDS;
  if (progress >= 1) {
    finishCrossfade();
    return;
  }
  const gains = readerMusicCrossfadeGains(progress);
  fade.outgoing.multiplier = gains.outgoing;
  fade.incoming.multiplier = gains.incoming;
  applyVolume();
}

/** Cancela mistura e preparação; a faixa pedida entra já, no tocador atual. */
function cancelCrossfadeAndPreparation() {
  discardPreparation();
  const fade = crossfadeInCourse;
  if (fade) {
    stopCrossfadeTimer(fade);
    crossfadeInCourse = null;
    const other = fade.outgoing === active ? fade.incoming : fade.outgoing;
    clearPlayer(other);
    standby = other;
  }
  if (active) active.multiplier = 1;
}

/**
 * Caminho normal: toque numa faixa, próxima à mão, tentar de novo e
 * fim de faixa sem mistura. Sempre do começo do arquivo.
 */
async function playTrack(trackId: string) {
  const track = trackById(trackId);
  const leavingIdle = state.status === 'idle';
  cancelCrossfadeAndPreparation();
  const player = active ?? createPlayer();
  active = player;
  assignPlayer(player, track, { preload: 'none', multiplier: 1 });
  const token = player.token;
  emit({
    trackId: track.id,
    status: 'loading',
    // Sessão nova começa com a barra visível; troca de faixa dentro
    // da sessão não a faz reaparecer.
    ...(leavingIdle ? { barVisible: true } : {}),
  });
  persist();
  applyVolume();
  try {
    await player.element.play();
  } catch (error) {
    if (player.token !== token || player !== active) return;
    if (state.status === 'paused') return;
    // Troca rápida de faixa aborta o play anterior: não é falha de rede.
    if (error instanceof DOMException && error.name === 'AbortError') return;
    showError();
    return;
  }
  if (player.token !== token || player !== active) return;
  if (state.status === 'paused') return;
  emit({ status: 'playing' });
  checkCrossfadeSchedule();
}

function pauseMusic() {
  const fade = crossfadeInCourse;
  if (fade) {
    stopCrossfadeTimer(fade);
    fade.outgoing.element.pause();
    fade.incoming.element.pause();
  } else {
    active?.element.pause();
  }
  // Pausar não mexe na visibilidade da barra.
  emit({ status: 'paused' });
}

async function resumeMusic() {
  if (!active) return;
  const fade = crossfadeInCourse;
  if (fade) {
    emit({ status: 'loading' });
    if (fade.startedAt === null) {
      await startCrossfadePlayback(fade);
      return;
    }
    // Os dois play() saem já, dentro do toque que retomou.
    const outgoingPlay = fade.outgoing.element.ended
      ? Promise.reject(new Error('faixa já terminada'))
      : safePlay(fade.outgoing);
    const [outgoingResult, incomingResult] = await Promise.allSettled([
      outgoingPlay,
      safePlay(fade.incoming),
    ]);
    if (!isCrossfadeCurrent(fade)) return;
    if (state.status === 'paused') {
      fade.outgoing.element.pause();
      fade.incoming.element.pause();
      return;
    }
    if (incomingResult.status === 'fulfilled' && outgoingResult.status === 'fulfilled') {
      emit({ status: 'playing' });
      updateCrossfadeGains();
      startCrossfadeTimer(fade);
    } else if (incomingResult.status === 'fulfilled') {
      finishCrossfade();
      emit({ status: 'playing' });
    } else if (outgoingResult.status === 'fulfilled') {
      if (!abortCrossfade()) emit({ status: 'playing' });
    } else {
      showError();
    }
    return;
  }
  const player = active;
  const token = player.token;
  emit({ status: 'loading' });
  try {
    await player.element.play();
  } catch (error) {
    if (player.token !== token || player !== active) return;
    if (state.status === 'paused') return;
    if (error instanceof DOMException && error.name === 'AbortError') return;
    showError();
    return;
  }
  if (player.token !== token || player !== active) return;
  if (state.status === 'paused') return;
  emit({ status: 'playing' });
  checkCrossfadeSchedule();
}

export function toggleReaderMusic(trackId?: string) {
  const target = trackId ?? state.trackId;
  if (target === state.trackId && active) {
    if (state.status === 'playing') {
      pauseMusic();
      return;
    }
    if (state.status === 'paused') {
      void resumeMusic();
      return;
    }
    // Já a carregar esta faixa: um segundo toque não recomeça nada.
    if (state.status === 'loading') return;
  }
  // Outra faixa (ou erro, ou sessão nova): já, cancelando a mistura.
  void playTrack(target);
}

export function nextReaderMusicTrack() {
  // Próxima à mão é sempre a seguinte da sequência, já, mesmo no
  // meio de uma mistura ou com "repetir a faixa" ligado.
  void playTrack(sequenceNextTrackId(state.trackId));
}

export function stopReaderMusic() {
  if (crossfadeInCourse) stopCrossfadeTimer(crossfadeInCourse);
  crossfadeInCourse = null;
  preparation = null;
  missedCrossfadeToken = null;
  if (active) clearPlayer(active);
  if (standby) clearPlayer(standby);
  emit({ status: 'idle', barVisible: true });
}

export function setReaderMusicVolume(volume: number) {
  emit({ volume: Math.min(1, Math.max(0, volume)) });
  persist();
  applyVolume();
}

export function setReaderMusicRepeatOne(repeatOne: boolean) {
  if (state.repeatOne === repeatOne) return;
  emit({ repeatOne });
  persist();
  // Mistura em curso não se desfaz: a escolha vale para o fim da
  // faixa nova. Perto do fim, a preparação errada sai e a certa
  // entra se ainda houver janela; perdida a hora, o fim normal já
  // usa a escolha nova.
  if (crossfadeInCourse) return;
  if (
    preparation &&
    active?.trackId &&
    preparation.trackId !== automaticNextTrackId(active.trackId)
  ) {
    discardPreparation();
  }
  checkCrossfadeSchedule();
}

export function setReaderMusicCrossfade(crossfade: boolean) {
  if (state.crossfade === crossfade) return;
  emit({ crossfade });
  persist();
  if (!crossfade) {
    // Sem pré-carga daqui em diante; uma mistura já em curso fecha
    // normalmente, sem corte a meio.
    if (!crossfadeInCourse) discardPreparation();
    return;
  }
  checkCrossfadeSchedule();
}

export function setReaderMusicBarVisible(barVisible: boolean) {
  if (state.barVisible === barVisible) return;
  emit({ barVisible });
}

export function toggleReaderMusicBarVisible() {
  emit({ barVisible: !state.barVisible });
}

export function setReaderMusicPanelOpen(panelOpen: boolean) {
  // Abrir/fechar o painel não mexe na visibilidade da barra.
  emit({ panelOpen });
}

/**
 * Ligação mínima com a narração do Leitor: abaixa a música e empilha
 * as barras. `barOpen` é a barra da voz VISÍVEL, não apenas aberta.
 */
export function setReaderNarrationState(playing: boolean, barOpen: boolean) {
  if (state.narrationPlaying === playing && state.narrationBarOpen === barOpen) {
    return;
  }
  emit({ narrationPlaying: playing, narrationBarOpen: barOpen });
  applyVolume();
}
