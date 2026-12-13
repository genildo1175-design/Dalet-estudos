/**
 * Painéis de baixo para cima do Leitor: estudo do versículo, pesquisa no capítulo, palavra clicada, "Até onde o texto vai", seletor de livros e editor da anotação escrita.
 *
 * Extraído de LeituraBiblicaModule.tsx em 12 dez 2026, sem mudar
 * comportamento: o módulo passou de ~145 KB e o envio ao GitHub pelo
 * conector tem limite de ~128 KB por chamada. Manter cada arquivo do
 * Leitor abaixo de ~90 KB para a publicação continuar funcionando.
 */
import {
  lazy,
  Suspense,
  useEffect,
  useState,
  type Dispatch,
  type SetStateAction,
} from 'react';
import { createPortal } from 'react-dom';
import { ReaderBookSelector } from '../ReaderBookSelector';
import {
  VerseStudyPanel,
  type VerseAnnotation,
} from '../VerseStudyPanel';
import {
  WordStudySheet,
  type WordStudyContext,
} from '../WordStudySheet';
import { DaletBottomSheet, DaletButton, DaletIcon, DaletSearchInput } from '../../ui';
import {
  BIBLICAL_BOOKS,
  type BiblicalBook,
  type ReaderVerse,
  type VerseHighlightTone,
} from '../../data/biblicalBooks';
import type {
  BibleTranslationId,
  BibleTranslationInfo,
} from '../../services/biblicalTextService';
import {
  persistReaderPosition,
  type ReaderFavoriteEntry,
  type ReaderHistoryEntry,
} from '../../services/readerPersistenceService';
import type { VerseStrongOccurrence } from '../../services/wordStudyService';
import type { DaletModuleId } from '../../types/navigation';

const VerseScopeSheet = lazy(() =>
  import('../VerseScopeSheet').then((m) => ({
    default: m.VerseScopeSheet,
  })),
);

export interface ReaderSheetsProps {
  annotationNoteDraft: string;
  annotationNoteVerse: number | null;
  annotationsList: VerseAnnotation[];
  bookSelectorOpen: boolean;
  chapterSearchMatches: ReaderVerse[];
  chapterSearchOpen: boolean;
  chapterSearchQuery: string;
  copiedKey: string | null;
  currentBook: BiblicalBook;
  currentChapter: number;
  currentEdition: BibleTranslationInfo;
  favoriteList: Array<ReaderFavoriteEntry & { key: string }>;
  favoritesByKey: Record<string, ReaderFavoriteEntry>;
  fontSizePx: number;
  handleChangeHighlight: (tone: VerseHighlightTone, explicitVerseKey?: string) => void;
  handleClearHistory: () => void;
  handleCopyVerse: (verseToCopy?: number) => Promise<void>;
  handleOpenStudyTool: (targetModuleId: DaletModuleId, explicitTerm?: string) => void;
  handleSaveNote: (text: string) => void;
  handleSelectLocation: (book: BiblicalBook, chapter: number, verse?: number, editionOverride?: BibleTranslationId) => void;
  handleShare: (verseToShare?: number) => Promise<void>;
  handleToggleFavorite: (verseOverride?: ReaderVerse) => void;
  highlightsByKey: Record<string, VerseHighlightTone>;
  notesByKey: Record<string, VerseAnnotation>;
  onNavigateModule: (moduleId: DaletModuleId) => void;
  openBookSelector: () => void;
  openWordStudy: (rawWord: string, verseNumber: number, verseText: string, initialStrongCode?: string, wordContentIndex?: number | null) => void;
  panelTabRequest: { tab: 'contexto' | 'salvos' | 'historico'; focusNote?: boolean; nonce: number } | null;
  readingHistory: ReaderHistoryEntry[];
  reportWriteResult: (result: { ok: boolean; error?: string }) => void;
  saveAnnotationNote: () => void;
  selectedEditionId: BibleTranslationId;
  selectedTerm: string;
  selectedVerse: ReaderVerse | null;
  selectedVerseKey: string | null;
  selectedVerseNumber: number | null;
  setAnnotationNoteDraft: Dispatch<SetStateAction<string>>;
  setAnnotationNoteVerse: Dispatch<SetStateAction<number | null>>;
  setBookSelectorOpen: Dispatch<SetStateAction<boolean>>;
  setChapterSearchOpen: Dispatch<SetStateAction<boolean>>;
  setChapterSearchQuery: Dispatch<SetStateAction<string>>;
  setFocusedVerseNumber: Dispatch<SetStateAction<number | null>>;
  setSelectedTerm: Dispatch<SetStateAction<string>>;
  setSelectedVerseNumber: Dispatch<SetStateAction<number | null>>;
  setStudyPanelOpen: Dispatch<SetStateAction<boolean>>;
  setVerseScopeOpen: Dispatch<SetStateAction<boolean>>;
  setWordStudy: Dispatch<SetStateAction<(WordStudyContext & { initialStrongCode?: string | null }) | null>>;
  studyPanelOpen: boolean;
  verseOccurrences: VerseStrongOccurrence[] | undefined;
  verseOccurrencesLoading: boolean;
  verseScopeOpen: boolean;
  verses: ReaderVerse[];
  wordStudy: (WordStudyContext & { initialStrongCode?: string | null }) | null;
}

export function ReaderSheets({
  annotationNoteDraft,
  annotationNoteVerse,
  annotationsList,
  bookSelectorOpen,
  chapterSearchMatches,
  chapterSearchOpen,
  chapterSearchQuery,
  copiedKey,
  currentBook,
  currentChapter,
  currentEdition,
  favoriteList,
  favoritesByKey,
  fontSizePx,
  handleChangeHighlight,
  handleClearHistory,
  handleCopyVerse,
  handleOpenStudyTool,
  handleSaveNote,
  handleSelectLocation,
  handleShare,
  handleToggleFavorite,
  highlightsByKey,
  notesByKey,
  onNavigateModule,
  openBookSelector,
  openWordStudy,
  panelTabRequest,
  readingHistory,
  reportWriteResult,
  saveAnnotationNote,
  selectedEditionId,
  selectedTerm,
  selectedVerse,
  selectedVerseKey,
  selectedVerseNumber,
  setAnnotationNoteDraft,
  setAnnotationNoteVerse,
  setBookSelectorOpen,
  setChapterSearchOpen,
  setChapterSearchQuery,
  setFocusedVerseNumber,
  setSelectedTerm,
  setSelectedVerseNumber,
  setStudyPanelOpen,
  setVerseScopeOpen,
  setWordStudy,
  studyPanelOpen,
  verseOccurrences,
  verseOccurrencesLoading,
  verseScopeOpen,
  verses,
  wordStudy,
}: ReaderSheetsProps) {
  // Ficha da palavra: no celular sobe de baixo para cima (sheet);
  // na web/computador (lg, 1024px+) abre como página larga por cima
  // do Leitor, no arranjo pedido por Genildo em 12 dez 2026. A página
  // tem rolagem própria — o Leitor embaixo não se mexe, e "Voltar ao
  // Leitor" retorna ao texto na mesma posição.
  const [isWebWidth, setIsWebWidth] = useState(
    () =>
      typeof window !== 'undefined' &&
      window.matchMedia('(min-width: 1024px)').matches,
  );
  useEffect(() => {
    const query = window.matchMedia('(min-width: 1024px)');
    const onChange = (event: MediaQueryListEvent) =>
      setIsWebWidth(event.matches);
    setIsWebWidth(query.matches);
    query.addEventListener('change', onChange);
    return () => query.removeEventListener('change', onChange);
  }, []);
  useEffect(() => {
    if (!isWebWidth || (!wordStudy && !studyPanelOpen)) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      if (wordStudy) setWordStudy(null);
      else setStudyPanelOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [wordStudy, studyPanelOpen, isWebWidth, setWordStudy, setStudyPanelOpen]);

  // Tela de estudo do versículo: só abre pelo ícone de estudo (ou
  // anotar) da barrinha horizontal abaixo do versículo, ou pelos
  // menus Salvos/Histórico — nunca pelo toque no versículo, que só
  // mostra a barrinha. No celular é cartão de baixo para cima; na
  // web/computador é página inteira por cima do Leitor, como a ficha
  // da palavra (pedido de Genildo, 13 dez 2026).
  const studyTitle = selectedVerse
    ? `${currentBook.name} ${currentChapter}:${selectedVerse.number}`
    : 'Estudo, Salvos e Histórico';
  const studySubtitle = selectedVerse
    ? `ESTUDO DO VERSÍCULO · ${currentEdition.shortLabel}`
    : currentEdition.shortLabel;
  const studyPanelContent = (
        <VerseStudyPanel
          book={currentBook}
          chapter={currentChapter}
          selectedVerse={selectedVerse}
          translationCode={currentEdition.code}
          highlightTone={
            selectedVerseKey ? highlightsByKey[selectedVerseKey] ?? 'none' : 'none'
          }
          isFavorite={selectedVerseKey ? !!favoritesByKey[selectedVerseKey] : false}
          noteText={selectedVerseKey ? notesByKey[selectedVerseKey]?.text ?? '' : ''}
          onChangeHighlight={handleChangeHighlight}
          onToggleFavorite={() => handleToggleFavorite()}
          onSaveNote={handleSaveNote}
          onCopyVerse={() => handleCopyVerse(selectedVerse?.number)}
          onShareVerse={() => handleShare(selectedVerse?.number)}
          copiedFeedback={
            selectedVerse ? copiedKey === `verse-${selectedVerse.number}` : false
          }
          onNavigateModule={onNavigateModule}
          onOpenStudyTool={handleOpenStudyTool}
          onOpenBookSelector={openBookSelector}
          verseOccurrences={verseOccurrences}
          verseOccurrencesLoading={verseOccurrencesLoading}
          onOpenStrongStudy={(code) => {
            if (!selectedVerse) return;
            setStudyPanelOpen(false);
            openWordStudy(code, selectedVerse.number, selectedVerse.text, code);
          }}
          onOpenVerseScope={() => {
            if (!selectedVerse) return;
            setStudyPanelOpen(false);
            setVerseScopeOpen(true);
          }}
          selectedTerm={selectedTerm}
          onChangeSelectedTerm={setSelectedTerm}
          favoriteReferences={favoriteList}
          annotations={annotationsList}
          onJumpToReference={(bookId, chapterNum, verseNum) => {
            const targetBook = BIBLICAL_BOOKS.find((b) => b.id === bookId);
            if (targetBook) {
              handleSelectLocation(targetBook, chapterNum, verseNum);
              setStudyPanelOpen(false);
            }
          }}
          readingHistory={readingHistory}
          onJumpToHistory={(entry) => {
            const targetBook = BIBLICAL_BOOKS.find((b) => b.id === entry.bookId);
            if (targetBook) {
              handleSelectLocation(
                targetBook,
                entry.chapter,
                entry.verse ?? undefined,
                entry.translationId,
              );
              setStudyPanelOpen(false);
            }
          }}
          onClearHistory={handleClearHistory}
          onClearSelectedVerse={() => {
            setSelectedVerseNumber(null);
            setFocusedVerseNumber(null);
            setSelectedTerm('');
            const posRes = persistReaderPosition({
              bookId: currentBook.id,
              chapter: currentChapter,
              translationId: selectedEditionId,
              selectedVerseNumber: null,
              fontSizePx,
            });
            reportWriteResult(posRes.result);
          }}
          tabRequest={panelTabRequest}
        />
  );

  return (
    <>
      {/* Estudo do versículo no celular: cartão de baixo para cima */}
      <DaletBottomSheet
        isOpen={studyPanelOpen && !isWebWidth}
        onClose={() => setStudyPanelOpen(false)}
        size="md"
        subtitle={studySubtitle}
        title={studyTitle}
        ariaLabel="Estudo do versículo"
        contentClassName="p-0"
        bodyScroll={false}
        headerExtra={
          <button
            type="button"
            onClick={openBookSelector}
            aria-label={`Trocar livro — atual: ${currentBook.name} ${currentChapter}`}
            title="Escolher livro e capítulo"
            className="inline-flex h-9 w-9 items-center justify-center rounded-md text-[var(--dalet-ink-muted)] hover:bg-[var(--dalet-ivory)] hover:text-[var(--dalet-olive-950)] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
          >
            <DaletIcon name="book" size={16} />
          </button>
        }
      >
        {studyPanelContent}
      </DaletBottomSheet>

      {/* Estudo do versículo na web: página inteira, não cartão subindo */}
      {studyPanelOpen &&
        isWebWidth &&
        createPortal(
          <div
            data-dalet-verse-study-page="true"
            className="fixed inset-0 z-[80] flex flex-col overflow-hidden bg-[var(--dalet-ivory)]"
            role="dialog"
            aria-modal="true"
            aria-label="Estudo do versículo"
          >
            <header className="shrink-0 border-b border-[var(--dalet-border)] bg-[var(--dalet-surface)]">
              <div className="mx-auto flex w-full max-w-5xl items-center gap-3 px-5 py-3">
                <button
                  type="button"
                  onClick={() => setStudyPanelOpen(false)}
                  className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full border border-[var(--dalet-border-strong)] px-3 text-sm font-semibold text-[var(--dalet-olive-950)] hover:bg-[var(--dalet-ivory)] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
                >
                  <DaletIcon name="chevron-left" size={15} />
                  <span>Voltar ao Leitor</span>
                </button>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[11px] font-bold uppercase tracking-[0.07em] text-[var(--dalet-gold-700)]">
                    {studySubtitle}
                  </p>
                  <h2 className="truncate font-dalet-display text-xl font-semibold leading-tight text-[var(--dalet-olive-950)]">
                    {studyTitle}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={openBookSelector}
                  aria-label={`Trocar livro — atual: ${currentBook.name} ${currentChapter}`}
                  title="Escolher livro e capítulo"
                  className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md text-[var(--dalet-ink-muted)] hover:bg-[var(--dalet-ivory)] hover:text-[var(--dalet-olive-950)] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
                >
                  <DaletIcon name="book" size={16} />
                </button>
              </div>
            </header>
            <div className="mx-auto flex min-h-0 w-full max-w-5xl flex-1 flex-col">
              {studyPanelContent}
            </div>
          </div>,
          document.body,
        )}

      {/* Bottom Sheet de pesquisa rápida no capítulo e acesso à Pesquisa Avançada */}
      <DaletBottomSheet
        isOpen={chapterSearchOpen}
        onClose={() => setChapterSearchOpen(false)}
        size="md"
        subtitle={`${currentBook.name} ${currentChapter} · ${currentEdition.shortLabel}`}
        title="Pesquisa Bíblica"
        ariaLabel="Pesquisar versículos no capítulo ou em toda a Bíblia"
        contentClassName="p-4 sm:p-5 space-y-4"
        footer={
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs text-[var(--dalet-ink-muted)]">
              Quer buscar em todos os 66 livros ou por código Strong?
            </span>
            <DaletButton
              variant="primary"
              size="sm"
              leadingIcon={<DaletIcon name="search" size={14} />}
              onClick={() => {
                setChapterSearchOpen(false);
                handleOpenStudyTool('pesquisa-avancada', chapterSearchQuery);
              }}
            >
              Pesquisa Avançada
            </DaletButton>
          </div>
        }
      >
        <DaletSearchInput
          value={chapterSearchQuery}
          onChange={setChapterSearchQuery}
          placeholder={`Filtrar palavras ou número em ${currentBook.name} ${currentChapter}...`}
        />

        <div className="space-y-2">
          <p className="text-xs text-[var(--dalet-ink-muted)]">
            {chapterSearchQuery.trim()
              ? `${chapterSearchMatches.length} versículo(s) correspondente(s) em ${currentBook.name} ${currentChapter}`
              : `Versículos de ${currentBook.name} ${currentChapter} (toque para ir diretamente)`}
          </p>

          {chapterSearchMatches.length > 0 ? (
            <div className="space-y-1.5">
              {chapterSearchMatches.map((v) => (
                <button
                  key={v.number}
                  type="button"
                  onClick={() => {
                    handleSelectLocation(currentBook, currentChapter, v.number);
                    setChapterSearchOpen(false);
                  }}
                  className="w-full text-left rounded-md border border-[var(--dalet-border)] bg-[var(--dalet-ivory)]/50 hover:bg-[var(--dalet-ivory)] hover:border-[var(--dalet-gold-500)] px-3.5 py-2.5 transition-colors cursor-pointer"
                >
                  <div className="flex items-center justify-between gap-2 mb-0.5">
                    <span className="font-dalet-mono text-xs font-semibold text-[var(--dalet-gold-700)]">
                      {currentBook.abbr} {currentChapter}:{v.number}
                    </span>
                    <span className="text-[11px] text-[var(--dalet-ink-subtle)]">
                      Ir para versículo
                    </span>
                  </div>
                  <p className="font-serif text-sm text-[var(--dalet-ink)] leading-relaxed line-clamp-2">
                    {v.text}
                  </p>
                </button>
              ))}
            </div>
          ) : (
            <div className="rounded-md border border-[var(--dalet-border)] bg-[var(--dalet-surface-subtle)] p-4 text-center space-y-2">
              <p className="text-sm text-[var(--dalet-ink-muted)]">
                Nenhuma ocorrência para "{chapterSearchQuery}" neste capítulo.
              </p>
              <DaletButton
                variant="secondary"
                size="sm"
                onClick={() => {
                  setChapterSearchOpen(false);
                  handleOpenStudyTool('pesquisa-avancada', chapterSearchQuery);
                }}
              >
                Buscar em toda a Bíblia
              </DaletButton>
            </div>
          )}
        </div>
      </DaletBottomSheet>

      {/* Estudo da palavra clicada: página larga na web, sheet no celular */}
      {wordStudy &&
        isWebWidth &&
        createPortal(
          <div
            data-dalet-word-page="true"
            className="fixed inset-0 z-[80] overflow-y-auto overflow-x-hidden bg-[var(--dalet-ivory)]"
            role="dialog"
            aria-modal="true"
            aria-label="Estudo da palavra clicada"
          >
            <WordStudySheet
              layout="page"
              context={wordStudy}
              initialStrongCode={wordStudy.initialStrongCode ?? null}
              onClose={() => setWordStudy(null)}
              onOpenBookSelector={openBookSelector}
              onJumpToReference={(bookId, chapterNum, verseNum) => {
                const targetBook = BIBLICAL_BOOKS.find((b) => b.id === bookId);
                if (targetBook) {
                  setWordStudy(null);
                  handleSelectLocation(targetBook, chapterNum, verseNum);
                }
              }}
              onOpenDictionary={(moduleId, term) => {
                setWordStudy(null);
                handleOpenStudyTool(moduleId, term);
              }}
            />
          </div>,
          document.body,
        )}
      <DaletBottomSheet
        isOpen={wordStudy !== null && !isWebWidth}
        onClose={() => setWordStudy(null)}
        size="lg"
        layer="top"
        subtitle={
          wordStudy
            ? `${wordStudy.bookName} ${wordStudy.chapter}:${wordStudy.verse} · ${wordStudy.translationLabel}`
            : undefined
        }
        title={
          wordStudy?.initialStrongCode
            ? `Estudo Strong ${wordStudy.initialStrongCode.toUpperCase()}`
            : wordStudy
              ? `“${wordStudy.word}” na Bíblia`
              : 'Estudo da palavra'
        }
        ariaLabel="Estudo da palavra clicada"
        contentClassName="p-4 sm:p-5"
      >
        {wordStudy && !isWebWidth && (
          <WordStudySheet
            context={wordStudy}
            initialStrongCode={wordStudy.initialStrongCode ?? null}
            onOpenBookSelector={openBookSelector}
            onJumpToReference={(bookId, chapterNum, verseNum) => {
              const targetBook = BIBLICAL_BOOKS.find((b) => b.id === bookId);
              if (targetBook) {
                setWordStudy(null);
                handleSelectLocation(targetBook, chapterNum, verseNum);
              }
            }}
            onOpenDictionary={(moduleId, term) => {
              setWordStudy(null);
              handleOpenStudyTool(moduleId, term);
            }}
          />
        )}
      </DaletBottomSheet>

      {/* Bottom Sheet "Até onde o texto vai" — texto, tradução, limites e provas no original */}
      <DaletBottomSheet
        isOpen={verseScopeOpen && selectedVerse !== null}
        onClose={() => setVerseScopeOpen(false)}
        size="md"
        layer="top"
        subtitle="ATÉ ONDE O TEXTO VAI"
        subtitleClassName="text-[11px] font-bold tracking-[0.07em] text-[#6D3BB3] dark:text-violet-300 truncate"
        title={
          selectedVerse
            ? `${currentBook.name} ${currentChapter}:${selectedVerse.number}`
            : 'Até onde o texto vai'
        }
        ariaLabel="Até onde o texto vai — estudo do original, tradução e interpretação"
        contentClassName="p-4 sm:p-5"
      >
        {selectedVerse && (
          <Suspense
            fallback={
              <div className="py-8 text-center text-sm text-[var(--dalet-ink-muted)]">
                Carregando estudo do versículo…
              </div>
            }
          >
            <VerseScopeSheet
              book={currentBook}
              chapter={currentChapter}
              verseNumber={selectedVerse.number}
              verseText={selectedVerse.text}
              translationId={selectedEditionId}
              onOpenStrongStudy={(code) => {
                setVerseScopeOpen(false);
                openWordStudy(code, selectedVerse.number, selectedVerse.text, code);
              }}
              onJumpToReference={(bookId, chapterNum, verseNum) => {
                const targetBook = BIBLICAL_BOOKS.find((b) => b.id === bookId);
                if (targetBook) {
                  setVerseScopeOpen(false);
                  handleSelectLocation(targetBook, chapterNum, verseNum);
                }
              }}
              onOpenFullLab={() => {
                setVerseScopeOpen(false);
                handleOpenStudyTool('laboratorio-exegese');
              }}
            />
          </Suspense>
        )}
      </DaletBottomSheet>

      {/* Bottom Sheet de seleção dos 66 livros, capítulos e versículos */}
      {/* Editor da anotação escrita do modo de anotações */}
      <DaletBottomSheet
        isOpen={annotationNoteVerse !== null}
        onClose={() => setAnnotationNoteVerse(null)}
        size="md"
        subtitle="ANOTAÇÃO · NESTE APARELHO, SEM SINCRONIZAÇÃO"
        title={
          annotationNoteVerse !== null
            ? `${currentBook.name} ${currentChapter}:${annotationNoteVerse}`
            : 'Anotação'
        }
        ariaLabel="Editar anotação do versículo"
        contentClassName="p-4 sm:p-5 space-y-3"
        footer={
          <div className="flex items-center justify-between gap-2">
            <DaletButton
              variant="secondary"
              size="sm"
              onClick={() => setAnnotationNoteVerse(null)}
            >
              Cancelar
            </DaletButton>
            <DaletButton variant="primary" size="sm" onClick={saveAnnotationNote}>
              Salvar anotação
            </DaletButton>
          </div>
        }
      >
        {annotationNoteVerse !== null && (
          <>
            <p className="font-serif text-base leading-relaxed text-[var(--dalet-ink)]">
              {verses.find((v) => v.number === annotationNoteVerse)?.text}
            </p>
            <label
              htmlFor="annotation-note-input"
              className="block text-xs font-semibold uppercase tracking-[0.06em] text-[var(--dalet-gold-700)]"
            >
              Sua anotação
            </label>
            <textarea
              id="annotation-note-input"
              rows={5}
              value={annotationNoteDraft}
              onChange={(e) => setAnnotationNoteDraft(e.target.value)}
              placeholder="Escreva sua anotação para este versículo…"
              className="w-full rounded-lg bg-[var(--dalet-surface)] border border-[var(--dalet-border-strong)] p-3 text-base leading-relaxed text-[var(--dalet-ink)] placeholder:text-[var(--dalet-ink-subtle)] focus:outline-none focus:border-[var(--dalet-olive-700)] focus:ring-2 focus:ring-[var(--dalet-gold-500)]/30"
            />
            <p className="text-xs leading-relaxed text-[var(--dalet-ink-muted)]">
              Salva neste aparelho e aparece de novo ao voltar ao versículo
              (ícone de nota no texto e em Salvos). Sem login, ainda não há
              sincronização na nuvem. Apagar o texto e salvar remove a
              anotação.
            </p>
          </>
        )}
      </DaletBottomSheet>

      <ReaderBookSelector
        isOpen={bookSelectorOpen}
        onClose={() => setBookSelectorOpen(false)}
        selectedBook={currentBook}
        selectedChapter={currentChapter}
        translationId={selectedEditionId}
        onSelectLocation={handleSelectLocation}
        demoVerseCount={verses.length || 12}
        verseCount={verses.length}
      />
    </>
  );
}
