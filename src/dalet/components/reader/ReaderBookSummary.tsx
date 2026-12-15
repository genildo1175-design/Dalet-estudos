/**
 * Resumo do livro em três módulos — Essencial, Aprofundado e Estudo —
 * no arranjo dos prints de Genildo, com conteúdo nosso gerado por IA
 * em lotes por livro (bookSummaryService), selo honesto e referências
 * clicáveis que abrem o Leitor. Livro ainda sem lote: Essencial mostra
 * os subtítulos reais do livro e os demais módulos, estado honesto.
 */
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { BiblicalBook, ReaderVerse } from '../../data/biblicalBooks';
import { BOOK_INTRODUCTIONS } from '../../data/bookIntroductions';
import {
  BOOK_SUMMARY_SEAL,
  loadBookSummary,
  readingMinutes,
  summaryModuleTexts,
  type BookSummary,
  type BookSummaryBlock,
} from '../../services/bookSummaryService';
import {
  loadSectionHeadings,
  type SectionHeading,
} from '../../services/sectionHeadingsService';
import { READER_ATLAS_FOCUS_KEY } from './readerShared';
import { wikimediaSrcSet, wikimediaThumb } from '../../data/wikimediaThumb';

type ModuleId = 'essencial' | 'aprofundado' | 'estudo';

const MODULES: { id: ModuleId; label: string }[] = [
  { id: 'essencial', label: 'Essencial' },
  { id: 'aprofundado', label: 'Aprofundado' },
  { id: 'estudo', label: 'Estudo' },
];

export interface ReaderBookSummaryProps {
  currentBook: BiblicalBook;
  currentChapter: number;
  contextVerse: ReaderVerse | null;
  onSelectChapter: (chapter: number) => void;
  onOpenWord: (code: string, verse: ReaderVerse) => void;
  onJumpToReference: (bookId: string, chapter: number, verse: number) => void;
  onOpenAtlas?: () => void;
}

function satelliteTileUrl(lat: number, lon: number, zoom: number): string {
  const scale = 2 ** zoom;
  const x = Math.floor(((lon + 180) / 360) * scale);
  const sin = Math.sin((lat * Math.PI) / 180);
  const y = Math.floor(
    (0.5 - Math.log((1 + sin) / (1 - sin)) / (4 * Math.PI)) * scale,
  );
  return `https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless_3857/default/g/${zoom}/${y}/${x}.jpg`;
}

/** Texto com referências [[cap:vers]] / [[bookId cap:vers|Rótulo]] clicáveis. */
function RichText({
  text,
  bookId,
  onJumpToReference,
}: {
  text: string;
  bookId: string;
  onJumpToReference: ReaderBookSummaryProps['onJumpToReference'];
}) {
  const parts = text.split(/(\[\[[^\]]+\]\])/g);
  return (
    <>
      {parts.map((part, index) => {
        const match = part.match(/^\[\[(.+)\]\]$/);
        if (!match) return <span key={index}>{part}</span>;
        const [target, label] = match[1].split('|').map((s) => s.trim());
        const sameBook = target.match(/^(\d+):(\d+)$/);
        const otherBook = target.match(/^([a-z0-9]+)\s+(\d+):(\d+)$/);
        const ref = sameBook
          ? { book: bookId, chapter: +sameBook[1], verse: +sameBook[2] }
          : otherBook
            ? { book: otherBook[1], chapter: +otherBook[2], verse: +otherBook[3] }
            : null;
        if (!ref) return <span key={index}>{label ?? target}</span>;
        return (
          <button
            key={index}
            type="button"
            onClick={() =>
              onJumpToReference(ref.book, ref.chapter, ref.verse)
            }
            className="mx-0.5 inline-flex min-h-[24px] items-center rounded-md bg-[var(--dalet-gold-100)] px-1.5 align-baseline text-[13px] font-bold text-[var(--dalet-wine)] cursor-pointer hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
          >
            {label ?? target}
          </button>
        );
      })}
    </>
  );
}

function SectionTitle({ children }: { children: ReactNode }) {
  return (
    <h3 className="text-xs font-semibold uppercase tracking-[0.08em] text-[var(--dalet-gold-700)]">
      {children}
    </h3>
  );
}

function HonestEmpty({ children }: { children: ReactNode }) {
  return (
    <div className="rounded-xl border border-dashed border-[var(--dalet-border-strong)] bg-[var(--dalet-surface-subtle)] p-4 text-[15px] leading-relaxed text-[var(--dalet-ink-muted)]">
      {children}
    </div>
  );
}

function StructureBar({
  summary,
  currentChapter,
  onSelectChapter,
}: {
  summary: BookSummary;
  currentChapter: number;
  onSelectChapter: (chapter: number) => void;
}) {
  const total = Math.max(...summary.structure.map((block) => block.to));
  return (
    <div>
      <div className="flex h-4 w-full overflow-hidden rounded-md" role="img" aria-label="Estrutura do livro por partes">
        {summary.structure.map((block) => (
          <button
            key={block.label}
            type="button"
            title={`${block.label} · caps. ${block.from}–${block.to}`}
            aria-label={`${block.label}, capítulos ${block.from} a ${block.to}`}
            onClick={() => onSelectChapter(block.from)}
            className="h-full min-w-[10px] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
            style={{
              backgroundColor: block.color,
              width: `${((block.to - block.from + 1) / total) * 100}%`,
              opacity:
                currentChapter >= block.from && currentChapter <= block.to
                  ? 1
                  : 0.55,
            }}
          />
        ))}
      </div>
      <ul className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-xs text-[var(--dalet-ink-muted)]">
        {summary.structure.map((block) => (
          <li key={block.label} className="flex items-center gap-1.5">
            <span
              className="inline-block h-2.5 w-2.5 rounded-sm"
              style={{ backgroundColor: block.color }}
            />
            {block.label} · {block.from}–{block.to}
          </li>
        ))}
      </ul>
    </div>
  );
}

function BlockView({
  block,
  props,
}: {
  block: BookSummaryBlock;
  props: ReaderBookSummaryProps;
}) {
  const { currentBook, contextVerse, onJumpToReference, onOpenWord, onOpenAtlas } =
    props;
  const rich = (text: string) => (
    <RichText text={text} bookId={currentBook.id} onJumpToReference={onJumpToReference} />
  );

  switch (block.type) {
    case 'heading':
      return (
        <div id={block.id ? `resumo-${block.id}` : undefined} className="scroll-mt-4 pt-2">
          {block.kicker && <SectionTitle>{block.kicker}</SectionTitle>}
          <h4 className="font-dalet-display text-[26px] leading-tight text-[var(--dalet-olive-950)]">
            {block.title}
          </h4>
        </div>
      );
    case 'paragraph':
      return <p className="text-[var(--dalet-ink)]">{rich(block.text)}</p>;
    case 'list':
      return (
        <ul className="space-y-2.5">
          {block.items.map((item, index) => (
            <li key={index} className="flex gap-2.5">
              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--dalet-wine)]" />
              <span className="text-[var(--dalet-ink)]">
                {item.title && <strong>{item.title} </strong>}
                {rich(item.text)}
              </span>
            </li>
          ))}
        </ul>
      );
    case 'map':
      return (
        <figure className="overflow-hidden rounded-xl border border-[var(--dalet-border)]">
          <button
            type="button"
            disabled={!onOpenAtlas}
            onClick={() => {
              try {
                window.localStorage.setItem(
                  READER_ATLAS_FOCUS_KEY,
                  JSON.stringify({
                    mapId: block.mapId,
                    lat: block.lat,
                    lon: block.lon,
                    zoom: block.zoom,
                    label: block.label,
                  }),
                );
              } catch {
                // Sem armazenamento, o Atlas abre no padrão.
              }
              onOpenAtlas?.();
            }}
            className="block w-full cursor-pointer disabled:cursor-default focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
            aria-label={`Abrir no Atlas: ${block.label}`}
          >
            <img
              src={satelliteTileUrl(block.lat, block.lon, block.zoom)}
              alt={`Imagem de satélite — ${block.label}`}
              loading="lazy"
              className="h-44 w-full object-cover"
            />
          </button>
          <figcaption className="space-y-1 bg-[var(--dalet-surface)] px-3.5 py-2.5 text-sm text-[var(--dalet-ink-muted)]">
            <span className="block">{rich(block.caption)}</span>
            <span className="block text-xs text-[var(--dalet-ink-subtle)]">
              Satélite Sentinel-2 (EOX, CC BY 4.0) · toque para abrir no Atlas
            </span>
          </figcaption>
        </figure>
      );
    case 'image':
      return (
        <figure className="overflow-hidden rounded-xl border border-[var(--dalet-border)]">
          <img
            src={wikimediaThumb(block.file, 960)}
            srcSet={wikimediaSrcSet(block.file, [500, 960])}
            sizes="(max-width: 800px) 100vw, 800px"
            alt={block.alt}
            loading="lazy"
            decoding="async"
            width={960}
            height={540}
            className="max-h-64 w-full object-cover"
          />
          <figcaption className="space-y-1 bg-[var(--dalet-surface)] px-3.5 py-2.5 text-sm text-[var(--dalet-ink-muted)]">
            <span className="block">{rich(block.caption)}</span>
            <span className="block text-xs text-[var(--dalet-ink-subtle)]">
              {block.credit}
            </span>
          </figcaption>
        </figure>
      );
    case 'keywords':
      return (
        <ul className="space-y-2">
          {block.items.map((item) => (
            <li key={item.code}>
              <button
                type="button"
                disabled={!contextVerse}
                onClick={() => contextVerse && onOpenWord(item.code, contextVerse)}
                className="w-full rounded-lg border border-[var(--dalet-border)] bg-[var(--dalet-surface)] px-3.5 py-2.5 text-left cursor-pointer hover:border-[var(--dalet-gold-500)] disabled:cursor-default focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
              >
                <span className="font-serif text-xl text-[var(--dalet-olive-950)]">
                  {item.original}
                </span>{' '}
                <span className="text-sm italic text-[var(--dalet-ink-muted)]">
                  {item.transliteration}
                </span>{' '}
                <span className="text-xs font-semibold text-[var(--dalet-gold-700)]">
                  {item.code}
                </span>
                <span className="block text-[15px] text-[var(--dalet-ink)]">
                  {item.meaning}
                </span>
                <span className="block text-sm text-[var(--dalet-ink-muted)]">
                  {rich(item.note)}
                </span>
              </button>
            </li>
          ))}
        </ul>
      );
    case 'questions':
      return (
        <ol className="list-decimal space-y-2 pl-5 text-[var(--dalet-ink)]">
          {block.items.map((question, index) => (
            <li key={index}>{rich(question)}</li>
          ))}
        </ol>
      );
    default:
      return null;
  }
}

export function ReaderBookSummary(props: ReaderBookSummaryProps) {
  const { currentBook, currentChapter, onJumpToReference, onSelectChapter } =
    props;
  const [module, setModule] = useState<ModuleId>('essencial');
  const [summary, setSummary] = useState<BookSummary | null | undefined>(
    undefined,
  );
  const [headings, setHeadings] = useState<SectionHeading[]>([]);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let alive = true;
    setSummary(undefined);
    loadBookSummary(currentBook.id).then((data) => {
      if (alive) setSummary(data);
    });
    loadSectionHeadings(currentBook.id).then((data) => {
      if (alive) setHeadings(data);
    });
    return () => {
      alive = false;
    };
  }, [currentBook.id]);

  const headingTitle = useMemo(() => {
    const map = new Map<string, string>();
    for (const heading of headings) {
      map.set(`${heading.chapter}:${heading.verse}`, heading.title);
    }
    return map;
  }, [headings]);

  const intro = BOOK_INTRODUCTIONS[currentBook.id];
  const minutes = useMemo(() => {
    if (!summary) return null;
    return {
      essencial: readingMinutes(summaryModuleTexts(summary, 'essencial')),
      aprofundado: readingMinutes(summaryModuleTexts(summary, 'aprofundado')),
      estudo: readingMinutes(summaryModuleTexts(summary, 'estudo')),
    };
  }, [summary]);

  const toc = useMemo(() => {
    if (!summary || module === 'essencial') return [];
    return summary[module].blocks.filter(
      (block): block is Extract<BookSummaryBlock, { type: 'heading' }> =>
        block.type === 'heading' && Boolean(block.id),
    );
  }, [summary, module]);

  const scrollToBlock = (id: string) => {
    rootRef.current
      ?.querySelector(`#resumo-${CSS.escape(id)}`)
      ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div ref={rootRef} className="space-y-5 text-[15px] leading-relaxed">
      <div className="grid grid-cols-3 gap-2" role="tablist" aria-label="Módulo do resumo">
        {MODULES.map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={module === item.id}
            onClick={() => setModule(item.id)}
            className={`min-h-[56px] rounded-xl px-2 py-2 text-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)] ${
              module === item.id
                ? 'bg-[var(--dalet-olive-900)] text-[var(--dalet-ivory)]'
                : 'border border-[var(--dalet-border)] bg-[var(--dalet-surface)] text-[var(--dalet-ink)] hover:border-[var(--dalet-gold-500)]'
            }`}
          >
            <span className="block text-[15px] font-bold leading-tight">
              {item.label}
            </span>
            <span
              className={`block text-xs ${
                module === item.id
                  ? 'text-[var(--dalet-ivory)] opacity-80'
                  : 'text-[var(--dalet-ink-subtle)]'
              }`}
            >
              {summary === undefined
                ? '…'
                : summary && minutes
                  ? `${minutes[item.id]} min`
                  : 'em preparação'}
            </span>
          </button>
        ))}
      </div>

      {summary === undefined ? (
        <p className="text-[var(--dalet-ink-muted)]">Carregando o resumo…</p>
      ) : summary ? (
        <>
          <p className="text-sm text-[var(--dalet-ink-muted)]">
            {module === 'essencial'
              ? summary.essencial.intro
              : summary[module].intro}
          </p>

          {module === 'essencial' && (
            <div className="space-y-6">
              <section className="space-y-3 rounded-xl border border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-4">
                <SectionTitle>{currentBook.name} em uma frase</SectionTitle>
                <p className="font-dalet-display text-[22px] leading-snug text-[var(--dalet-olive-950)]">
                  <RichText
                    text={summary.oneLine}
                    bookId={currentBook.id}
                    onJumpToReference={onJumpToReference}
                  />
                </p>
                <StructureBar
                  summary={summary}
                  currentChapter={currentChapter}
                  onSelectChapter={onSelectChapter}
                />
              </section>

              {summary.essencial.parts.map((part) => (
                <section key={part.title} className="space-y-3">
                  <div className="flex items-baseline gap-2 border-l-4 border-[var(--dalet-wine)] pl-3">
                    <h4 className="font-dalet-display text-[24px] leading-tight text-[var(--dalet-olive-950)]">
                      {part.title}
                    </h4>
                    <span className="text-sm text-[var(--dalet-ink-subtle)]">
                      {part.range}
                    </span>
                  </div>
                  <div className="space-y-2.5">
                    {part.sections.map((section) => (
                      <article
                        key={`${section.chapter}:${section.verse}`}
                        className={`rounded-xl border bg-[var(--dalet-surface)] p-3.5 ${
                          section.chapter === currentChapter
                            ? 'border-[var(--dalet-gold-500)]'
                            : 'border-[var(--dalet-border)]'
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          <button
                            type="button"
                            onClick={() =>
                              onJumpToReference(
                                currentBook.id,
                                section.chapter,
                                section.verse,
                              )
                            }
                            aria-label={`Abrir ${currentBook.name} ${section.chapter}:${section.verse} no Leitor`}
                            className="flex h-9 min-w-9 shrink-0 items-center justify-center rounded-full bg-[var(--dalet-wine)] px-1.5 text-sm font-bold text-[var(--dalet-ivory)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
                          >
                            {section.chapter}
                          </button>
                          <div className="min-w-0">
                            <h5 className="font-semibold leading-snug text-[var(--dalet-ink)]">
                              {headingTitle.get(
                                `${section.chapter}:${section.verse}`,
                              ) ?? `${currentBook.name} ${section.chapter}:${section.verse}`}{' '}
                              <span className="whitespace-nowrap text-[13px] font-bold text-[var(--dalet-wine)]">
                                {section.chapter}:{section.verse}
                              </span>
                            </h5>
                            <p className="mt-1 text-[var(--dalet-ink-muted)]">
                              <RichText
                                text={section.summary}
                                bookId={currentBook.id}
                                onJumpToReference={onJumpToReference}
                              />
                            </p>
                          </div>
                        </div>
                      </article>
                    ))}
                  </div>
                </section>
              ))}
            </div>
          )}

          {module !== 'essencial' && (
            <div className="space-y-4">
              {toc.length > 1 && (
                <section className="space-y-2">
                  <SectionTitle>Sumário</SectionTitle>
                  <div className="flex flex-wrap gap-1.5">
                    {toc.map((block) => (
                      <button
                        key={block.id}
                        type="button"
                        onClick={() => block.id && scrollToBlock(block.id)}
                        className="min-h-[36px] rounded-full border border-[var(--dalet-border)] bg-[var(--dalet-surface)] px-3 text-sm font-semibold text-[var(--dalet-ink)] cursor-pointer hover:border-[var(--dalet-gold-500)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
                      >
                        {block.title}
                      </button>
                    ))}
                  </div>
                </section>
              )}
              {summary[module].blocks.map((block, index) => (
                <BlockView key={index} block={block} props={props} />
              ))}
            </div>
          )}

          <p className="border-t border-[var(--dalet-border)] pt-3 text-xs leading-relaxed text-[var(--dalet-ink-subtle)]">
            {BOOK_SUMMARY_SEAL}. Subtítulos da Almeida de 1911 (domínio
            público), ortografia atualizada.
          </p>
        </>
      ) : (
        <div className="space-y-5">
          {intro && (
            <section className="space-y-3">
              <p className="font-dalet-display text-xl leading-snug text-[var(--dalet-olive-950)]">
                {intro.theme}
              </p>
              <dl className="space-y-2">
                <div>
                  <dt className="font-semibold">Quem escreveu</dt>
                  <dd className="text-[var(--dalet-ink-muted)]">{intro.author}</dd>
                </div>
                <div>
                  <dt className="font-semibold">Em que época</dt>
                  <dd className="text-[var(--dalet-ink-muted)]">{intro.era}</dd>
                </div>
                <div>
                  <dt className="font-semibold">Contexto</dt>
                  <dd className="text-[var(--dalet-ink-muted)]">{intro.context}</dd>
                </div>
              </dl>
              <p className="text-xs text-[var(--dalet-ink-subtle)]">
                Autoria e datas são as tradicionalmente atribuídas, com
                aproximações onde a pesquisa não tem certeza.
              </p>
            </section>
          )}

          {module === 'essencial' ? (
            <section className="space-y-3">
              <HonestEmpty>
                O resumo Essencial de {currentBook.name}, seção a seção, ainda
                está em preparação — os livros são escritos em lotes. Por
                enquanto, aqui estão todos os subtítulos reais do livro
                (Almeida de 1911, domínio público); toque para abrir no
                Leitor.
              </HonestEmpty>
              {headings.length === 0 ? (
                <p className="text-[var(--dalet-ink-muted)]">
                  Carregando os subtítulos…
                </p>
              ) : (
                <ul className="space-y-1.5">
                  {headings.map((heading) => (
                    <li key={`${heading.chapter}:${heading.verse}`}>
                      <button
                        type="button"
                        onClick={() =>
                          onJumpToReference(
                            currentBook.id,
                            heading.chapter,
                            heading.verse,
                          )
                        }
                        className={`flex w-full items-baseline gap-2.5 rounded-lg border px-3 py-2 text-left cursor-pointer hover:border-[var(--dalet-gold-500)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)] ${
                          heading.chapter === currentChapter
                            ? 'border-[var(--dalet-gold-500)] bg-[var(--dalet-surface)]'
                            : 'border-[var(--dalet-border)] bg-[var(--dalet-surface)]'
                        }`}
                      >
                        <span className="shrink-0 text-[13px] font-bold text-[var(--dalet-wine)]">
                          {heading.chapter}:{heading.verse}
                        </span>
                        <span className="text-[var(--dalet-ink)]">
                          {heading.title}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          ) : (
            <HonestEmpty>
              O módulo {module === 'aprofundado' ? 'Aprofundado' : 'Estudo'} de{' '}
              {currentBook.name} ainda está em preparação. Os livros são
              escritos em lotes, com mapas, contexto e palavras no original —
              sem inventar conteúdo. João, Gênesis e Romanos já estão
              completos nos três módulos.
            </HonestEmpty>
          )}
        </div>
      )}
    </div>
  );
}
