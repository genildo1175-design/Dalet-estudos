import { useEffect, useMemo, useState } from 'react';
import {
  BIBLICAL_BOOKS,
  type BiblicalBook,
  type BiblicalTestament,
} from '../data/biblicalBooks';
import {
  getBiblicalTextService,
  type BibleTranslationId,
} from '../services/biblicalTextService';
import { DaletBottomSheet } from '../ui/DaletBottomSheet';
import { DaletIcon } from '../ui/DaletIcons';
import { DaletSearchInput } from '../ui/DaletSearchInput';
import { EmptyState } from '../ui/EmptyState';

interface ReaderBookSelectorProps {
  isOpen: boolean;
  onClose: () => void;
  selectedBook: BiblicalBook;
  selectedChapter: number;
  translationId?: BibleTranslationId;
  onSelectLocation: (book: BiblicalBook, chapter: number, verse?: number) => void;
  demoVerseCount?: number;
  verseCount?: number;
}

type TestamentFilter = 'ALL' | BiblicalTestament;

/**
 * Etapa do seletor no celular: uma coisa por vez, tela firme.
 * No desktop as colunas ficam lado a lado e a etapa é ignorada.
 */
type SelectorStep = 'books' | 'chapters' | 'verses';

/**
 * Seletor completo dos 66 livros bíblicos, capítulos e salto rápido de versículo.
 * Calcula dinamicamente a quantidade real de versículos do livro e capítulo em foco.
 */
export function ReaderBookSelector({
  isOpen,
  onClose,
  selectedBook,
  selectedChapter,
  translationId = 'ARC',
  onSelectLocation,
  verseCount,
}: ReaderBookSelectorProps) {
  const bibleService = useMemo(() => getBiblicalTextService(), []);
  const [query, setQuery] = useState('');
  const [testamentFilter, setTestamentFilter] = useState<TestamentFilter>('ALL');
  const [draftBook, setDraftBook] = useState<BiblicalBook>(selectedBook);
  const [draftChapter, setDraftChapter] = useState<number>(selectedChapter);
  const [resolvedVerseCount, setResolvedVerseCount] = useState<number | null>(
    null,
  );
  const [loadingVerseCount, setLoadingVerseCount] = useState<boolean>(false);
  const [verseCountError, setVerseCountError] = useState<string | null>(null);
  const [reloadNonce, setReloadNonce] = useState<number>(0);
  const [step, setStep] = useState<SelectorStep>('books');

  useEffect(() => {
    if (isOpen) {
      setDraftBook(selectedBook);
      setDraftChapter(selectedChapter);
      // Abre sempre mostrando os 66 livros: sem isto, uma busca ou um
      // filtro de testamento de uma abertura anterior ficava guardado
      // e o seletor reabria "sem os livros".
      setQuery('');
      setTestamentFilter('ALL');
      // No celular abre sempre na etapa dos LIVROS: é a lista dos 66
      // que Genildo quer ver primeiro para escolher para onde ir.
      setStep('books');
    }
  }, [isOpen, selectedBook, selectedChapter]);

  useEffect(() => {
    if (!isOpen) return;

    if (
      draftBook.id === selectedBook.id &&
      draftChapter === selectedChapter &&
      verseCount &&
      verseCount > 0
    ) {
      setResolvedVerseCount(verseCount);
      setLoadingVerseCount(false);
      setVerseCountError(null);
      return;
    }

    let active = true;
    setLoadingVerseCount(true);
    setVerseCountError(null);
    setResolvedVerseCount(null);

    bibleService
      .getChapterVerses(draftBook.id, draftChapter, translationId)
      .then((result) => {
        if (!active) return;
        const count = result.verseCount > 0 ? result.verseCount : result.verses.length;
        setResolvedVerseCount(count);
      })
      .catch((err) => {
        if (!active) return;
        setResolvedVerseCount(null);
        setVerseCountError(
          err instanceof Error
            ? err.message
            : 'Não foi possível obter os versículos deste capítulo.',
        );
      })
      .finally(() => {
        if (active) setLoadingVerseCount(false);
      });

    return () => {
      active = false;
    };
  }, [
    isOpen,
    bibleService,
    draftBook.id,
    draftChapter,
    translationId,
    selectedBook.id,
    selectedChapter,
    verseCount,
    reloadNonce,
  ]);

  const filteredBooks = useMemo(() => {
    const q = query.trim().toLowerCase();
    return BIBLICAL_BOOKS.filter((book) => {
      const matchesTestament =
        testamentFilter === 'ALL' || book.testament === testamentFilter;
      const matchesQuery =
        q.length === 0 ||
        book.name.toLowerCase().includes(q) ||
        book.abbr.toLowerCase().includes(q) ||
        book.category.toLowerCase().includes(q);
      return matchesTestament && matchesQuery;
    });
  }, [query, testamentFilter]);

  const totalVerses = resolvedVerseCount ?? 0;
  const chaptersArray = Array.from({ length: draftBook.chapters }, (_, i) => i + 1);
  const versesArray = Array.from({ length: totalVerses }, (_, i) => i + 1);

  return (
    <DaletBottomSheet
      isOpen={isOpen}
      onClose={onClose}
      size="xl"
      // Camada máxima (z-100): o seletor tem que ficar POR CIMA de
      // qualquer outro painel aberto — inclusive do estudo da palavra,
      // que também é 'top' (z-80) e disputava a mesma camada com ele.
      layer="max"
      subtitle={`Cânon bíblico · 66 livros (${translationId})`}
      title="Selecionar livro e capítulo"
      ariaLabel="Selecionar livro, capítulo e versículo"
      contentClassName="p-0 flex flex-col"
      // Na web a rolagem é das colunas/etapas e isto dá altura
      // definida ao popup (~90dvh; gaveta e tela cheia já são a
      // altura inteira). No celular o corpo continua como hoje.
      webBodyScroll={false}
    >
      {({ mode }) => (
      <>
      {/* Search + Testament filter */}
      <div
        className={`shrink-0 border-b border-[var(--dalet-border)] bg-[var(--dalet-ivory)]/60 px-4 py-3 sm:px-5 flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between ${
          step === 'books' ? 'flex' : 'hidden md:flex'
        }`}
      >
          <DaletSearchInput
            value={query}
            onChange={setQuery}
            placeholder="Buscar livro (ex.: Gênesis, Salmos, Romanos)..."
            containerClassName="sm:max-w-xs"
          />

          <div
            role="group"
            aria-label="Filtrar por testamento"
            className="inline-flex items-center gap-1 rounded-md bg-[var(--dalet-surface)] border border-[var(--dalet-border)] p-1 shrink-0"
          >
            {[
              { id: 'ALL' as const, label: 'Todos (66)' },
              { id: 'AT' as const, label: 'Antigo (39)' },
              { id: 'NT' as const, label: 'Novo (27)' },
            ].map((tab) => {
              const active = testamentFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setTestamentFilter(tab.id)}
                  aria-pressed={active}
                  className={`min-h-[44px] px-2.5 sm:px-3 py-2 rounded text-sm font-medium whitespace-nowrap transition-colors cursor-pointer touch-manipulation ${
                    active
                      ? 'bg-[var(--dalet-olive-900)] text-[var(--dalet-ivory)]'
                      : 'text-[var(--dalet-ink-muted)] hover:text-[var(--dalet-ink)]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/*
          Corpo do seletor.
          Celular: ETAPAS, uma coisa por vez (livros → capítulos →
          versículos), cada etapa em largura total com rolagem vertical
          própria. Antes era uma grade de uma coluna com a lista de
          livros (max-h + rolagem) em cima do painel de capítulos (sem
          rolagem no celular): o painel de capítulos, com conteúdo
          enorme, espremia a lista de livros até virar uma faixa escura
          de poucos pixels — os livros "não apareciam" e só sobrava a
          grade de capítulos de Gênesis.
          Desktop (md+): duas colunas lado a lado, como já funcionava.
          Na web, a linha minmax(0,1fr) prende as colunas à altura
          da janela para cada uma rolar sozinha.
        */}
        <div className={`flex-1 min-h-0 flex flex-col md:grid md:grid-cols-[1.1fr_1fr] ${mode === 'sheet' ? '' : 'md:grid-rows-[minmax(0,1fr)]'} md:divide-x divide-[var(--dalet-border)] overflow-hidden`}>
          {/* Books column / etapa LIVROS */}
          <div
            className={`flex-1 min-h-0 overflow-y-auto overscroll-contain p-4 space-y-2 ${
              step === 'books' ? '' : 'hidden md:block'
            }`}
          >
            {filteredBooks.length > 0 ? (
              /*
                Livros em GRADE de cartões, no mesmo estilo da grade de
                capítulos/versículos (pedido de Genildo: não um abaixo
                do outro). Celular: 2 colunas — "1 Tessalonicenses" e
                "Deuteronômio" cabem inteiros, quebrando em duas linhas
                se precisar, sem corte. Desktop: 2 colunas, 3 em telas
                largas, onde a coluna de livros tem espaço. Gaveta da
                web: volta a 2 — o `lg:` olha a janela do navegador
                (≥1024px), não os 720px da gaveta, e 3 cartões na
                coluna de livros dela ficariam apertados.
              */
              <div
                className={`grid grid-cols-2 gap-2 ${
                  mode === 'drawer' ? '' : 'lg:grid-cols-3'
                }`}
              >
                {filteredBooks.map((book) => {
                  const isActive = draftBook.id === book.id;
                  return (
                    <button
                      key={book.id}
                      type="button"
                      onClick={() => {
                        setDraftBook(book);
                        setDraftChapter(
                          book.id === selectedBook.id ? selectedChapter : 1,
                        );
                        // No celular, tocar no livro avança para a etapa
                        // de capítulos daquele livro.
                        if (window.innerWidth < 768) {
                          setStep('chapters');
                        }
                      }}
                      aria-pressed={isActive}
                      className={`w-full min-h-[68px] flex flex-col items-center justify-center gap-0.5 rounded-md border px-2 py-2.5 text-center transition-colors cursor-pointer touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)] ${
                        isActive
                          ? 'bg-[var(--dalet-olive-900)] text-[var(--dalet-ivory)] border-[var(--dalet-olive-900)] font-medium'
                          : 'bg-[var(--dalet-surface)] text-[var(--dalet-ink)] border-[var(--dalet-border)] hover:border-[var(--dalet-olive-700)]'
                      }`}
                    >
                      <span className="text-[16px] leading-snug break-words">
                        {book.name}
                      </span>
                      <span
                        className={`font-dalet-mono text-[11px] ${
                          isActive ? 'text-[var(--dalet-gold-300)]' : 'text-[var(--dalet-ink-subtle)]'
                        }`}
                      >
                        {book.chapters} cap.
                      </span>
                    </button>
                  );
                })}
              </div>
            ) : (
              <EmptyState
                title="Livro não encontrado"
                description="Verifique a grafia ou limpe o campo de busca para listar os 66 livros."
                actionLabel="Limpar busca"
                onAction={() => {
                  setQuery('');
                  setTestamentFilter('ALL');
                }}
              />
            )}
          </div>

          {/* Chapters & verses column / etapas CAPÍTULOS e VERSÍCULOS */}
          <div
            id="dalet-book-selector-chapters"
            className={`flex-1 min-h-0 overflow-y-auto overscroll-contain p-5 space-y-6 bg-[var(--dalet-surface-subtle)] ${
              step === 'books' ? 'hidden md:block' : ''
            }`}
          >
            {/* Voltar (só celular): capítulos → livros; versículos → capítulos */}
            <button
              type="button"
              onClick={() =>
                setStep(step === 'verses' ? 'chapters' : 'books')
              }
              className="md:hidden min-h-[48px] inline-flex items-center gap-1.5 rounded-md border border-[var(--dalet-border)] bg-[var(--dalet-surface)] px-4 py-2.5 text-base font-medium text-[var(--dalet-ink)] touch-manipulation cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
            >
              <DaletIcon name="chevron-left" size={16} />
              <span>{step === 'verses' ? 'Capítulos' : 'Livros'}</span>
            </button>

            <div
              className={`space-y-2 ${step === 'verses' ? 'hidden md:block' : ''}`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h4 className="font-dalet-display text-xl font-semibold text-[var(--dalet-olive-950)]">
                    {draftBook.name} {draftChapter}
                  </h4>
                  <span className="text-xs text-[var(--dalet-ink-subtle)]">
                    {draftBook.testament === 'AT' ? 'Antigo Testamento' : 'Novo Testamento'} · {draftBook.category}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    onSelectLocation(draftBook, draftChapter);
                    onClose();
                  }}
                  className="min-h-[48px] inline-flex items-center gap-1.5 rounded-md bg-[var(--dalet-olive-900)] px-4 py-2.5 text-sm font-semibold touch-manipulation text-[var(--dalet-ivory)] hover:bg-[var(--dalet-olive-800)] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
                >
                  <span>Abrir {draftBook.abbr} {draftChapter}</span>
                  <DaletIcon name="arrow-right" size={14} />
                </button>
              </div>

              <p className="text-base font-medium text-[var(--dalet-ink-muted)]">
                <span className="md:hidden">
                  Toque no capítulo (1–{draftBook.chapters}) para escolher o versículo
                </span>
                <span className="hidden md:inline">
                  Selecione o capítulo (1–{draftBook.chapters}) — clique para ver os versículos ou duas vezes para abrir
                </span>
              </p>

              <div className="grid grid-cols-5 sm:grid-cols-6 gap-1.5 pt-1">
                {chaptersArray.map((chap) => {
                  const isCurrent =
                    draftBook.id === selectedBook.id && chap === selectedChapter;
                  const isDraft = chap === draftChapter;
                  return (
                    <button
                      key={chap}
                      type="button"
                      aria-label={`Capítulo ${chap}`}
                      aria-pressed={isDraft}
                      onClick={() => {
                        setDraftChapter(chap);
                        // No celular, tocar no capítulo avança para a
                        // etapa de versículos.
                        if (window.innerWidth < 768) {
                          setStep('verses');
                        }
                      }}
                      onDoubleClick={() => {
                        onSelectLocation(draftBook, chap);
                        onClose();
                      }}
                      className={`h-12 rounded-md font-dalet-mono text-base font-medium touch-manipulation transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)] ${
                        isDraft
                          ? 'bg-[var(--dalet-olive-900)] text-[var(--dalet-ivory)] border border-[var(--dalet-olive-900)]'
                          : isCurrent
                            ? 'bg-[var(--dalet-surface)] text-[var(--dalet-olive-950)] border-2 border-[var(--dalet-gold-600)]'
                            : 'bg-[var(--dalet-surface)] text-[var(--dalet-ink)] border border-[var(--dalet-border)] hover:border-[var(--dalet-olive-700)]'
                      }`}
                    >
                      {chap}
                    </button>
                  );
                })}
              </div>
            </div>

            <div
              className={`pt-4 border-t border-[var(--dalet-border)] space-y-2 ${
                step === 'chapters' ? 'hidden md:block' : ''
              }`}
            >
              {/* Cabeçalho da etapa de versículos (só celular) */}
              <div className="md:hidden flex flex-wrap items-center justify-between gap-2 pb-1">
                <h4 className="font-dalet-display text-xl font-semibold text-[var(--dalet-olive-950)]">
                  {draftBook.name} {draftChapter}
                </h4>
                <button
                  type="button"
                  onClick={() => {
                    onSelectLocation(draftBook, draftChapter);
                    onClose();
                  }}
                  className="min-h-[48px] inline-flex items-center gap-1.5 rounded-md bg-[var(--dalet-olive-900)] px-4 py-2.5 text-sm font-semibold touch-manipulation text-[var(--dalet-ivory)] hover:bg-[var(--dalet-olive-800)] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
                >
                  <span>Abrir {draftBook.abbr} {draftChapter}</span>
                  <DaletIcon name="arrow-right" size={14} />
                </button>
              </div>

              <p className="text-base font-medium text-[var(--dalet-ink-muted)]">
                {loadingVerseCount
                  ? `Consultando versículos reais de ${draftBook.name} ${draftChapter}...`
                  : verseCountError
                    ? `Falha ao consultar versículos de ${draftBook.name} ${draftChapter}`
                    : `Ir diretamente para o versículo no capítulo ${draftChapter} (${totalVerses} versículos)`}
              </p>

              {loadingVerseCount ? (
                <div className="rounded-md border border-[var(--dalet-border)] bg-[var(--dalet-surface)] px-3 py-4 text-xs text-[var(--dalet-ink-subtle)]">
                  Carregando grade real de versículos ({translationId})...
                </div>
              ) : verseCountError ? (
                <div className="rounded-md border border-[#DFC7BE] dark:border-[#6A3B31] bg-[#FCF6F3] dark:bg-[#2E1B18] px-3 py-3 text-xs text-[#844332] dark:text-[#F4BFB4] flex items-center justify-between gap-2">
                  <span>{verseCountError}</span>
                  <button
                    type="button"
                    onClick={() => setReloadNonce((n) => n + 1)}
                    className="underline font-medium shrink-0 cursor-pointer"
                  >
                    Tentar novamente
                  </button>
                </div>
              ) : (
                <div
                  className="grid grid-cols-6 gap-1.5"
                  role="region"
                  aria-label={`Versículos de ${draftBook.name} ${draftChapter}`}
                >
                  {versesArray.map((vNum) => (
                    <button
                      key={vNum}
                      type="button"
                      aria-label={`Versículo ${vNum}`}
                      onClick={() => {
                        onSelectLocation(draftBook, draftChapter, vNum);
                        onClose();
                      }}
                      className="h-12 rounded bg-[var(--dalet-surface)] border border-[var(--dalet-border)] font-dalet-mono text-base touch-manipulation text-[var(--dalet-ink-muted)] hover:border-[var(--dalet-gold-600)] hover:text-[var(--dalet-olive-950)] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
                    >
                      {vNum}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </>
      )}
    </DaletBottomSheet>
  );
}
