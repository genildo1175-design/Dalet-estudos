/**
 * Ícones de estado das barras escondíveis (14 dez 2026): a nota da
 * música e os fones da narração moram no cabeçalho enquanto a
 * sessão está ativa, e tocar neles só mostra ou esconde a barra —
 * nunca pausa, para ou perde o lugar. Tocando (e carregando, na
 * música): botão preenchido com pontinho dourado, sem animação.
 * Pausado, concluído ou com erro: presente, apagado, sem pontinho.
 *
 * Os mesmos botões servem o cabeçalho do Leitor (web e celular), a
 * faixa fina recolhida e o cabeçalho geral fora do Leitor, sem
 * duplicar ícone em lugar nenhum: quem chama decide onde ele mora
 * e se aparece sem sessão (na web, a nota abre o painel e o play
 * começa a narração, como sempre).
 */
import type { MouseEvent } from 'react';
import { DaletIcon } from '../ui';
import type { ChapterAudioStatus } from './ChapterAudioBar';
import {
  setReaderMusicBarVisible,
  setReaderMusicPanelOpen,
  toggleReaderMusicBarVisible,
  useReaderMusic,
} from '../services/readerMusicService';

type PlaybackKind = 'music' | 'narration';

const BASE_CLASSES =
  'relative inline-flex items-center justify-center rounded-full transition-colors cursor-pointer touch-manipulation disabled:opacity-35 disabled:pointer-events-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]';
const HIGHLIGHTED_CLASSES =
  'bg-[var(--dalet-olive-900)] text-[var(--dalet-ivory)]';
const MUTED_CLASSES =
  'text-[var(--dalet-ink-muted)] hover:bg-[var(--dalet-ivory)] hover:text-[var(--dalet-olive-950)]';

function GoldDot() {
  return (
    <span
      aria-hidden="true"
      className="absolute right-0.5 top-0.5 h-2 w-2 rounded-full bg-[var(--dalet-gold-600)] ring-2 ring-[var(--dalet-ivory)]"
    />
  );
}

/**
 * Devolve o foco ao ícone visível da sessão (há uma cópia por
 * cabeçalho, e a do outro tamanho de tela fica escondida pelo CSS).
 * Só é chamado quando quem escondeu a barra estava com o foco no
 * botão de esconder — no toque, nada salta nem rola.
 */
function focusPlaybackStatusIcon(kind: PlaybackKind) {
  const candidates = document.querySelectorAll<HTMLButtonElement>(
    `[data-dalet-playback-icon="${kind}"]`,
  );
  for (const candidate of candidates) {
    if (candidate.getClientRects().length > 0) {
      candidate.focus({ preventScroll: true });
      return;
    }
  }
}

/**
 * Setinha para baixo das barras: esconde sem parar. Diferente do X,
 * que encerra a sessão.
 */
export function HidePlaybackBarButton({
  kind,
  label,
  onHide,
  className = '',
}: {
  kind: PlaybackKind;
  label: string;
  onHide: () => void;
  className?: string;
}) {
  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    if (document.activeElement === event.currentTarget) {
      focusPlaybackStatusIcon(kind);
    }
    onHide();
  };
  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label={label}
      title="Esconder barra — não para"
      className={`inline-flex shrink-0 items-center justify-center rounded-full text-[var(--dalet-ink-muted)] hover:bg-[var(--dalet-ivory)] hover:text-[var(--dalet-olive-950)] cursor-pointer touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)] ${className}`}
    >
      <DaletIcon name="chevron-down" size={19} />
    </button>
  );
}

const MUSIC_STATUS_LABELS = {
  loading: 'Música carregando',
  playing: 'Música tocando',
  paused: 'Música pausada',
  error: 'Música com erro',
} as const;

/**
 * Nota da música. Com sessão ativa, mostra/esconde a barra (com o
 * painel completo aberto, a barra está coberta por ele: o toque
 * fecha o painel e mostra a barra). Sem sessão, só aparece onde
 * `openPanelWhenIdle` — a pílula da web, como antes; no celular a
 * música começa pela chave de boca.
 */
export function MusicStatusButton({
  className = '',
  iconSize = 18,
  openPanelWhenIdle = false,
}: {
  className?: string;
  iconSize?: number;
  openPanelWhenIdle?: boolean;
}) {
  const music = useReaderMusic();

  if (music.status === 'idle') {
    if (!openPanelWhenIdle) return null;
    return (
      <button
        type="button"
        data-dalet-playback-icon="music"
        onClick={() => setReaderMusicPanelOpen(true)}
        aria-haspopup="dialog"
        aria-expanded={music.panelOpen}
        aria-label="Música instrumental opcional da leitura"
        title="Música instrumental"
        className={`${BASE_CLASSES} ${
          music.panelOpen ? HIGHLIGHTED_CLASSES : MUTED_CLASSES
        } ${className}`}
      >
        <DaletIcon name="music" size={iconSize} />
      </button>
    );
  }

  const barShown = music.barVisible && !music.panelOpen;
  const sounding = music.status === 'playing' || music.status === 'loading';
  const label = `${MUSIC_STATUS_LABELS[music.status]} — ${
    barShown ? 'esconder barra' : 'mostrar barra'
  }`;
  return (
    <button
      type="button"
      data-dalet-playback-icon="music"
      onClick={() => {
        if (music.panelOpen) {
          setReaderMusicPanelOpen(false);
          setReaderMusicBarVisible(true);
          return;
        }
        toggleReaderMusicBarVisible();
      }}
      aria-expanded={barShown}
      aria-label={label}
      title={label}
      className={`${BASE_CLASSES} ${
        sounding ? HIGHLIGHTED_CLASSES : MUTED_CLASSES
      } ${className}`}
    >
      <DaletIcon name="music" size={iconSize} />
      {sounding && <GoldDot />}
    </button>
  );
}

const NARRATION_STATUS_LABELS: Record<ChapterAudioStatus, string> = {
  idle: 'Narração',
  playing: 'Narração tocando',
  loading: 'Narração carregando próximo capítulo',
  paused: 'Narração pausada',
  finished: 'Narração concluída',
  unsupported: 'Voz do aparelho indisponível',
  error: 'Narração com erro',
};

/**
 * Fones da narração. `onPress` é o mesmo caminho de sempre do
 * Leitor: sem sessão começa a narração; com sessão ativa, só
 * mostra/esconde a barra. Sem sessão, o ícone é o de sempre do
 * lugar (fones no celular, play na pílula da web) e só aparece
 * onde `showWhenIdle`; com sessão, são os fones em todo lugar.
 */
export function NarrationStatusButton({
  active,
  status,
  barVisible,
  onPress,
  className = '',
  iconSize = 18,
  idleIcon = 'headphones',
  showWhenIdle = false,
  startDisabled = false,
}: {
  /** Sessão de narração ativa, visível ou escondida. */
  active: boolean;
  status: ChapterAudioStatus;
  barVisible: boolean;
  onPress: () => void;
  className?: string;
  iconSize?: number;
  idleIcon?: 'headphones' | 'play';
  showWhenIdle?: boolean;
  /** Só trava o começo (capítulo carregando); a sessão ativa, nunca. */
  startDisabled?: boolean;
}) {
  if (!active) {
    if (!showWhenIdle) return null;
    return (
      <button
        type="button"
        data-dalet-playback-icon="narration"
        onClick={onPress}
        disabled={startDisabled}
        aria-label="Ouvir capítulo com a voz do aparelho"
        title="Ouvir capítulo — abre a narração"
        className={`${BASE_CLASSES} ${MUTED_CLASSES} ${className}`}
      >
        <DaletIcon name={idleIcon} size={iconSize} />
      </button>
    );
  }

  const sounding = status === 'playing' || status === 'loading';
  const label = `${NARRATION_STATUS_LABELS[status]} — ${
    barVisible ? 'esconder barra' : 'mostrar barra'
  }`;
  return (
    <button
      type="button"
      data-dalet-playback-icon="narration"
      onClick={onPress}
      aria-expanded={barVisible}
      aria-label={label}
      title={label}
      className={`${BASE_CLASSES} ${
        sounding ? HIGHLIGHTED_CLASSES : MUTED_CLASSES
      } ${className}`}
    >
      <DaletIcon name="headphones" size={iconSize} />
      {sounding && <GoldDot />}
    </button>
  );
}
