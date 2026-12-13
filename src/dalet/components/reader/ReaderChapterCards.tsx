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
import { BOOK_INTRODUCTIONS } from '../../data/bookIntroductions';
import { classicCommentariesForChapter } from '../../data/classicCommentary';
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
  currentChapter: number;
  onOpenAtlas: () => void;
  onOpenTool: (request: ReaderStudyToolRequest) => void;
}

export function ReaderChapterCards({
  currentBook,
  currentChapter,
  onOpenAtlas,
  onOpenTool,
}: ReaderChapterCardsProps) {
  const intro = BOOK_INTRODUCTIONS[currentBook.id];
  const focus = atlasFocusForBook(currentBook);
  const chapterCommentaries = classicCommentariesForChapter(
    currentBook.id,
    currentChapter,
  );
  const commentaryAuthors = chapterCommentaries.length;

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
    'group min-h-[104px] rounded-xl border border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-3.5 text-left shadow-sm transition-colors hover:border-[var(--dalet-gold-500)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]';
  const eyebrowClass =
    'text-[11px] font-bold uppercase tracking-[0.08em] text-[var(--dalet-gold-700)]';
  const titleClass =
    'mt-1 font-dalet-display text-lg leading-snug text-[var(--dalet-olive-950)]';
  const bodyClass = 'mt-1 text-sm leading-relaxed text-[var(--dalet-ink-muted)]';

  return (
    <section
      aria-label="Estudo do capítulo"
      className="mx-auto grid w-full max-w-[880px] grid-cols-2 gap-2.5 lg:grid-cols-5"
    >
      {/* Mini-mapa Atlas */}
      <button
        type="button"
        onClick={openAtlas}
        aria-label={`Abrir o Atlas Bíblico — ${focus.label}`}
        className="relative col-span-2 min-h-[112px] overflow-hidden rounded-xl border border-[var(--dalet-border)] text-left shadow-sm cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)] lg:col-span-1 lg:row-span-2"
      >
        <img
          src={satelliteTileUrl(focus.lat, focus.lon, focus.zoom)}
          alt=""
          loading="lazy"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <span className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent" />
        <span className="relative flex h-full min-h-[112px] flex-col justify-end p-3.5 text-white">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.08em]">
            <DaletIcon name="map" size={14} /> Atlas
          </span>
          <span className="mt-1 font-dalet-display text-lg leading-snug">
            {focus.label}
          </span>
          <span className="text-xs text-white/85">
            Satélite Sentinel-2 · EOX (CC BY 4.0)
          </span>
        </span>
      </button>

      {/* Resumo do livro */}
      <button
        type="button"
        onClick={() => onOpenTool({ id: 'resumo-livro', scope: 'chapter' })}
        className={`${cardClass} col-span-2 lg:col-span-4`}
      >
        <span className={eyebrowClass}>Resumo do livro</span>
        <span className={`${titleClass} block`}>
          {currentBook.name} · {currentBook.chapters} capítulos
        </span>
        <span className={`${bodyClass} block`}>
          {intro
            ? intro.theme
            : 'A ficha introdutória deste livro ainda está em preparação.'}
        </span>
        <span className="mt-2 block text-xs font-semibold text-[var(--dalet-gold-700)]">
          Essencial · Aprofundado · Estudo
        </span>
      </button>

      {/* Chave Exegética do capítulo */}
      <button
        type="button"
        onClick={() =>
          onOpenTool({ id: 'chave-exegetica', scope: 'chapter' })
        }
        className={`${cardClass} lg:col-span-2`}
      >
        <span className={eyebrowClass}>Chave exegética</span>
        <span className={`${titleClass} block`}>
          {currentBook.name} {currentChapter} no original
        </span>
        <span className={`${bodyClass} block`}>
          Léxico, hermenêutica, exegese e glossário com as bases reais do
          Dalet.
        </span>
      </button>

      {/* Comentários do capítulo */}
      <button
        type="button"
        onClick={() => onOpenTool({ id: 'comentarios', scope: 'chapter' })}
        className={`${cardClass} lg:col-span-2`}
      >
        <span className={eyebrowClass}>Comentários</span>
        <span className={`${titleClass} block`}>
          {commentaryAuthors > 0
            ? `${commentaryAuthors} comentarista${commentaryAuthors > 1 ? 's' : ''} clássico${commentaryAuthors > 1 ? 's' : ''} neste capítulo`
            : 'Comentário clássico em preparação'}
        </span>
        <span className={`${bodyClass} block`}>
          {commentaryAuthors > 0
            ? chapterCommentaries.map((c) => c.author.name).join(' · ')
            : 'Ainda não há seção traduzida para este capítulo — sem inventar texto.'}
        </span>
      </button>
    </section>
  );
}
