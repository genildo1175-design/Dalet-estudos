/**
 * Cartões acima do texto do capítulo: mini-mapa Atlas, Resumo do
 * livro, Chave Exegética do capítulo e Comentários do capítulo.
 *
 * Arranjo inspirado no levantamento da tela de leitura do modelo,
 * com identidade e bases do Dalet. O mini-mapa usa um tile real de
 * satélite Sentinel-2 (EOX, CC BY 4.0) da região do livro e leva ao
 * Atlas já enquadrado nela. Os demais cartões abrem os painéis de
 * estudo da leitura (ReaderStudyPanel).
 */
import type { BiblicalBook } from '../../data/biblicalBooks';
import { DaletIcon } from '../../ui';
import {
  READER_ATLAS_FOCUS_KEY,
  type ReaderAtlasFocus,
  type ReaderStudyToolRequest,
} from './readerShared';

/** Região do Atlas mais ligada a cada livro (enquadramento honesto). */
export function atlasFocusForBook(book: BiblicalBook): ReaderAtlasFocus {
  if (book.id === 'gen') {
    return { mapId: 'abraao', lat: 33.5, lon: 42, zoom: 6, label: 'Jornada de Abraão' };
  }
  if (['exo', 'lev', 'num', 'deu', 'jos'].includes(book.id)) {
    return { mapId: 'exodo', lat: 30.5, lon: 33.5, zoom: 6, label: 'Rota tradicional do Êxodo' };
  }
  if (['mat', 'mar', 'luc', 'joa'].includes(book.id)) {
    return { mapId: 'jesus', lat: 32.3, lon: 35.4, zoom: 8, label: 'Caminhadas de Jesus' };
  }
  if (book.id === 'ato') {
    return { mapId: 'paulo', lat: 37.5, lon: 27, zoom: 6, label: 'Viagens de Paulo' };
  }
  if (book.testament === 'NT') {
    return { mapId: 'paulo', lat: 37.5, lon: 27, zoom: 6, label: 'Mundo do Novo Testamento' };
  }
  return { mapId: 'exodo', lat: 31.8, lon: 35.2, zoom: 7, label: 'Terra de Israel e arredores' };
}

function satelliteTileUrl(lat: number, lon: number, zoom: number): string {
  const scale = 2 ** zoom;
  const x = Math.floor(((lon + 180) / 360) * scale);
  const sin = Math.sin((lat * Math.PI) / 180);
  const y = Math.floor(
    (0.5 - Math.log((1 + sin) / (1 - sin)) / (4 * Math.PI)) * scale,
  );
  return `https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless-2016_3857/default/g/${zoom}/${y}/${x}.jpg`;
}

export interface ReaderChapterCardsProps {
  currentBook: BiblicalBook;
  onOpenAtlas: () => void;
  onOpenTool: (request: ReaderStudyToolRequest) => void;
}

export function ReaderChapterCards({
  currentBook,
  onOpenAtlas,
  onOpenTool,
}: ReaderChapterCardsProps) {
  const focus = atlasFocusForBook(currentBook);

  const openAtlas = () => {
    try {
      window.localStorage.setItem(
        READER_ATLAS_FOCUS_KEY,
        JSON.stringify(focus),
      );
    } catch {
      // Sem armazenamento, o Atlas abre no enquadramento padrão.
    }
    onOpenAtlas();
  };

  const cardClass =
    'flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-[var(--dalet-border)] bg-[var(--dalet-surface)] px-3 text-sm font-semibold text-[var(--dalet-olive-950)] transition-colors hover:border-[var(--dalet-gold-500)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]';

  return (
    <section
      aria-label="Estudo do capítulo"
      className="grid w-full grid-cols-[64px_minmax(0,1fr)] items-stretch gap-2 sm:grid-cols-[104px_minmax(0,1fr)]"
    >
      {/* Mini-mapa Atlas */}
      <button
        type="button"
        onClick={openAtlas}
        aria-label={`Abrir o Atlas Bíblico — ${focus.label}`}
        title={`${focus.label} · Satélite Sentinel-2, EOX (CC BY 4.0)`}
        className="relative overflow-hidden rounded-lg border border-[var(--dalet-border)] text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
      >
        <img
          src={satelliteTileUrl(focus.lat, focus.lon, focus.zoom)}
          alt=""
          loading="lazy"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <span className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
        <span className="relative flex h-full flex-col justify-end p-2 text-white">
          <span className="text-[11px] font-semibold leading-tight">
            {focus.label}
          </span>
          <span className="text-[8px] leading-tight text-white/80">
            Sentinel-2 · EOX (CC BY 4.0)
          </span>
        </span>
      </button>

      <div className="grid grid-rows-2 gap-2">
        {/* Resumo do livro */}
        <button
          type="button"
          onClick={() => onOpenTool({ id: 'resumo-livro', scope: 'chapter' })}
          className={cardClass}
        >
          <DaletIcon
            name="layers"
            size={15}
            className="shrink-0 text-[var(--dalet-gold-700)]"
          />
          Resumo do livro
        </button>

        <div className="grid grid-cols-2 gap-2">
          {/* Chave Exegética do capítulo */}
          <button
            type="button"
            onClick={() =>
              onOpenTool({ id: 'chave-exegetica', scope: 'chapter' })
            }
            className={cardClass}
          >
            <DaletIcon
              name="compass"
              size={15}
              className="shrink-0 text-[var(--dalet-gold-700)]"
            />
            <span className="truncate">Chave Exegética</span>
          </button>

          {/* Comentários do capítulo */}
          <button
            type="button"
            onClick={() => onOpenTool({ id: 'comentarios', scope: 'chapter' })}
            className={cardClass}
          >
            <DaletIcon
              name="commentary"
              size={15}
              className="shrink-0 text-[var(--dalet-gold-700)]"
            />
            <span className="truncate">Comentários</span>
          </button>
        </div>
      </div>
    </section>
  );
}

export interface ReaderListenCardProps {
  currentBook: BiblicalBook;
  currentChapter: number;
  playing: boolean;
  disabled: boolean;
  onToggleListen: () => void;
}

/**
 * Cartão "Ouça este capítulo" (celular, no espírito do print de
 * Genildo): áudio real com a voz do aparelho, título honesto — não
 * é podcast nem gravação. Fica fora do bloco fixo para não engordar
 * a parte parada no topo.
 */
export function ReaderListenCard({
  currentBook,
  currentChapter,
  playing,
  disabled,
  onToggleListen,
}: ReaderListenCardProps) {
  return (
    <button
      type="button"
      onClick={onToggleListen}
      disabled={disabled}
      aria-pressed={playing}
      aria-label={
        playing
          ? `Pausar áudio de ${currentBook.name} ${currentChapter}`
          : `Ouvir ${currentBook.name} ${currentChapter} com a voz do aparelho`
      }
      className="flex w-full items-center gap-3 rounded-2xl border border-[var(--dalet-border)] bg-[var(--dalet-surface)] px-3 py-2.5 text-left transition-colors hover:border-[var(--dalet-gold-500)] disabled:opacity-45 disabled:pointer-events-none cursor-pointer touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)] lg:hidden"
    >
      <span
        aria-hidden="true"
        className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[var(--dalet-olive-900)] font-dalet-display text-lg font-semibold text-[var(--dalet-ivory)]"
      >
        {currentBook.name.charAt(0)}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--dalet-wine)]">
          Ouça este capítulo · voz do aparelho
        </span>
        <span className="block truncate text-[15px] font-semibold leading-snug text-[var(--dalet-olive-950)]">
          {currentBook.name} {currentChapter}
        </span>
      </span>
      <span
        aria-hidden="true"
        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[var(--dalet-wine)] text-white shadow-md"
      >
        <DaletIcon name={playing ? 'pause' : 'play'} size={19} />
      </span>
    </button>
  );
}
