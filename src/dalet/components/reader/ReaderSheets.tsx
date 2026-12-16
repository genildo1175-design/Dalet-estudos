/**
 * Painéis de baixo para cima do Leitor: estudo do versículo, palavra clicada, "Até onde o texto vai", seletor de livros e editor da anotação escrita. A pesquisa da lupa mora em PalavraNaBibliaSheet (concordância + aba neste capítulo).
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
import type { VerseAnnotation } from '../VerseStudyPanel';
import type { WordStudyContext } from '../WordStudySheet';

// Estudo do versículo e ficha completa preguiçosos: só baixam ao
// abrir, e nunca no Modo Simples (lote 3), onde o painel é o simples
// (anotação, salvos e histórico) e a palavra abre o significado.
const VerseStudyPanel = lazy(() =>
  import('../VerseStudyPanel').then((m) => ({
    default: m.VerseStudyPanel,
  })),
);
const WordStudySheet = lazy(() =>
  import('../WordStudySheet').then((m) => ({
    default: m.WordStudySheet,
  })),
);
import { DaletBottomSheet, DaletButton, DaletIcon } from '../../ui';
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

/**
 * Alvo completo da anotação escrita, congelado ao abrir o editor.
 *
 * Na web (≥1024px) a janela não é modal: o Leitor atrás continua livre
 * e pode trocar de livro, capítulo ou tradução com o editor aberto.
 * Por isso título, texto mostrado, salvamento, apagar e desfazer usam
 * só este alvo — nunca o livro/capítulo atuais do Leitor, que fariam a
 * nota cair no versículo errado. `initialText` é a nota salva no
 * momento da abertura, para saber se o rascunho foi alterado.
 */
export interface AnnotationNoteTarget {
  bookId: string;
  bookName: string;
  chapter: number;
  verse: number;
  verseText: string;
  translationId: BibleTranslationId;
  translationShortLabel: string;
  initialText: string;
}

const ANNOTATION_NOTE_INPUT_ID = 'annotation-note-input';

/**
 * Rascunho alterado: compara sem espaços das pontas, porque salvar
 * também apara as pontas — espaço a mais não é alteração a proteger.
 */
export function annotationNoteIsDirty(
  target: AnnotationNoteTarget | null,
  draft: string,
): boolean {
  return target !== null && draft.trim() !== target.initialText.trim();
}

/**
 * Devolve o foco ao campo da anotação (e, pelo foco, a casca traz a
 * janela para a frente). No quadro seguinte, para o clique que foi
 * barrado não ficar com o foco no texto atrás.
 */
export function focusAnnotationNoteField() {
  requestAnimationFrame(() => {
    document
      .getElementById(ANNOTATION_NOTE_INPUT_ID)
      ?.focus({ preventScroll: true });
  });
}

export interface ReaderSheetsProps {
  annotationNoteDiscardConfirm: boolean;
  annotationNoteDraft: string;
  annotationNoteNotice: string | null;
  annotationNoteTarget: AnnotationNoteTarget | null;
  annotationsList: VerseAnnotation[];
  bookSelectorOpen: boolean;
  closeAnnotationNote: () => void;
  copiedKey: string | null;
  currentBook: BiblicalBook;
  currentChapter: number;
  currentEdition: BibleTranslationInfo;
  discardAnnotationNote: () => void;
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
  onAnnotationNoteDraftChange: (text: string) => void;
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
  setBookSelectorOpen: Dispatch<SetStateAction<boolean>>;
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
  /** Modo Simples (lote 3): painel simples, sem estudo nem ficha. */
  modoSimples?: boolean;
}

/**
 * Painel simples do versículo (lote 3 do Modo Simples): anotação do
 * versículo selecionado, favoritos, anotações e histórico — o mesmo
 * dado do Estudo, sem exegese, Strong nem referências cruzadas.
 * Abas espelham o pedido de quem chamou (contexto/salvos/histórico).
 */
function PainelSimplesVersiculo(props: {
  tabRequest: ReaderSheetsProps['panelTabRequest'];
  selectedVerse: ReaderVerse | null;
  reference: string;
  noteText: string;
  isFavorite: boolean;
  copiedFeedback: boolean;
  favoriteList: ReaderSheetsProps['favoriteList'];
  annotationsList: VerseAnnotation[];
  readingHistory: ReaderHistoryEntry[];
  onSaveNote: (text: string) => void;
  onToggleFavorite: () => void;
  onCopyVerse: () => void;
  onShareVerse: () => void;
  onJumpToReference: (bookId: string, chapter: number, verse: number) => void;
  onJumpToHistory: (entry: ReaderHistoryEntry) => void;
  onClearHistory: () => void;
}) {
  const [tab, setTab] = useState<'contexto' | 'salvos' | 'historico'>(
    'contexto',
  );
  const [draft, setDraft] = useState(props.noteText);
  useEffect(() => {
    setDraft(props.noteText);
  }, [props.noteText, props.selectedVerse?.number]);
  useEffect(() => {
    if (props.tabRequest) setTab(props.tabRequest.tab);
  }, [props.tabRequest]);

  const tabClass = (active: boolean) =>
    `min-h-[40px] flex-1 rounded-full px-3 text-sm cursor-pointer touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)] ${
      active
        ? 'bg-[var(--dalet-olive-900)] font-semibold text-[var(--dalet-ivory)]'
        : 'text-[var(--dalet-ink-muted)] hover:bg-[var(--dalet-ivory)]'
    }`;
  const itemClass =
    'block w-full rounded-lg border border-[var(--dalet-border)] bg-[var(--dalet-surface)] px-3.5 py-2.5 text-left cursor-pointer touch-manipulation hover:border-[var(--dalet-gold-500)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]';

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div
        role="tablist"
        aria-label="Versículo, salvos e histórico"
        className="flex shrink-0 gap-1 px-4 pt-3"
      >
        <button type="button" role="tab" aria-selected={tab === 'contexto'} onClick={() => setTab('contexto')} className={tabClass(tab === 'contexto')}>
          Versículo
        </button>
        <button type="button" role="tab" aria-selected={tab === 'salvos'} onClick={() => setTab('salvos')} className={tabClass(tab === 'salvos')}>
          Salvos ({props.favoriteList.length + props.annotationsList.length})
        </button>
        <button type="button" role="tab" aria-selected={tab === 'historico'} onClick={() => setTab('historico')} className={tabClass(tab === 'historico')}>
          Histórico ({props.readingHistory.length})
        </button>
      </div>

      <div className="min-h-0 flex-1 space-y-4 overflow-y-auto p-4 sm:p-5">
        {tab === 'contexto' &&
          (props.selectedVerse ? (
            <>
              <p className="font-serif text-lg leading-relaxed text-[var(--dalet-ink)]">
                {props.selectedVerse.text}
              </p>
              <div className="flex flex-wrap gap-2">
                <DaletButton variant="secondary" size="sm" onClick={props.onToggleFavorite}>
                  {props.isFavorite ? 'Remover favorito' : 'Favoritar'}
                </DaletButton>
                <DaletButton variant="secondary" size="sm" onClick={props.onCopyVerse}>
                  {props.copiedFeedback ? 'Copiado' : 'Copiar'}
                </DaletButton>
                <DaletButton variant="secondary" size="sm" onClick={props.onShareVerse}>
                  Compartilhar
                </DaletButton>
              </div>
              <div className="space-y-2">
                <label
                  htmlFor="anotacao-simples"
                  className="block text-xs font-semibold uppercase tracking-[0.06em] text-[var(--dalet-gold-700)]"
                >
                  Sua anotação
                </label>
                <textarea
                  id="anotacao-simples"
                  rows={4}
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  placeholder="Escreva sua anotação para este versículo…"
                  className="w-full rounded-lg border border-[var(--dalet-border-strong)] bg-[var(--dalet-surface)] p-3 text-base leading-relaxed text-[var(--dalet-ink)] placeholder:text-[var(--dalet-ink-subtle)] focus:outline-none focus:border-[var(--dalet-olive-700)] focus:ring-2 focus:ring-[var(--dalet-gold-500)]/30"
                />
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs text-[var(--dalet-ink-muted)]">
                    Salva neste aparelho. Apagar o texto e salvar remove.
                  </p>
                  <DaletButton
                    variant="primary"
                    size="sm"
                    onClick={() => props.onSaveNote(draft)}
                  >
                    Salvar anotação
                  </DaletButton>
                </div>
              </div>
            </>
          ) : (
            <p className="text-sm leading-relaxed text-[var(--dalet-ink-muted)]">
              Toque num versículo para favoritar, copiar, compartilhar ou
              anotar. Seus salvos e o histórico ficam nas abas acima.
            </p>
          ))}

        {tab === 'salvos' && (
          <>
            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-[0.06em] text-[var(--dalet-gold-700)]">
                Versículos favoritos ({props.favoriteList.length})
              </p>
              {props.favoriteList.length === 0 ? (
                <p className="text-sm text-[var(--dalet-ink-muted)]">
                  Nenhum favorito ainda. Toque na estrela de um versículo.
                </p>
              ) : (
                props.favoriteList.map((fav) => (
                  <button
                    key={fav.key}
                    type="button"
                    onClick={() =>
                      props.onJumpToReference(fav.bookId, fav.chapter, fav.verse)
                    }
                    className={itemClass}
                  >
                    <span className="font-semibold text-[var(--dalet-olive-950)]">
                      {fav.reference}
                    </span>
                  </button>
                ))
              )}
            </div>
            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-[0.06em] text-[var(--dalet-gold-700)]">
                Anotações ({props.annotationsList.length})
              </p>
              {props.annotationsList.length === 0 ? (
                <p className="text-sm text-[var(--dalet-ink-muted)]">
                  Nenhuma anotação ainda.
                </p>
              ) : (
                props.annotationsList.map((note) => {
                  const [bookId, chapter, verse] = note.key.split(':');
                  return (
                    <button
                      key={note.key}
                      type="button"
                      onClick={() =>
                        props.onJumpToReference(
                          bookId,
                          Number.parseInt(chapter, 10),
                          Number.parseInt(verse, 10),
                        )
                      }
                      className={itemClass}
                    >
                      <span className="font-semibold text-[var(--dalet-olive-950)]">
                        {note.reference}
                      </span>
                      <span className="mt-0.5 block text-sm leading-relaxed text-[var(--dalet-ink-muted)]">
                        {note.text}
                      </span>
                    </button>
                  );
                })
              )}
            </div>
          </>
        )}

        {tab === 'historico' && (
          <div className="space-y-2">
            {props.readingHistory.length === 0 ? (
              <p className="text-sm text-[var(--dalet-ink-muted)]">
                Nenhuma leitura registrada ainda.
              </p>
            ) : (
              <>
                {props.readingHistory.map((entry, index) => (
                  <button
                    key={`${entry.bookId}:${entry.chapter}:${entry.verse ?? 0}:${index}`}
                    type="button"
                    onClick={() => props.onJumpToHistory(entry)}
                    className={itemClass}
                  >
                    <span className="font-semibold text-[var(--dalet-olive-950)]">
                      {entry.reference}
                    </span>
                  </button>
                ))}
                <DaletButton
                  variant="secondary"
                  size="sm"
                  onClick={props.onClearHistory}
                >
                  Limpar histórico
                </DaletButton>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export function ReaderSheets({
  annotationNoteDiscardConfirm,
  annotationNoteDraft,
  annotationNoteNotice,
  annotationNoteTarget,
  annotationsList,
  bookSelectorOpen,
  closeAnnotationNote,
  copiedKey,
  currentBook,
  currentChapter,
  currentEdition,
  discardAnnotationNote,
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
  onAnnotationNoteDraftChange,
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
  setBookSelectorOpen,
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
  modoSimples = false,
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
  // Esc das páginas inteiras da web (estudo do versículo e ficha da
  // palavra): elas não passam pela casca comum, então o Esc delas
  // continua aqui — mas só delas. A casca cuida do Esc das janelas não
  // modais (só a focada responde); esta escuta nunca fecha a página
  // com o foco numa janela da casca (ex.: Esc no seletor de livros ou
  // na anotação), nem com o foco no texto atrás. Sem foco em lugar
  // nenhum (corpo da página), fecha a página da frente, como antes —
  // a menos que haja janela da casca aberta, porque aí o Esc é de quem
  // estiver focado, e ninguém está.
  useEffect(() => {
    if (!isWebWidth || !studyPanelOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || event.defaultPrevented || event.isComposing) {
        return;
      }
      const target = event.target instanceof Element ? event.target : null;
      if (target?.closest('[data-dalet-bottom-sheet="true"]')) return;
      if (target?.closest('[data-dalet-verse-study-page="true"]')) {
        setStudyPanelOpen(false);
        return;
      }
      if (target !== document.body && target !== document.documentElement) return;
      if (document.querySelector('[data-dalet-bottom-sheet="true"]')) return;
setStudyPanelOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [studyPanelOpen, isWebWidth, setStudyPanelOpen]);

  // Tela de estudo do versículo: só abre pelo ícone de estudo (ou
  // anotar) da barrinha horizontal abaixo do versículo, ou pelos
  // menus Salvos/Histórico — nunca pelo toque no versículo, que só
  // mostra a barrinha. No celular é cartão de baixo para cima; na
  // web/computador é página inteira por cima do Leitor, como a ficha
  // da palavra (pedido de Genildo, 13 dez 2026).
  const studyTitle = selectedVerse
    ? `${currentBook.name} ${currentChapter}:${selectedVerse.number}`
    : modoSimples
      ? 'Salvos e Histórico'
      : 'Estudo, Salvos e Histórico';
  const studySubtitle = modoSimples
    ? `VERSÍCULO · ${currentEdition.shortLabel}`
    : selectedVerse
      ? `ESTUDO DO VERSÍCULO · ${currentEdition.shortLabel}`
      : currentEdition.shortLabel;
  const studyPanelContent = modoSimples ? (
    <PainelSimplesVersiculo
      tabRequest={panelTabRequest}
      selectedVerse={selectedVerse}
      reference={studyTitle}
      noteText={selectedVerseKey ? notesByKey[selectedVerseKey]?.text ?? '' : ''}
      isFavorite={selectedVerseKey ? !!favoritesByKey[selectedVerseKey] : false}
      copiedFeedback={
        selectedVerse ? copiedKey === `verse-${selectedVerse.number}` : false
      }
      favoriteList={favoriteList}
      annotationsList={annotationsList}
      readingHistory={readingHistory}
      onSaveNote={handleSaveNote}
      onToggleFavorite={() => handleToggleFavorite()}
      onCopyVerse={() => handleCopyVerse(selectedVerse?.number)}
      onShareVerse={() => handleShare(selectedVerse?.number)}
      onJumpToReference={(bookId, chapterNum, verseNum) => {
        const targetBook = BIBLICAL_BOOKS.find((b) => b.id === bookId);
        if (targetBook) {
          handleSelectLocation(targetBook, chapterNum, verseNum);
          setStudyPanelOpen(false);
        }
      }}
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
    />
  ) : (
    <Suspense
      fallback={
        <p role="status" className="p-5 text-sm text-[var(--dalet-ink-muted)]">
          Carregando estudo do versículo…
        </p>
      }
    >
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
    </Suspense>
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
        ariaLabel={modoSimples ? 'Versículo, salvos e histórico' : 'Estudo do versículo'}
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

      {/* Ficha da palavra fora do Modo Estudo (15 dez 2026): popup
          arrastável/gaveta/tela cheia na web, folha de baixo para
          cima no celular — nunca página inteira. */}
      <DaletBottomSheet
        isOpen={!modoSimples && wordStudy !== null}
        onClose={() => setWordStudy(null)}
        size="xl"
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
        {!modoSimples && wordStudy && (
          <Suspense
            fallback={
              <p role="status" className="text-sm text-[var(--dalet-ink-muted)]">
                Carregando ficha da palavra…
              </p>
            }
          >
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
          </Suspense>
        )}
      </DaletBottomSheet>

      {/* Bottom Sheet "Até onde o texto vai" — texto, tradução, limites e provas no original */}
      <DaletBottomSheet
        isOpen={!modoSimples && verseScopeOpen && selectedVerse !== null}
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
      {/* Editor da anotação escrita do modo de anotações. Tudo aqui
          usa o alvo congelado ao abrir: na web o Leitor atrás pode
          trocar de livro, capítulo ou tradução sem mudar o título, o
          texto mostrado nem o destino da nota. Fechar (X, Esc, fundo
          ou arraste no celular, Cancelar) com rascunho alterado não
          descarta em silêncio: avisa no rodapé e só o botão explícito
          "Descartar alterações" fecha sem salvar. */}
      <DaletBottomSheet
        isOpen={annotationNoteTarget !== null}
        onClose={closeAnnotationNote}
        size="md"
        subtitle={
          annotationNoteTarget
            ? `ANOTAÇÃO · ${annotationNoteTarget.translationShortLabel} · NESTE APARELHO, SEM SINCRONIZAÇÃO`
            : 'ANOTAÇÃO · NESTE APARELHO, SEM SINCRONIZAÇÃO'
        }
        title={
          annotationNoteTarget
            ? `${annotationNoteTarget.bookName} ${annotationNoteTarget.chapter}:${annotationNoteTarget.verse}`
            : 'Anotação'
        }
        ariaLabel="Editar anotação do versículo"
        contentClassName="p-4 sm:p-5 space-y-3"
        footer={
          <div className="space-y-2">
            {annotationNoteNotice && (
              <p
                role="alert"
                className="text-[13px] font-semibold leading-snug text-[var(--dalet-wine)]"
              >
                {annotationNoteNotice}
              </p>
            )}
            <div className="flex flex-wrap items-center justify-between gap-2">
              {annotationNoteDiscardConfirm ? (
                <DaletButton
                  variant="secondary"
                  size="sm"
                  onClick={discardAnnotationNote}
                >
                  Descartar alterações
                </DaletButton>
              ) : (
                <DaletButton
                  variant="secondary"
                  size="sm"
                  onClick={closeAnnotationNote}
                >
                  Cancelar
                </DaletButton>
              )}
              <DaletButton variant="primary" size="sm" onClick={saveAnnotationNote}>
                Salvar anotação
              </DaletButton>
            </div>
          </div>
        }
      >
        {annotationNoteTarget && (
          <>
            <p className="font-serif text-base leading-relaxed text-[var(--dalet-ink)]">
              {annotationNoteTarget.verseText}
            </p>
            <label
              htmlFor={ANNOTATION_NOTE_INPUT_ID}
              className="block text-xs font-semibold uppercase tracking-[0.06em] text-[var(--dalet-gold-700)]"
            >
              Sua anotação
            </label>
            <textarea
              id={ANNOTATION_NOTE_INPUT_ID}
              rows={5}
              value={annotationNoteDraft}
              onChange={(e) => onAnnotationNoteDraftChange(e.target.value)}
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
