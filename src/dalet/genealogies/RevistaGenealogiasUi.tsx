import type { GenealogyHostBridge } from './contracts';

/**
 * DALET | GENEALOGIAS — peças editoriais partilhadas pelas
 * publicações: referência clicável na janela flutuante já
 * existente, selo curto de fonte e figura com legenda honesta.
 * Uma vez só, sem duplicar em cada publicação.
 */

export interface Referencia {
  bookId: string;
  bookName: string;
  chapter: number;
  verse: number;
  rotulo: string;
}

export const r = (
  bookId: string,
  bookName: string,
  chapter: number,
  verse: number,
  rotulo: string,
): Referencia => ({ bookId, bookName, chapter, verse, rotulo });

export function Ref({
  hostBridge,
  referencia,
  contexto,
}: {
  hostBridge: GenealogyHostBridge;
  referencia: Referencia;
  contexto: string;
}) {
  return (
    <button
      type="button"
      onClick={() =>
        hostBridge.openVerseInReader({
          bookId: referencia.bookId,
          bookName: referencia.bookName,
          chapter: referencia.chapter,
          verse: referencia.verse,
          personName: contexto,
        })
      }
      className="cursor-pointer rounded-full border border-[#A6843E]/70 px-3.5 py-1.5 text-xs font-bold text-[#8A6D2F] transition-colors hover:bg-[#A6843E]/10 dark:text-[#DFB85C]"
    >
      {referencia.rotulo}
    </button>
  );
}

export function Selo({ children }: { children: string }) {
  return (
    <span className="rounded-full bg-[#FFF3D6] px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.1em] text-[#8A6D2F] dark:bg-[#2A2110] dark:text-[#DFB85C]">
      {children}
    </span>
  );
}

export function Figura({
  src,
  alt,
  legenda,
}: {
  src: string;
  alt: string;
  legenda: string;
}) {
  return (
    <figure className="min-w-0">
      <img
        src={src}
        alt={alt}
        width={960}
        height={540}
        loading="lazy"
        decoding="async"
        className="aspect-video w-full rounded-2xl object-cover"
      />
      <figcaption className="mt-2 text-xs leading-relaxed text-[#6B6F66] dark:text-[#9AA39C]">
        {legenda}
      </figcaption>
    </figure>
  );
}

export interface SecaoArtigo {
  titulo: string;
  selo: string;
  paragrafos: string[];
  referencias: Referencia[];
}

