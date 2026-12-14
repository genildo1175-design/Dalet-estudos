/**
 * Cabeçalho do capítulo do Leitor (web e celular) com os popovers Aa e de configurações.
 *
 * Extraído de LeituraBiblicaModule.tsx em 12 dez 2026, sem mudar
 * comportamento: o módulo passou de ~145 KB e o envio ao GitHub pelo
 * conector tem limite de ~128 KB por chamada. Manter cada arquivo do
 * Leitor abaixo de ~90 KB para a publicação continuar funcionando.
 */
import {
  useEffect,
  useState,
  type Dispatch,
  type RefObject,
  type SetStateAction,
} from 'react';
import { DaletIcon } from '../../ui';
import type { BiblicalBook, ReaderVerse } from '../../data/biblicalBooks';
import {
  BIBLE_TRANSLATIONS,
  type BibleTranslationId,
  type BibleTranslationInfo,
} from '../../services/biblicalTextService';
import type { ChapterAudioStatus } from '../ChapterAudioBar';
import type { DaletHomeTheme } from '../../services/homeTheme';
import type { ReaderDisplayPrefs } from '../../services/readerDisplayPrefs';
import { DaletBottomSheet } from '../../ui/DaletBottomSheet';
import { DaletBackArrow } from '../../ui/DaletBackArrow';
import { ReaderReadingSettings } from './ReaderReadingSettings';
import type { DaletModuleId } from '../../types/navigation';
import {
  setReaderMusicPanelOpen,
  useReaderMusic,
} from '../../services/readerMusicService';

export interface ReaderChapterHeaderProps {
  annotationMode: boolean;
  audioOpen: boolean;
  audioStatus: ChapterAudioStatus;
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
  displayPrefs: ReaderDisplayPrefs;
  onChangeDisplayPrefs: (patch: Partial<ReaderDisplayPrefs>) => void;
  loadingChapter: boolean;
  /** Seta de retorno à página anterior. */
  onGoBack?: () => void;
  /** Chave de boca (celular): abre o menu com todas as ferramentas. */
  onOpenToolsMenu: () => void;
  /** Seta da fileira de ícones (celular): recolhe a barra fixa. */
  onCollapseHeader: () => void;
  /** Busca web: expande o menu lateral recolhido e foca o campo. */
  onFocusWebSearch: () => void;
  /** Pontinho na chave: há conteúdo extra para o versículo em foco. */
  toolsMenuHasExtra: boolean;
  /** Botão do original (א/α): interruptor da faixa interlinear. */
  interlinearOn: boolean;
  onToggleInterlinear: () => void;
  openBookSelector: () => void;
  openPanelTab: (tab: 'contexto' | 'salvos' | 'historico', options?: { focusNote?: boolean }) => void;
  selectedEditionId: BibleTranslationId;
  selectedVerseNumber: number | null;
  setBookSelectorOpen: Dispatch<SetStateAction<boolean>>;
  setChapterSearchOpen: Dispatch<SetStateAction<boolean>>;
  setFocusedVerseNumber: Dispatch<SetStateAction<number | null>>;
  setSelectedEditionId: Dispatch<SetStateAction<BibleTranslationId>>;
  setSelectedVerseNumber: Dispatch<SetStateAction<number | null>>;
  setSettingsOpen: Dispatch<SetStateAction<boolean>>;
  setStudyMode: Dispatch<SetStateAction<boolean>>;
  setStudyPanelOpen: Dispatch<SetStateAction<boolean>>;
  setTypographyOpen: Dispatch<SetStateAction<boolean>>;
  setVerseScopeOpen: Dispatch<SetStateAction<boolean>>;
  studyMode: boolean;
  setHomeTheme: (theme: DaletHomeTheme) => void;
  toolbarPopoversRef: RefObject<HTMLDivElement | null>;
  typographyOpen: boolean;
  updateFontSize: (nextSize: number) => void;
  verses: ReaderVerse[];
}

export function ReaderChapterHeader({
  annotationMode,
  audioOpen,
  audioStatus,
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
  displayPrefs,
  onChangeDisplayPrefs,
  loadingChapter,
  onGoBack,
  onOpenToolsMenu,
  onCollapseHeader,
  onFocusWebSearch,
  toolsMenuHasExtra,
  interlinearOn,
  onToggleInterlinear,
  openBookSelector,
  openPanelTab,
  selectedEditionId,
  selectedVerseNumber,
  setBookSelectorOpen,
  setChapterSearchOpen,
  setFocusedVerseNumber,
  setSelectedEditionId,
  setSelectedVerseNumber,
  setSettingsOpen,
  setStudyMode,
  setStudyPanelOpen,
  setTypographyOpen,
  setVerseScopeOpen,
  studyMode,
  setHomeTheme,
  toolbarPopoversRef,
  typographyOpen,
  updateFontSize,
  verses,
}: ReaderChapterHeaderProps) {
  // Menu Aa "LEITURA": cartão flutuante na web (lg+), folha subindo
  // de baixo para cima no celular — nunca painel de lado.
  const [isDesktop, setIsDesktop] = useState<boolean>(
    () =>
      typeof window !== 'undefined' &&
      window.matchMedia('(min-width: 1024px)').matches,
  );
  useEffect(() => {
    const query = window.matchMedia('(min-width: 1024px)');
    const onChange = () => setIsDesktop(query.matches);
    onChange();
    query.addEventListener('change', onChange);
    return () => query.removeEventListener('change', onChange);
  }, []);

  const readerMusic = useReaderMusic();
  const readingSettings = (
    <ReaderReadingSettings
      fontSizePx={fontSizePx}
      updateFontSize={updateFontSize}
      prefs={displayPrefs}
      onChangePrefs={onChangeDisplayPrefs}
      homeTheme={homeTheme}
      setHomeTheme={setHomeTheme}
    />
  );

  return (
    <>
      {/* Cabeçalho compacto de 2 linhas com todos os ícones alinhados lado a lado */}
      <div ref={toolbarPopoversRef} className="relative">
        {/* Cabeçalho do capítulo — só na versão web (lg+) */}
        <section
          aria-label="Cabeçalho do capítulo"
          className="hidden lg:flex flex-wrap items-start justify-between gap-x-5 gap-y-1.5"
        >
          <div className="flex min-w-0 items-start gap-2.5">
            {onGoBack && <DaletBackArrow onGoBack={onGoBack} className="mt-1" />}
          <div className="min-w-0">
            <p className="text-[10px] font-semibold uppercase leading-tight tracking-[0.18em] text-[var(--dalet-gold-700)]">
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
              className="mt-0 flex items-baseline gap-1.5 rounded-md text-left cursor-pointer hover:opacity-85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
            >
              <span className="font-dalet-display text-4xl font-semibold leading-none text-[var(--dalet-olive-950)]">
                {currentBook.name}
              </span>
              <span className="font-dalet-display text-4xl font-semibold leading-none text-[var(--dalet-gold-600)]">
                {currentChapter}
              </span>
              <DaletIcon
                name="chevron-down"
                size={20}
                className="self-center text-[var(--dalet-gold-700)]"
              />
            </button>
            <p className="mt-0.5 text-[13px] leading-tight text-[var(--dalet-ink-muted)]">
              {verses.length > 0 ? `${verses.length} versículos · ` : ''}
              {currentEdition.name}
            </p>
          </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 pt-0.5">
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
                className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[var(--dalet-olive-900)] hover:bg-[var(--dalet-ivory)] disabled:opacity-30 disabled:pointer-events-none cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
              >
                <DaletIcon name="chevron-left" size={18} />
              </button>
              <button
                type="button"
                disabled={isAtEnd}
                onClick={handleNextChapter}
                aria-label="Próximo capítulo"
                title="Próximo capítulo"
                className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[var(--dalet-olive-900)] hover:bg-[var(--dalet-ivory)] disabled:opacity-30 disabled:pointer-events-none cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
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
                className={`inline-flex h-8 w-8 items-center justify-center rounded-full cursor-pointer disabled:opacity-35 disabled:pointer-events-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)] ${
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
                onClick={() => setReaderMusicPanelOpen(true)}
                aria-haspopup="dialog"
                aria-expanded={readerMusic.panelOpen}
                aria-label="Música instrumental opcional da leitura"
                title="Música instrumental"
                className={`inline-flex h-8 w-8 items-center justify-center rounded-full cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)] ${
                  readerMusic.status === 'playing' || readerMusic.panelOpen
                    ? 'bg-[var(--dalet-olive-900)] text-[var(--dalet-ivory)]'
                    : 'text-[var(--dalet-ink-muted)] hover:bg-[var(--dalet-ivory)] hover:text-[var(--dalet-olive-950)]'
                }`}
              >
                <DaletIcon name="music" size={16} />
              </button>
              <button
                type="button"
                onClick={() => {
                  setSettingsOpen(false);
                  setTypographyOpen((prev) => !prev);
                }}
                aria-expanded={typographyOpen}
                aria-label="Leitura — tamanho da letra e aparência"
                title={`Leitura · letra ${fontSizePx}px`}
                className={`inline-flex h-8 w-8 items-center justify-center rounded-full text-sm font-serif font-bold cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)] ${
                  typographyOpen
                    ? 'bg-[var(--dalet-olive-900)] text-[var(--dalet-ivory)]'
                    : 'text-[var(--dalet-olive-950)] hover:bg-[var(--dalet-ivory)]'
                }`}
              >
                Aa
              </button>
              <button
                type="button"
                onClick={onToggleInterlinear}
                aria-pressed={interlinearOn}
                aria-label={
                  interlinearOn
                    ? 'Desligar o original embaixo de cada versículo'
                    : 'Ligar o original embaixo de cada versículo, com transliteração e significado em português'
                }
                title={
                  interlinearOn
                    ? 'Original ligado — toque para voltar ao texto limpo'
                    : `Original (${currentBook.testament === 'NT' ? 'grego' : 'hebraico'}) embaixo de cada versículo`
                }
                className={`inline-flex h-8 w-8 items-center justify-center rounded-full font-serif text-base font-semibold cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)] ${
                  interlinearOn
                    ? 'bg-[var(--dalet-olive-900)] text-[var(--dalet-ivory)]'
                    : 'text-[var(--dalet-ink-muted)] hover:bg-[var(--dalet-ivory)] hover:text-[var(--dalet-olive-950)]'
                }`}
              >
                {currentBook.testament === 'NT' ? 'α' : 'א'}
              </button>
              <button
                type="button"
                onClick={enterAnnotationMode}
                aria-pressed={annotationMode}
                aria-label="Abrir modo de anotações"
                title="Anotações — marcar e anotar no texto"
                className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[var(--dalet-ink-muted)] hover:bg-[var(--dalet-ivory)] hover:text-[var(--dalet-olive-950)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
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
                className="h-8 rounded-full bg-transparent px-1.5 text-xs font-bold text-[var(--dalet-olive-950)] hover:bg-[var(--dalet-ivory)] focus:outline-none cursor-pointer"
              >
                {BIBLE_TRANSLATIONS.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.shortLabel}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={onFocusWebSearch}
                aria-label="Buscar na Bíblia"
                title="Buscar na Bíblia (Ctrl K)"
                className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[var(--dalet-ink-muted)] hover:bg-[var(--dalet-ivory)] hover:text-[var(--dalet-olive-950)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
              >
                <DaletIcon name="search" size={16} />
              </button>
              <button
                type="button"
                onClick={() => handleShare()}
                aria-label="Compartilhar capítulo"
                title="Compartilhar capítulo"
                className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[var(--dalet-ink-muted)] hover:bg-[var(--dalet-ivory)] hover:text-[var(--dalet-olive-950)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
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
          className="lg:hidden"
        >
          {/* Topo mobile no espírito do print de Genildo (13 dez
              2026): livro/capítulo grande à esquerda; à direita as
              pílulas do original e da versão e a CHAVE DE BOCA, que
              guarda todas as ferramentas de estudo. Sem hambúrguer
              na tela do texto e sem sino fingido (sem avisos reais). */}
          <div className="flex items-start justify-between gap-2">
            {onGoBack && <DaletBackArrow onGoBack={onGoBack} />}
            <button
              type="button"
              onClick={openBookSelector}
              aria-label={`Selecionar livro e capítulo — atual: ${currentBook.name} ${currentChapter}. Toque para ver os 66 livros`}
              aria-haspopup="dialog"
              className="min-h-[40px] min-w-0 flex-1 text-left rounded-md py-0 pr-1 hover:opacity-85 transition-opacity cursor-pointer touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
            >
              <span className="flex items-baseline gap-1 font-dalet-display text-[22px] font-semibold leading-none text-[var(--dalet-olive-950)]">
                <span className="break-words">
                  {currentBook.name} {currentChapter}
                </span>
                <DaletIcon
                  name="chevron-down"
                  size={16}
                  className="self-center text-[var(--dalet-gold-700)] shrink-0"
                />
              </span>
              <span className="mt-0.5 block truncate text-[11px] leading-tight text-[var(--dalet-ink-muted)]">
                {currentEdition.shortLabel}
                {verses.length > 0 ? ` · ${verses.length} versículos` : ''}
              </span>
            </button>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={onToggleInterlinear}
                aria-pressed={interlinearOn}
                aria-label={
                  interlinearOn
                    ? 'Desligar o original embaixo de cada versículo'
                    : 'Ligar o original embaixo de cada versículo, com transliteração e significado em português'
                }
                title={
                  interlinearOn
                    ? 'Original ligado — toque para voltar ao texto limpo'
                    : `Original (${currentBook.testament === 'NT' ? 'grego' : 'hebraico'}) embaixo de cada versículo`
                }
                className={`inline-flex h-9 min-w-10 items-center justify-center rounded-full border px-2.5 font-serif text-lg font-semibold transition-colors cursor-pointer touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)] ${
                  interlinearOn
                    ? 'border-[var(--dalet-olive-900)] bg-[var(--dalet-olive-900)] text-[var(--dalet-ivory)]'
                    : 'border-[var(--dalet-border-strong)] bg-[var(--dalet-surface)] text-[var(--dalet-olive-950)] hover:border-[var(--dalet-gold-600)]'
                }`}
              >
                {currentBook.testament === 'NT' ? 'α' : 'א'}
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
                className="h-9 rounded-full border border-[var(--dalet-border-strong)] bg-[var(--dalet-surface)] px-2.5 text-[13px] font-bold text-[var(--dalet-olive-950)] hover:border-[var(--dalet-gold-600)] focus:outline-none focus:border-[var(--dalet-olive-700)] cursor-pointer"
              >
                {BIBLE_TRANSLATIONS.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.shortLabel}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={onOpenToolsMenu}
                aria-haspopup="dialog"
                aria-label="Ferramentas de estudo — Palavra, Chave Exegética, Original, Comparar, Comentários e mais"
                title="Ferramentas de estudo"
                className="relative inline-flex h-10 w-10 items-center justify-center rounded-full text-[var(--dalet-olive-950)] hover:bg-[var(--dalet-ivory)] transition-colors cursor-pointer touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
              >
                <DaletIcon name="wrench" size={20} />
                {toolsMenuHasExtra && (
                  <span
                    aria-hidden="true"
                    className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-[var(--dalet-gold-600)] ring-2 ring-[var(--dalet-ivory)]"
                  />
                )}
              </button>
            </div>
          </div>

          {/* Fileira de ícones: favoritos, anotar, busca, capítulos,
              áudio e Aa — ações reais do Dalet. */}
          <div className="flex items-center justify-between gap-0.5">
            <button
              type="button"
              onClick={() => openPanelTab('salvos')}
              aria-label="Favoritos e versículos salvos"
              title="Favoritos e salvos"
              className="inline-flex h-10 flex-1 max-w-[48px] items-center justify-center rounded-full text-[var(--dalet-ink-muted)] hover:bg-[var(--dalet-ivory)] hover:text-[var(--dalet-olive-950)] transition-colors cursor-pointer touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
            >
              <DaletIcon name="star" size={20} />
            </button>
            <button
              type="button"
              onClick={enterAnnotationMode}
              aria-pressed={annotationMode}
              aria-label="Abrir modo de anotações"
              title="Anotações — marcar e anotar no texto"
              className="inline-flex h-10 flex-1 max-w-[48px] items-center justify-center rounded-full text-[var(--dalet-ink-muted)] hover:bg-[var(--dalet-ivory)] hover:text-[var(--dalet-olive-950)] transition-colors cursor-pointer touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
            >
              <DaletIcon name="pencil" size={20} />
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
              className={`inline-flex h-10 flex-1 max-w-[48px] items-center justify-center rounded-full transition-colors cursor-pointer touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)] ${
                chapterSearchOpen
                  ? 'bg-[var(--dalet-olive-900)] text-[var(--dalet-ivory)]'
                  : 'text-[var(--dalet-ink-muted)] hover:bg-[var(--dalet-ivory)] hover:text-[var(--dalet-olive-950)]'
              }`}
            >
              <DaletIcon name="search" size={20} />
            </button>
            <button
              type="button"
              disabled={isAtBeginning}
              onClick={handlePreviousChapter}
              aria-label="Capítulo anterior"
              title="Capítulo anterior"
              className="inline-flex h-10 flex-1 max-w-[48px] items-center justify-center rounded-full text-[var(--dalet-olive-900)] hover:bg-[var(--dalet-ivory)] disabled:opacity-30 disabled:pointer-events-none transition-colors cursor-pointer touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
            >
              <DaletIcon name="chevron-left" size={21} />
            </button>
            <button
              type="button"
              disabled={isAtEnd}
              onClick={handleNextChapter}
              aria-label="Próximo capítulo"
              title="Próximo capítulo"
              className="inline-flex h-10 flex-1 max-w-[48px] items-center justify-center rounded-full text-[var(--dalet-olive-900)] hover:bg-[var(--dalet-ivory)] disabled:opacity-30 disabled:pointer-events-none transition-colors cursor-pointer touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
            >
              <DaletIcon name="chevron-right" size={21} />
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
                  ? 'Pausar narração do capítulo'
                  : 'Ouvir capítulo — abre a narração'
              }
              className={`inline-flex h-10 flex-1 max-w-[48px] items-center justify-center rounded-full transition-colors cursor-pointer touch-manipulation disabled:opacity-35 disabled:pointer-events-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)] ${
                audioOpen
                  ? 'bg-[var(--dalet-olive-900)] text-[var(--dalet-ivory)]'
                  : 'text-[var(--dalet-ink-muted)] hover:bg-[var(--dalet-ivory)] hover:text-[var(--dalet-olive-950)]'
              }`}
            >
              <DaletIcon name="headphones" size={20} />
            </button>
            <button
              type="button"
              onClick={() => {
                setSettingsOpen(false);
                setTypographyOpen((prev) => !prev);
              }}
              aria-expanded={typographyOpen}
              aria-label="Leitura — tamanho da letra e aparência"
              title={`Leitura · letra ${fontSizePx}px`}
              className={`inline-flex h-10 flex-1 max-w-[48px] items-center justify-center rounded-full text-base font-serif font-bold tracking-tight transition-colors cursor-pointer touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)] ${
                typographyOpen
                  ? 'bg-[var(--dalet-olive-900)] text-[var(--dalet-ivory)]'
                  : 'text-[var(--dalet-olive-950)] hover:bg-[var(--dalet-ivory)]'
              }`}
            >
              Aa
            </button>
            {/* Recolher a barra fixa: no celular a seta mora na
                fileira de ícones, para o título ficar encostado no
                topo sem faixa reservada acima dele (13 dez 2026).
                Recolhido, a faixa fina mostra livro/capítulo e a
                seta de expandir. */}
            <button
              type="button"
              onClick={onCollapseHeader}
              aria-expanded="true"
              aria-controls="dalet-reader-fixed-header"
              aria-label="Recolher cabeçalho e cartões — ler só o texto"
              title="Recolher cabeçalho"
              className="inline-flex h-10 flex-1 max-w-[48px] items-center justify-center rounded-full text-[var(--dalet-ink-muted)] hover:bg-[var(--dalet-ivory)] hover:text-[var(--dalet-olive-950)] transition-colors cursor-pointer touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
            >
              <DaletIcon name="chevron-up" size={21} />
            </button>
          </div>
        </section>

        {/* Menu Aa "LEITURA": cartão flutuante na web, folha de
            baixo para cima no celular. */}
        {typographyOpen && isDesktop && (
          <div
            role="dialog"
            aria-label="Leitura — tamanho da letra e aparência"
            className="absolute right-0 mt-1.5 z-30 w-[26rem] max-w-[calc(100vw-2rem)] rounded-2xl bg-[var(--dalet-surface)] border border-[var(--dalet-border-strong)] px-5 py-4 shadow-xl"
          >
            {readingSettings}
          </div>
        )}
        {!isDesktop && (
          <DaletBottomSheet
            isOpen={typographyOpen}
            onClose={() => setTypographyOpen(false)}
            ariaLabel="Leitura — tamanho da letra e aparência"
            size="sm"
          >
            {readingSettings}
          </DaletBottomSheet>
        )}

      </div>
    </>
  );
}
