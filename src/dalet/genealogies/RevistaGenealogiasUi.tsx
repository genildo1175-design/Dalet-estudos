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

export function BlocoArtigo({
  secoes,
  hostBridge,
}: {
  secoes: SecaoArtigo[];
  hostBridge: GenealogyHostBridge;
}) {
  return (
    <div className="space-y-6">
      {secoes.map((secao) => (
        <article key={secao.titulo} className="space-y-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <h4 className="font-serif text-[21px] font-semibold leading-snug text-[#1D2618] dark:text-[#F0EDE4]">
              {secao.titulo}
            </h4>
            <Selo>{secao.selo}</Selo>
          </div>
          {secao.paragrafos.map((paragrafo) => (
            <p
              key={paragrafo.slice(0, 40)}
              className="max-w-3xl text-[15px] leading-relaxed text-[#3E463B] dark:text-[#D5DAD2]"
            >
              {paragrafo}
            </p>
          ))}
          <div className="flex flex-wrap gap-1.5 pt-0.5">
            {secao.referencias.map((referencia) => (
              <Ref
                key={referencia.rotulo}
                hostBridge={hostBridge}
                referencia={referencia}
                contexto={secao.titulo}
              />
            ))}
          </div>
        </article>
      ))}
    </div>
  );
}

