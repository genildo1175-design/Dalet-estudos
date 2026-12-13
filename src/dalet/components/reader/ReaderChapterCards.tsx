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
    'flex min-h-[38px] items-center justify-center gap-1.5 rounded-lg border border-[var(--dalet-border)] bg-[var(--dalet-surface)] px-2.5 py-1 text-[13px] font-semibold leading-tight text-[var(--dalet-olive-950)] transition-colors hover:border-[var(--dalet-gold-500)] cursor-pointer touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)] sm:text-sm lg:min-h-[40px]';

  return (
    <section
      aria-label="Estudo do capítulo"
      className="grid w-full grid-cols-[56px_minmax(0,1fr)] items-stretch gap-1.5 sm:grid-cols-[88px_minmax(0,1fr)]"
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
        <span className="relative flex h-full flex-col justify-end p-1.5 text-white">
          <span className="text-[11px] font-semibold leading-tight">
            {focus.label}
          </span>
          <span className="text-[8px] leading-tight text-white/80">
            Sentinel-2 · EOX (CC BY 4.0)
          </span>
        </span>
      </button>

      <div className="grid grid-rows-2 gap-1.5">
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
          <span className="truncate">Resumo do livro</span>
        </button>

        <div className="grid grid-cols-2 gap-1.5">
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

