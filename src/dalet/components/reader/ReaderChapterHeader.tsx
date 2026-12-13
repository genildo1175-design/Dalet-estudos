/**
 * Cabeçalho do capítulo do Leitor (web e celular) com os popovers Aa e de configurações.
 *
 * Extraído de LeituraBiblicaModule.tsx em 12 dez 2026, sem mudar
 * comportamento: o módulo passou de ~145 KB e o envio ao GitHub pelo
 * conector tem limite de ~128 KB por chamada. Manter cada arquivo do
 * Leitor abaixo de ~90 KB para a publicação continuar funcionando.
 */
import type { Dispatch, RefObject, SetStateAction } from 'react';
import { DaletIcon } from '../../ui';
import type { BiblicalBook, ReaderVerse } from '../../data/biblicalBooks';
import {
  BIBLE_TRANSLATIONS,
  type BibleTranslationId,
  type BibleTranslationInfo,
} from '../../services/biblicalTextService';
import type { ChapterAudioStatus } from '../ChapterAudioBar';
import { READER_DEFAULT_FONT_SIZE_PX } from '../../services/readerPersistenceService';
import type { ReaderHistoryEntry } from '../../services/readerPersistenceService';
import {
  DALET_THEME_LABELS,
  DALET_THEME_ORDER,
  type DaletHomeTheme,
} from '../../services/homeTheme';
import type { DaletModuleId } from '../../types/navigation';
import { MAX_FONT_SIZE, MIN_FONT_SIZE } from './readerShared';

export interface ReaderChapterHeaderProps {
  annotationMode: boolean;
  audioOpen: boolean;
  audioStatus: ChapterAudioStatus;
  chapterFromCache: boolean;
  chapterSearchOpen: boolean;
  commitLocationAndHistory: (book: BiblicalBook, chapter: number, verse: number | null, editionId?: BibleTranslationId, nextFontSize?: number) => void;
  copiedKey: string | null;
  currentBook: BiblicalBook;
  currentChapter: number;
  currentEdition: BibleTranslationInfo;
  enterAnnotationMode: () => void;
  focusedVerseNumber: number | null;
  fontSizePx: number;
  handleNextChapter: () => void;
  handleOpenStudyTool: (targetModuleId: DaletModuleId, explicitTerm?: string) => void;
  handlePreviousChapter: () => void;
  handleShare: (verseToShare?: number) => Promise<void>;
  handleToggleAudioFromHeader: () => void;
  homeTheme: DaletHomeTheme;
  isAtBeginning: boolean;
  isAtEnd: boolean;
  lineDensity: 'compacto' | 'confortavel' | 'amplo';
  loadingChapter: boolean;
  onNavigateModule: (moduleId: DaletModuleId) => void;
  openBookSelector: () => void;
  openPanelTab: (tab: 'contexto' | 'salvos' | 'historico', options?: { focusNote?: boolean }) => void;
  readingHistory: ReaderHistoryEntry[];
  selectedEditionId: BibleTranslationId;
  selectedVerseNumber: number | null;
  setBookSelectorOpen: Dispatch<SetStateAction<boolean>>;
  setChapterSearchOpen: Dispatch<SetStateAction<boolean>>;
  setFocusedVerseNumber: Dispatch<SetStateAction<number | null>>;
  setLineDensity: Dispatch<SetStateAction<'compacto' | 'confortavel' | 'amplo'>>;
  setSelectedEditionId: Dispatch<SetStateAction<BibleTranslationId>>;
  setSelectedVerseNumber: Dispatch<SetStateAction<number | null>>;
  setSettingsOpen: Dispatch<SetStateAction<boolean>>;
  setShowInlineMarkers: Dispatch<SetStateAction<boolean>>;
  setStudyMode: Dispatch<SetStateAction<boolean>>;
  setStudyPanelOpen: Dispatch<SetStateAction<boolean>>;
  setTypographyOpen: Dispatch<SetStateAction<boolean>>;
  setVerseScopeOpen: Dispatch<SetStateAction<boolean>>;
  settingsOpen: boolean;
  showInlineMarkers: boolean;
  studyMode: boolean;
  setHomeTheme: (theme: DaletHomeTheme) => void;
  toolbarPopoversRef: RefObject<HTMLDivElement | null>;
  typographyOpen: boolean;
  updateFontSize: (nextSize: number) => void;
  verses: ReaderVerse[];
  webSearchInputRef: RefObject<HTMLInputElement | null>;
}

export function ReaderChapterHeader({
  annotationMode,
  audioOpen,
  audioStatus,
  chapterFromCache,
  chapterSearchOpen,
  commitLocationAndHistory,
  copiedKey,
  currentBook,
  currentChapter,
  currentEdition,
  enterAnnotationMode,
  focusedVerseNumber,
  fontSizePx,
  handleNextChapter,
  handleOpenStudyTool,
  handlePreviousChapter,
  handleShare,
  handleToggleAudioFromHeader,
  homeTheme,
  isAtBeginning,
  isAtEnd,
  lineDensity,
  loadingChapter,
  onNavigateModule,
  openBookSelector,
  openPanelTab,
  readingHistory,
  selectedEditionId,
  selectedVerseNumber,
  setBookSelectorOpen,
  setChapterSearchOpen,
  setFocusedVerseNumber,
  setLineDensity,
  setSelectedEditionId,
  setSelectedVerseNumber,
  setSettingsOpen,
  setShowInlineMarkers,
  setStudyMode,
  setStudyPanelOpen,
  setTypographyOpen,
  setVerseScopeOpen,
  settingsOpen,
  showInlineMarkers,
  studyMode,
  setHomeTheme,
  toolbarPopoversRef,
  typographyOpen,
  updateFontSize,
  verses,
  webSearchInputRef,
}: ReaderChapterHeaderProps) {
  return (
    <>
      {/* Cabeçalho compacto de 2 linhas com todos os ícones alinhados lado a lado */}
      <div ref={toolbarPopoversRef} className="relative">
        {/* Cabeçalho do capítulo — só na versão web (lg+) */}
        <section
          aria-label="Cabeçalho do capítulo"
          className="hidden lg:flex items-start justify-between gap-6 border-b border-[var(--dalet-border)] pb-4"
        >
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--dalet-gold-700)]">
              {currentBook.testament === 'NT'
                ? 'Novo Testamento'
                : 'Antigo Testamento'}{' '}
              · Livro {currentBook.order} de 66
            </p>
            <button
              type="button"
              onClick={openBookSelector}
              aria-label={`Selecionar livro e capítulo — atual: ${currentBook.name} ${currentChapter}`}
              aria-haspopup="dialog"
              className="mt-1 flex items-baseline gap-2 rounded-md text-left cursor-pointer hover:opacity-85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
            >
              <span className="font-dalet-display text-5xl font-semibold leading-none text-[var(--dalet-olive-950)]">
                {currentBook.name}
              </span>
              <span className="font-dalet-display text-5xl font-semibold leading-none text-[var(--dalet-gold-600)]">
                {currentChapter}
              </span>
              <DaletIcon
                name="chevron-down"
                size={20}
                className="self-center text-[var(--dalet-gold-700)]"
              />
            </button>
            <p className="mt-1.5 text-sm text-[var(--dalet-ink-muted)]">
              {verses.length > 0 ? `${verses.length} versículos · ` : ''}
              {currentEdition.name}
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-3 pt-2">
            <button
              type="button"
              role="switch"
              aria-checked={studyMode}
              onClick={() => setStudyMode((prev) => !prev)}
              title="Destaca as palavras com ligação confirmada ao original (hebraico/grego)"
              className="flex items-center gap-2.5 rounded-full border border-[var(--dalet-border)] bg-[var(--dalet-surface)] py-1.5 pl-1.5 pr-4 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
            >
              <span
                aria-hidden="true"
                className={`relative h-6 w-11 rounded-full transition-colors ${
                  studyMode
                    ? 'bg-[var(--dalet-olive-900)]'
                    : 'bg-[var(--dalet-border-strong)]'
                }`}
              >
                <span
                  className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${
                    studyMode ? 'left-[22px]' : 'left-0.5'
                  }`}
                />
              </span>
              <span className="text-sm font-medium text-[var(--dalet-olive-950)]">
                Modo Estudo
              </span>
            </button>

            <div className="flex items-center rounded-full border border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-1">
              <button
                type="button"
                disabled={isAtBeginning}
                onClick={handlePreviousChapter}
                aria-label="Capítulo anterior"
                title="Capítulo anterior"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full text-[var(--dalet-olive-900)] hover:bg-[var(--dalet-ivory)] disabled:opacity-30 disabled:pointer-events-none cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
              >
                <DaletIcon name="chevron-left" size={18} />
              </button>
              <button
                type="button"
                disabled={isAtEnd}
                onClick={handleNextChapter}
                aria-label="Próximo capítulo"
                title="Próximo capítulo"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full text-[var(--dalet-olive-900)] hover:bg-[var(--dalet-ivory)] disabled:opacity-30 disabled:pointer-events-none cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
              >
                <DaletIcon name="chevron-right" size={18} />
              </button>
            </div>

            <div className="flex items-center gap-0.5 rounded-full border border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-1">
              <button
                type="button"
                onClick={handleToggleAudioFromHeader}
                disabled={loadingChapter || verses.length === 0}
                aria-pressed={audioOpen && audioStatus === 'playing'}
                aria-label={
                  audioOpen && audioStatus === 'playing'
                    ? 'Pausar áudio do capítulo'
                    : 'Ouvir capítulo com a voz do aparelho'
                }
                title="Ouvir capítulo"
                className={`inline-flex h-9 w-9 items-center justify-center rounded-full cursor-pointer disabled:opacity-35 disabled:pointer-events-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)] ${
                  audioOpen
                    ? 'bg-[var(--dalet-olive-900)] text-[var(--dalet-ivory)]'
                    : 'text-[var(--dalet-ink-muted)] hover:bg-[var(--dalet-ivory)] hover:text-[var(--dalet-olive-950)]'
                }`}
              >
                <DaletIcon
                  name={audioOpen && audioStatus === 'playing' ? 'pause' : 'play'}
                  size={16}
                />
              </button>
              <button
                type="button"
                onClick={() => {
                  setSettingsOpen(false);
                  setTypographyOpen((prev) => !prev);
                }}
                aria-expanded={typographyOpen}
                aria-label="Tamanho da fonte"
                title={`Tamanho da fonte (${fontSizePx}px)`}
                className={`inline-flex h-9 w-9 items-center justify-center rounded-full text-sm font-serif font-bold cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)] ${
                  typographyOpen
                    ? 'bg-[var(--dalet-olive-900)] text-[var(--dalet-ivory)]'
                    : 'text-[var(--dalet-olive-950)] hover:bg-[var(--dalet-ivory)]'
                }`}
              >
                Aa
              </button>
              <button
                type="button"
                onClick={() => handleOpenStudyTool('biblia-interlinear')}
                aria-label="Abrir Bíblia Interlinear no original"
                title="Estudar este capítulo no original (hebraico/grego)"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full font-serif text-base font-semibold text-[var(--dalet-ink-muted)] hover:bg-[var(--dalet-ivory)] hover:text-[var(--dalet-olive-950)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
              >
                {currentBook.testament === 'NT' ? 'α' : 'א'}
              </button>
              <button
                type="button"
                onClick={enterAnnotationMode}
                aria-pressed={annotationMode}
                aria-label="Abrir modo de anotações"
                title="Anotações — marcar e anotar no texto"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full text-[var(--dalet-ink-muted)] hover:bg-[var(--dalet-ivory)] hover:text-[var(--dalet-olive-950)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
              >
                <DaletIcon name="highlighter" size={16} />
              </button>
              <select
                aria-label="Selecionar edição ou tradução"
                title={currentEdition.name}
                value={selectedEditionId}
                onChange={(e) => {
                  const nextEdition = e.target.value as BibleTranslationId;
                  setSelectedEditionId(nextEdition);
                  commitLocationAndHistory(
                    currentBook,
                    currentChapter,
                    selectedVerseNumber ?? focusedVerseNumber,
                    nextEdition,
                  );
                }}
                className="h-9 rounded-full bg-transparent px-1.5 text-xs font-bold text-[var(--dalet-olive-950)] hover:bg-[var(--dalet-ivory)] focus:outline-none cursor-pointer"
              >
                {BIBLE_TRANSLATIONS.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.shortLabel}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => {
                  webSearchInputRef.current?.focus();
                  webSearchInputRef.current?.select();
                }}
                aria-label="Buscar na Bíblia"
                title="Buscar na Bíblia (Ctrl K)"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full text-[var(--dalet-ink-muted)] hover:bg-[var(--dalet-ivory)] hover:text-[var(--dalet-olive-950)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
              >
                <DaletIcon name="search" size={16} />
              </button>
              <button
                type="button"
                onClick={() => handleShare()}
                aria-label="Compartilhar capítulo"
                title="Compartilhar capítulo"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full text-[var(--dalet-ink-muted)] hover:bg-[var(--dalet-ivory)] hover:text-[var(--dalet-olive-950)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
              >
                <DaletIcon
                  name={copiedKey === 'chapter' ? 'check' : 'share'}
                  size={16}
                />
              </button>
            </div>
          </div>
        </section>

        <section
          aria-label="Controles do Leitor Bíblico"
          className="bg-[var(--dalet-surface)] border-b border-[var(--dalet-border)] sm:rounded-xl sm:border px-4 pt-2.5 pb-2 sm:px-5 lg:hidden"
        >
          {/* Linha 1: nome do livro inteiro e tocável (seletor) + Tradução e Ajustes. Sem hambúrguer na tela do texto (decisão de Genildo, 12 dez 2026): o menu completo abre pela navegação inferior/Início e nas outras telas. */}
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={openBookSelector}
              aria-label={`Selecionar livro e capítulo — atual: ${currentBook.name} ${currentChapter}. Toque para ver os 66 livros`}
              aria-haspopup="dialog"
              className="min-h-[44px] min-w-0 flex-1 text-left rounded-md py-0.5 pr-2 hover:opacity-85 transition-opacity cursor-pointer touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
            >
              <span className="flex items-center gap-1.5 font-dalet-display text-[22px] sm:text-[26px] font-semibold leading-tight text-[var(--dalet-olive-950)]">
                <span className="break-words">
                  {currentBook.name} {currentChapter}
                </span>
                <DaletIcon
                  name="chevron-down"
                  size={18}
                  className="text-[var(--dalet-gold-700)] shrink-0"
                />
              </span>
              <span className="block text-[11px] sm:text-xs text-[var(--dalet-ink-muted)]">
                {currentEdition.shortLabel} · toque para escolher livro
              </span>
            </button>

            <div className="flex items-center gap-1.5 shrink-0">
              <select
                aria-label="Selecionar edição ou tradução"
                title={currentEdition.name}
                value={selectedEditionId}
                onChange={(e) => {
                  const nextEdition = e.target.value as BibleTranslationId;
                  setSelectedEditionId(nextEdition);
                  commitLocationAndHistory(
                    currentBook,
                    currentChapter,
                    selectedVerseNumber ?? focusedVerseNumber,
                    nextEdition,
                  );
                }}
                className="h-9 rounded-full border border-[var(--dalet-border-strong)] bg-[var(--dalet-ivory)] px-2.5 text-xs font-semibold text-[var(--dalet-olive-950)] hover:border-[var(--dalet-gold-600)] focus:outline-none focus:border-[var(--dalet-olive-700)] cursor-pointer"
              >
                {BIBLE_TRANSLATIONS.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.shortLabel}
                  </option>
                ))}
              </select>

              <button
                type="button"
                onClick={() => {
                  setTypographyOpen(false);
                  setSettingsOpen((prev) => !prev);
                }}
                aria-expanded={settingsOpen}
                aria-label="Configurações de leitura"
                title="Configurações de leitura"
                className={`inline-flex h-9 w-9 items-center justify-center rounded-full border transition-colors cursor-pointer touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)] ${
                  settingsOpen
                    ? 'bg-[var(--dalet-olive-900)] text-[var(--dalet-ivory)] border-[var(--dalet-olive-900)]'
                    : 'border-transparent text-[var(--dalet-ink-muted)] hover:bg-[var(--dalet-ivory)] hover:text-[var(--dalet-olive-950)]'
                }`}
              >
                <DaletIcon name="sliders" size={17} />
              </button>
            </div>
          </div>

          {/* Linha 2: Barra única de ícones alinhados um ao lado do outro */}
          <div className="mt-1.5 pt-1 flex items-center justify-between gap-1">
            <button
              type="button"
              onClick={() => openPanelTab('salvos')}
              aria-label="Favoritos e versículos salvos"
              title="Favoritos e salvos"
              className="inline-flex h-10 flex-1 max-w-[44px] items-center justify-center rounded-full text-[var(--dalet-ink-muted)] hover:bg-[var(--dalet-ivory)] hover:text-[var(--dalet-olive-950)] transition-colors cursor-pointer touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
            >
              <DaletIcon name="star" size={18} />
            </button>

            <button
              type="button"
              onClick={enterAnnotationMode}
              aria-pressed={annotationMode}
              aria-label="Abrir modo de anotações"
              title="Anotações — marcar e anotar no texto"
              className="inline-flex h-10 flex-1 max-w-[44px] items-center justify-center rounded-full text-[var(--dalet-ink-muted)] hover:bg-[var(--dalet-ivory)] hover:text-[var(--dalet-olive-950)] transition-colors cursor-pointer touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
            >
              <DaletIcon name="notes" size={18} />
            </button>

            <button
              type="button"
              onClick={() => {
                setTypographyOpen(false);
                setSettingsOpen(false);
                setBookSelectorOpen(false);
                setStudyPanelOpen(false);
                setVerseScopeOpen(false);
                setChapterSearchOpen(true);
              }}
              aria-expanded={chapterSearchOpen}
              aria-label="Pesquisar no capítulo ou nas Escrituras"
              title="Pesquisar"
              className={`inline-flex h-10 flex-1 max-w-[44px] items-center justify-center rounded-full transition-colors cursor-pointer touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)] ${
                chapterSearchOpen
                  ? 'bg-[var(--dalet-olive-900)] text-[var(--dalet-ivory)]'
                  : 'text-[var(--dalet-ink-muted)] hover:bg-[var(--dalet-ivory)] hover:text-[var(--dalet-olive-950)]'
              }`}
            >
              <DaletIcon name="search" size={18} />
            </button>

            <button
              type="button"
              onClick={() => onNavigateModule('descobrir')}
              aria-label="Abrir busca e Descobrir"
              title="Buscar na Bíblia e no acervo (Descobrir)"
              className="inline-flex h-10 flex-1 max-w-[44px] items-center justify-center rounded-full text-[var(--dalet-ink-muted)] hover:bg-[var(--dalet-ivory)] hover:text-[var(--dalet-olive-950)] transition-colors cursor-pointer touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
            >
              <DaletIcon name="compass" size={17} />
            </button>
            <button
              type="button"
              onClick={() => handleOpenStudyTool('biblia-interlinear')}
              aria-label="Abrir Bíblia Interlinear no original"
              title="Estudar este capítulo no original (Hebraico/Grego)"
              className="inline-flex h-10 flex-1 max-w-[44px] items-center justify-center rounded-full font-serif text-base font-semibold text-[var(--dalet-ink-muted)] hover:bg-[var(--dalet-ivory)] hover:text-[var(--dalet-olive-950)] transition-colors cursor-pointer touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
            >
              א
            </button>


            <button
              type="button"
              disabled={isAtBeginning}
              onClick={handlePreviousChapter}
              aria-label="Capítulo anterior"
              title="Capítulo anterior"
              className="inline-flex h-10 flex-1 max-w-[44px] items-center justify-center rounded-full text-[var(--dalet-olive-900)] hover:bg-[var(--dalet-ivory)] disabled:opacity-30 disabled:pointer-events-none transition-colors cursor-pointer touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
            >
              <DaletIcon name="chevron-left" size={19} />
            </button>

            <button
              type="button"
              disabled={isAtEnd}
              onClick={handleNextChapter}
              aria-label="Próximo capítulo"
              title="Próximo capítulo"
              className="inline-flex h-10 flex-1 max-w-[44px] items-center justify-center rounded-full text-[var(--dalet-olive-900)] hover:bg-[var(--dalet-ivory)] disabled:opacity-30 disabled:pointer-events-none transition-colors cursor-pointer touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
            >
              <DaletIcon name="chevron-right" size={19} />
            </button>

            <button
              type="button"
              onClick={handleToggleAudioFromHeader}
              disabled={loadingChapter || verses.length === 0}
              aria-pressed={audioOpen && audioStatus === 'playing'}
              aria-label={
                audioOpen && audioStatus === 'playing'
                  ? 'Pausar áudio do capítulo'
                  : 'Ouvir capítulo com a voz do aparelho'
              }
              title={
                audioOpen && audioStatus === 'playing'
                  ? 'Pausar áudio do capítulo'
                  : 'Ouvir capítulo'
              }
              className={`inline-flex h-10 flex-1 max-w-[44px] items-center justify-center rounded-full transition-colors cursor-pointer touch-manipulation disabled:opacity-35 disabled:pointer-events-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)] ${
                audioOpen
                  ? 'bg-[var(--dalet-olive-900)] text-[var(--dalet-ivory)]'
                  : 'text-[var(--dalet-ink-muted)] hover:bg-[var(--dalet-ivory)] hover:text-[var(--dalet-olive-950)]'
              }`}
            >
              <DaletIcon name="volume" size={18} />
            </button>

            <button
              type="button"
              onClick={() => {
                setSettingsOpen(false);
                setTypographyOpen((prev) => !prev);
              }}
              aria-expanded={typographyOpen}
              aria-label="Tamanho da fonte"
              title={`Tamanho da fonte (${fontSizePx}px)`}
              className={`inline-flex h-10 flex-1 max-w-[44px] items-center justify-center rounded-full text-sm font-serif font-bold tracking-tight transition-colors cursor-pointer touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)] ${
                typographyOpen
                  ? 'bg-[var(--dalet-olive-900)] text-[var(--dalet-ivory)]'
                  : 'text-[var(--dalet-olive-950)] hover:bg-[var(--dalet-ivory)]'
              }`}
            >
              Aa
            </button>
          </div>
        </section>

        {/* Popover compacto de Controle Tipográfico (Aa) */}
        {typographyOpen && (
          <div
            role="dialog"
            aria-label="Controle tipográfico Aa"
            className="absolute right-0 mt-1.5 z-30 w-64 max-w-[calc(100vw-2rem)] rounded-lg bg-[var(--dalet-surface)] border border-[var(--dalet-border-strong)] p-3.5 shadow-lg space-y-2.5"
          >
            <div className="flex items-center justify-between text-sm">
              <span className="font-medium text-[var(--dalet-olive-950)]">
                Tamanho da fonte
              </span>
              <span className="font-dalet-mono text-[var(--dalet-gold-700)] font-medium">
                {fontSizePx}px
              </span>
            </div>

            <div className="flex items-center justify-between gap-2 rounded-md bg-[var(--dalet-ivory)] border border-[var(--dalet-border)] p-1">
              <button
                type="button"
                onClick={() => updateFontSize(fontSizePx - 1)}
                disabled={fontSizePx <= MIN_FONT_SIZE}
                aria-label="Diminuir tamanho da fonte"
                title="Diminuir fonte"
                className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1 rounded text-sm font-medium text-[var(--dalet-olive-950)] hover:bg-[var(--dalet-surface)] disabled:opacity-40 cursor-pointer touch-manipulation"
              >
                <DaletIcon name="minus" size={15} />
                <span>A-</span>
              </button>

              <span className="font-dalet-mono text-sm text-[var(--dalet-ink-muted)] px-1">
                {fontSizePx}
              </span>

              <button
                type="button"
                onClick={() => updateFontSize(fontSizePx + 1)}
                disabled={fontSizePx >= MAX_FONT_SIZE}
                aria-label="Aumentar tamanho da fonte"
                title="Aumentar fonte"
                className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1 rounded text-sm font-medium text-[var(--dalet-olive-950)] hover:bg-[var(--dalet-surface)] disabled:opacity-40 cursor-pointer touch-manipulation"
              >
                <span>A+</span>
                <DaletIcon name="plus" size={15} />
              </button>
            </div>

            {/*
              Padrão 18px (pedido de Genildo): quem aumentou ou diminuiu
              volta ao padrão num toque. A escolha fica salva no
              aparelho junto da posição de leitura.
            */}
            <button
              type="button"
              onClick={() => updateFontSize(READER_DEFAULT_FONT_SIZE_PX)}
              disabled={fontSizePx === READER_DEFAULT_FONT_SIZE_PX}
              className="w-full min-h-[44px] rounded-md border border-[var(--dalet-border)] bg-[var(--dalet-surface)] px-3 py-2 text-sm font-medium text-[var(--dalet-olive-950)] hover:border-[var(--dalet-olive-700)] disabled:opacity-40 cursor-pointer touch-manipulation"
            >
              {fontSizePx === READER_DEFAULT_FONT_SIZE_PX
                ? `Padrão (${READER_DEFAULT_FONT_SIZE_PX}px)`
                : `Voltar ao padrão (${READER_DEFAULT_FONT_SIZE_PX}px)`}
            </button>

            <p className="text-xs text-[var(--dalet-ink-subtle)]">
              Vale para o texto dos versículos e fica salvo neste aparelho.
            </p>
          </div>
        )}

        {/* Popover compacto de Configurações de leitura */}
        {settingsOpen && (
          <div
            role="dialog"
            aria-label="Configurações de leitura"
            className="absolute right-2 sm:right-0 mt-1.5 z-30 w-64 rounded-lg bg-[var(--dalet-surface)] border border-[var(--dalet-border-strong)] p-3.5 shadow-lg space-y-3"
          >
            <div className="space-y-1.5">
              <label
                htmlFor="reader-verse-jump-select"
                className="block text-xs font-medium text-[var(--dalet-olive-950)]"
              >
                Ir para versículo ({verses.length} v.)
              </label>
              <select
                id="reader-verse-jump-select"
                value={selectedVerseNumber ?? focusedVerseNumber ?? ''}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  if (val) {
                    setSelectedVerseNumber(null);
                    setFocusedVerseNumber(val);
                    setSettingsOpen(false);
                    commitLocationAndHistory(currentBook, currentChapter, val);
                    const el = document.getElementById(`dalet-verse-${val}`);
                    el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                  }
                }}
                className="w-full min-h-[38px] rounded-md bg-[var(--dalet-ivory)] border border-[var(--dalet-border)] px-2.5 font-dalet-mono text-xs font-medium text-[var(--dalet-olive-950)] focus:outline-none focus:border-[var(--dalet-olive-700)] cursor-pointer"
              >
                <option value="">Escolher versículo…</option>
                {verses.map((v) => (
                  <option key={v.number} value={v.number}>
                    Versículo {v.number}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5 pt-2 border-t border-[var(--dalet-border)]">
              <p className="text-xs font-medium text-[var(--dalet-olive-950)]">
                Espaçamento de leitura
              </p>
              <div className="grid grid-cols-3 gap-1 rounded-md bg-[var(--dalet-ivory)] border border-[var(--dalet-border)] p-1">
                {(
                  [
                    { id: 'compacto', label: 'Compacto' },
                    { id: 'confortavel', label: 'Padrão' },
                    { id: 'amplo', label: 'Amplo' },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setLineDensity(opt.id)}
                    aria-pressed={lineDensity === opt.id}
                    className={`py-1.5 rounded text-[11px] font-medium transition-colors cursor-pointer ${
                      lineDensity === opt.id
                        ? 'bg-[var(--dalet-olive-900)] text-[var(--dalet-ivory)]'
                        : 'text-[var(--dalet-ink-muted)] hover:text-[var(--dalet-ink)]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <label className="flex items-center justify-between gap-2 text-xs text-[var(--dalet-ink)] cursor-pointer pt-1 border-t border-[var(--dalet-border)]">
              <span>Ícones de favorito/nota no texto</span>
              <input
                type="checkbox"
                checked={showInlineMarkers}
                onChange={(e) => setShowInlineMarkers(e.target.checked)}
                className="accent-[var(--dalet-olive-900)] cursor-pointer"
              />
            </label>

            <div className="space-y-1.5 pt-1 border-t border-[var(--dalet-border)]">
              <p className="text-xs font-medium text-[var(--dalet-olive-950)]">
                Aparência
              </p>
              <div
                role="group"
                aria-label="Tema do aplicativo"
                className="grid grid-cols-3 gap-1 rounded-md bg-[var(--dalet-ivory)] border border-[var(--dalet-border)] p-1"
              >
                {DALET_THEME_ORDER.map((themeOption) => (
                  <button
                    key={themeOption}
                    type="button"
                    onClick={() => setHomeTheme(themeOption)}
                    aria-pressed={homeTheme === themeOption}
                    className={`min-h-[44px] rounded px-1 text-[11px] font-medium transition-colors cursor-pointer touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)] ${
                      homeTheme === themeOption
                        ? 'bg-[var(--dalet-olive-900)] text-[var(--dalet-ivory)]'
                        : 'text-[var(--dalet-ink-muted)] hover:text-[var(--dalet-ink)]'
                    }`}
                  >
                    {DALET_THEME_LABELS[themeOption]}
                  </button>
                ))}
              </div>
              <p className="text-[11px] leading-snug text-[var(--dalet-ink-subtle)]">
                Linho é o tema pergaminho de leitura. Vale para todo o app
                e fica salvo neste aparelho.
              </p>
            </div>

            <div className="pt-1 border-t border-[var(--dalet-border)] flex items-center justify-between text-xs">
              <button
                type="button"
                onClick={() => openPanelTab('historico')}
                className="inline-flex items-center gap-1.5 text-[var(--dalet-olive-900)] hover:underline cursor-pointer"
              >
                <DaletIcon name="history" size={14} />
                <span>Histórico ({readingHistory.length})</span>
              </button>
              <span className="font-dalet-mono text-[11px] text-[var(--dalet-ink-subtle)]">
                {currentEdition.shortLabel}
                {chapterFromCache ? ' · cache' : ''}
              </span>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
