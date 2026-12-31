/**
 * Cabeçalho do capítulo do Leitor (web e celular) com os popovers Aa e de configurações.
 *
 * Extraído de LeituraBiblicaModule.tsx em 12 dez 2026, sem mudar
 * comportamento: o módulo passou de ~145 KB e o envio ao GitHub pelo
 * conector tem limite de ~128 KB por chamada. Manter cada arquivo do
 * Leitor abaixo de ~90 KB para a publicação continuar funcionando.
 */
import {
  lazy,
  Suspense,
  type Dispatch,
  type RefObject,
  type SetStateAction,
} from 'react';
import { DaletIcon } from '../../ui';
import {
  BIBLICAL_BOOKS,
  type BiblicalBook,
  type ReaderVerse,
} from '../../data/biblicalBooks';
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
  MusicStatusButton,
  NarrationStatusButton,
} from '../PlaybackStatusIcons';
import type { WorkspaceConfig } from '../../workspace/workspaceTipos';

// Menu de layouts do Workspace preguiçoso: só no Estudo ligado;
// o Leitor simples nunca o baixa (lote 3 do Modo Simples).
const WorkspaceLayoutMenu = lazy(() =>
  import('../../workspace/WorkspaceLayoutMenu').then((m) => ({
    default: m.WorkspaceLayoutMenu,
  })),
);

export interface ReaderChapterHeaderProps {
  annotationMode: boolean;
  /** Sessão de narração ativa, mesmo com a barra escondida. */
  audioOpen: boolean;
  audioBarVisible: boolean;
  audioStatus: ChapterAudioStatus;
  palavraNaBibliaOpen: boolean;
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
  /** Lupa do Leitor: abre a concordância da palavra (celular e web). */
  onOpenPalavraNaBiblia: () => void;
  /** Pontinho na chave: há conteúdo extra para o versículo em foco. */
  toolsMenuHasExtra: boolean;
  /** Botão do original (א/α): interruptor da faixa interlinear. */
  interlinearOn: boolean;
  onToggleInterlinear: () => void;
  openBookSelector: () => void;
  selectedEditionId: BibleTranslationId;
  selectedVerseNumber: number | null;
  setBookSelectorOpen: Dispatch<SetStateAction<boolean>>;
  setFocusedVerseNumber: Dispatch<SetStateAction<number | null>>;
  setSelectedEditionId: Dispatch<SetStateAction<BibleTranslationId>>;
  setSelectedVerseNumber: Dispatch<SetStateAction<number | null>>;
  setSettingsOpen: Dispatch<SetStateAction<boolean>>;
  setStudyMode: Dispatch<SetStateAction<boolean>>;
  /** Configuração do Ambiente de Estudo (ícone na top bar, só ligado). */
  workspaceConfig: WorkspaceConfig;
  onWorkspaceConfigChange: (config: WorkspaceConfig) => void;
  setStudyPanelOpen: Dispatch<SetStateAction<boolean>>;
  setTypographyOpen: Dispatch<SetStateAction<boolean>>;
  setVerseScopeOpen: Dispatch<SetStateAction<boolean>>;
  studyMode: boolean;
  /** Tela limpa (30 dez 2026): faixa fina só com o necessário. */
  telaLimpa?: boolean;
  onToggleTelaLimpa?: () => void;
  /** Modo Simples (lote 3): sem interruptor, interlinear nem chave de boca. */
  modoSimples?: boolean;
  setHomeTheme: (theme: DaletHomeTheme) => void;
  toolbarPopoversRef: RefObject<HTMLDivElement | null>;
  typographyOpen: boolean;
  updateFontSize: (nextSize: number) => void;
  verses: ReaderVerse[];
}

export function ReaderChapterHeader({
  annotationMode,
  audioOpen,
  audioBarVisible,
  audioStatus,
  palavraNaBibliaOpen,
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
  onOpenPalavraNaBiblia,
  toolsMenuHasExtra,
  interlinearOn,
  onToggleInterlinear,
  openBookSelector,
  selectedEditionId,
  selectedVerseNumber,
  setBookSelectorOpen,
  setFocusedVerseNumber,
  setSelectedEditionId,
  setSelectedVerseNumber,
  setSettingsOpen,
  setStudyMode,
  workspaceConfig,
  onWorkspaceConfigChange,
  setStudyPanelOpen,
  setTypographyOpen,
  setVerseScopeOpen,
  studyMode,
  telaLimpa = false,
  onToggleTelaLimpa,
  modoSimples = false,
  setHomeTheme,
  toolbarPopoversRef,
  typographyOpen,
  updateFontSize,
  verses,
}: ReaderChapterHeaderProps) {
  // Menu Aa "LEITURA": janela da casca comum, como os outros
  // painéis (17 dez 2026, pedido de Genildo) — flutuante arrastável,
  // gaveta ou tela cheia no computador, folha no celular, com cor
  // de fundo própria ("leitura-aa") salva no aparelho.
  // Versículo do ponto dourado da chave de boca: o mesmo contexto
  // que o módulo usa para decidir o conteúdo extra (selecionado,
  // em foco ou o primeiro do capítulo).
  const versiculoContexto =
    selectedVerseNumber ?? focusedVerseNumber ?? verses[0]?.number ?? null;
  const readingSettings = (
    <ReaderReadingSettings
      fontSizePx={fontSizePx}
      updateFontSize={updateFontSize}
      prefs={displayPrefs}
      onChangePrefs={onChangeDisplayPrefs}
      homeTheme={homeTheme}
      setHomeTheme={setHomeTheme}
      modoSimples={modoSimples}
    />
  );


  // Tela limpa (30 dez 2026, pedido de Genildo): some o cabeçalho
  // inteiro e fica uma faixa fina só com o necessário para ler —
  // voltar, livro/capítulo, capítulo anterior/próximo, busca,
  // áudio, Aa e sair da tela limpa. A barra inferior e a lateral
  // somem na casca/módulo; a divisão e os painéis continuam.
  if (telaLimpa) {
    return (
      <>
        <div ref={toolbarPopoversRef} className="relative">
          <section
            aria-label="Tela limpa — controles necessários da leitura"
            className="flex min-h-[44px] items-center gap-1"
          >
            {onGoBack && <DaletBackArrow onGoBack={onGoBack} dark />}
            <button
              type="button"
              onClick={openBookSelector}
              aria-label={`Selecionar livro e capítulo — atual: ${currentBook.name} ${currentChapter}`}
              aria-haspopup="dialog"
              title="Selecionar livro e capítulo"
              className="flex min-h-[44px] min-w-0 flex-1 items-center gap-1.5 rounded-md px-1 text-left cursor-pointer touch-manipulation hover:opacity-85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
            >
              <span className="min-w-0 truncate font-dalet-display text-lg font-semibold leading-none text-[var(--dalet-olive-950)]">
                {currentBook.name}
              </span>
              <span className="font-dalet-display text-lg font-semibold leading-none text-[var(--dalet-gold-600)]">
                {currentChapter}
              </span>
              <DaletIcon
                name="chevron-down"
                size={16}
                className="shrink-0 text-[var(--dalet-gold-700)]"
              />
            </button>
            <button
              type="button"
              disabled={isAtBeginning}
              onClick={handlePreviousChapter}
              aria-label="Capítulo anterior"
              title="Capítulo anterior"
              className="inline-flex h-[44px] w-[40px] shrink-0 items-center justify-center rounded-full text-[var(--dalet-olive-900)] hover:bg-[var(--dalet-ivory)] disabled:opacity-30 disabled:pointer-events-none cursor-pointer touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
            >
              <DaletIcon name="chevron-left" size={20} />
            </button>
            <button
              type="button"
              disabled={isAtEnd}
              onClick={handleNextChapter}
              aria-label="Próximo capítulo"
              title="Próximo capítulo"
              className="inline-flex h-[44px] w-[40px] shrink-0 items-center justify-center rounded-full text-[var(--dalet-olive-900)] hover:bg-[var(--dalet-ivory)] disabled:opacity-30 disabled:pointer-events-none cursor-pointer touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
            >
              <DaletIcon name="chevron-right" size={20} />
            </button>
            <button
              type="button"
              onClick={onOpenPalavraNaBiblia}
              aria-expanded={palavraNaBibliaOpen}
              aria-label={
                modoSimples
                  ? 'Buscar referência ou palavra na Bíblia'
                  : 'Palavra na Bíblia — onde a palavra aparece nos 66 livros'
              }
              title={modoSimples ? 'Buscar na Bíblia' : 'Palavra na Bíblia'}
              className="inline-flex h-[44px] w-[44px] shrink-0 items-center justify-center rounded-full text-[var(--dalet-ink-muted)] hover:bg-[var(--dalet-ivory)] hover:text-[var(--dalet-olive-950)] cursor-pointer touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
            >
              <DaletIcon name="search" size={20} />
            </button>
            <NarrationStatusButton
              active={audioOpen}
              status={audioStatus}
              barVisible={audioBarVisible}
              onPress={handleToggleAudioFromHeader}
              showWhenIdle
              startDisabled={loadingChapter || verses.length === 0}
              iconSize={20}
              className="h-[44px] w-[44px] shrink-0"
            />
            <button
              type="button"
              onClick={() => {
                setSettingsOpen(false);
                setTypographyOpen((prev) => !prev);
              }}
              aria-expanded={typographyOpen}
              aria-label="Leitura — tamanho da letra e aparência"
              title={`Leitura · letra ${fontSizePx}px`}
              className={`inline-flex h-[44px] w-[44px] shrink-0 items-center justify-center rounded-full text-[17px] font-serif font-bold leading-none cursor-pointer touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)] ${
                typographyOpen
                  ? 'bg-[var(--dalet-olive-900)] text-[var(--dalet-ivory)]'
                  : 'text-[var(--dalet-olive-950)] hover:bg-[var(--dalet-ivory)]'
              }`}
            >
              Aa
            </button>
            <button
              type="button"
              onClick={onToggleTelaLimpa}
              aria-pressed="true"
              aria-label="Sair da tela limpa — mostrar os menus"
              title="Sair da tela limpa"
              className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-full bg-[var(--dalet-olive-900)] px-3 text-sm font-semibold text-[var(--dalet-ivory)] cursor-pointer touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
            >
              <DaletIcon name="fullscreen" size={16} />
              <span className="hidden sm:inline">Sair</span>
            </button>
          </section>
          <DaletBottomSheet
            isOpen={typographyOpen}
            onClose={() => setTypographyOpen(false)}
            title="Leitura"
            ariaLabel="Leitura — tamanho da letra e aparência"
            panelColorId="leitura-aa"
            size="md"
          >
            {readingSettings}
          </DaletBottomSheet>
        </div>
      </>
    );
  }

  return (
    <>
      {/* Web: título à esquerda e todas as ferramentas na mesma
          linha, ao lado do nome do livro (pedido de Genildo, 14 dez
          2026). A faixa fixa alargou para até 1120px no módulo e é
          o contêiner: abaixo de ~980px de faixa compacta (sem o
          texto "Modo Estudo", subtítulo curto, título um degrau
          menor) e, quando nem compacto cabe (~800px), o conjunto
          das ferramentas desce inteiro para a segunda linha, como
          antes — sem truncar o título nem encolher toques. */}
      <div ref={toolbarPopoversRef} className="relative">
        {/* Cabeçalho do capítulo — só na versão web (lg+) */}
        <section
          aria-label="Cabeçalho do capítulo"
          className="hidden lg:flex flex-wrap items-center justify-between gap-x-5 gap-y-1.5 @max-[979px]:gap-x-3"
        >
          <div className="flex min-w-0 max-w-full shrink-0 items-center gap-2.5 @max-[979px]:gap-2">
            {onGoBack && <DaletBackArrow onGoBack={onGoBack} dark />}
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
              <span className="font-dalet-display text-4xl font-semibold leading-none text-[var(--dalet-olive-950)] @max-[979px]:text-3xl">
                {currentBook.name}
              </span>
              <span className="font-dalet-display text-4xl font-semibold leading-none text-[var(--dalet-gold-600)] @max-[979px]:text-3xl">
                {currentChapter}
              </span>
              <DaletIcon
                name="chevron-down"
                size={20}
                className="self-center text-[var(--dalet-gold-700)]"
              />
            </button>
            {/* Sem subtítulo debaixo do título (17 dez 2026,
                prints de Genildo): a versão já está no controle
                ARC/CVC e a contagem de versículos continua no
                painel de contexto ("Capítulo em foco"). */}
          </div>
          </div>

          <div className="flex max-w-full shrink-0 flex-wrap items-center gap-2.5 @max-[979px]:gap-2">
            {!modoSimples && (
            <button
              type="button"
              role="switch"
              aria-checked={studyMode}
              aria-label="Modo Estudo"
              onClick={() => setStudyMode((prev) => !prev)}
              title="Ambiente de estudo com painéis lado a lado"
              className="flex items-center gap-2.5 rounded-full border border-[var(--dalet-border)] bg-[var(--dalet-surface)] py-1.5 pl-1.5 pr-4 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)] @max-[979px]:pr-1.5"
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
                  className={`absolute top-0.5 h-5 w-5 rounded-full shadow transition-all ${
                    studyMode
                      ? 'left-[22px] bg-[#24301D]'
                      : 'left-0.5 bg-white'
                  }`}
                />
              </span>
              <span className="text-sm font-medium text-[var(--dalet-olive-950)] @max-[979px]:hidden">
                Modo Estudo
              </span>
            </button>
            )}

            {/* Ambiente de Estudo: ícone na top bar, só com o Modo
                Estudo ligado (15 dez 2026). Abre a escolha de
                modelo de painéis e "Palavras ligadas" e recolhe ao
                escolher, sem ocupar a área de trabalho. */}
            {studyMode && (
              <Suspense fallback={null}>
              <WorkspaceLayoutMenu
                config={workspaceConfig}
                onConfigChange={onWorkspaceConfigChange}
                primaryReference={{
                  bookId: currentBook.id,
                  chapter: currentChapter,
                  verse: selectedVerseNumber ?? focusedVerseNumber,
                  translationId: selectedEditionId,
                }}
                onJumpPrimary={(reference) => {
                  const book = BIBLICAL_BOOKS.find(
                    (entry) => entry.id === reference.bookId,
                  );
                  if (book) {
                    commitLocationAndHistory(
                      book,
                      reference.chapter,
                      reference.verse,
                      reference.translationId === 'CVC'
                        ? 'CVC'
                        : 'ARC',
                    );
                  }
                }}
              />
              </Suspense>
            )}

            <div className="flex items-center">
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

            <div className="flex max-w-full flex-wrap items-center justify-center gap-0.5">
              {/* Sem narração, play como sempre; com sessão ativa,
                  fones que só mostram/escondem a barra. A nota abre
                  o painel sem sessão e, com sessão, mostra/esconde
                  a barra da música (14 dez 2026). */}
              <NarrationStatusButton
                active={audioOpen}
                status={audioStatus}
                barVisible={audioBarVisible}
                onPress={handleToggleAudioFromHeader}
                idleIcon="play"
                showWhenIdle
                startDisabled={loadingChapter || verses.length === 0}
                iconSize={16}
                className="h-8 w-8 shrink-0"
              />
              <MusicStatusButton
                openPanelWhenIdle
                iconSize={16}
                className="h-8 w-8 shrink-0"
              />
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
              {!modoSimples && (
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
              )}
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
                onClick={onOpenPalavraNaBiblia}
                aria-expanded={palavraNaBibliaOpen}
                aria-label={
                  modoSimples
                    ? 'Buscar referência ou palavra na Bíblia'
                    : 'Palavra na Bíblia — onde a palavra aparece nos 66 livros'
                }
                title={modoSimples ? 'Buscar na Bíblia' : 'Palavra na Bíblia (Ctrl K)'}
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

            <button
              type="button"
              onClick={onToggleTelaLimpa}
              aria-pressed={telaLimpa}
              aria-label="Tela limpa — esconder os menus e ler só o texto"
              title="Tela limpa"
              className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-full border border-[var(--dalet-border)] bg-[var(--dalet-surface)] px-3 text-sm font-semibold text-[var(--dalet-olive-950)] hover:bg-[var(--dalet-ivory)] transition-colors cursor-pointer touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
            >
              <DaletIcon name="fullscreen" size={16} />
              Tela limpa
            </button>
            {/* Recolher o cabeçalho no computador: dentro da grade,
                no fim da fileira de ferramentas e no mesmo centro
                dos vizinhos (17 dez 2026, verificação visual: antes
                ele flutuava absoluto fora da coluna, estourando por
                cima e pela direita). Em Workspace estreito a
                fileira quebra e ele desce junto, sem sair da tela. */}
            <button
              type="button"
              onClick={onCollapseHeader}
              aria-expanded="true"
              aria-controls="dalet-reader-fixed-header"
              aria-label="Recolher cabeçalho — ler só o texto"
              title="Recolher cabeçalho"
              className="inline-flex h-[44px] w-[44px] shrink-0 items-center justify-center rounded-full border border-[var(--dalet-border)] bg-[var(--dalet-surface)] text-[var(--dalet-ink-muted)] hover:bg-[var(--dalet-ivory)] hover:text-[var(--dalet-olive-950)] transition-colors cursor-pointer touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
            >
              <DaletIcon name="chevron-up" size={20} />
            </button>
          </div>
        </section>

        <section
          aria-label="Controles do Leitor Bíblico"
          className="lg:hidden"
        >
          {/* Barra superior no celular em DUAS fileiras de 44px
              (print de Genildo, 17 dez 2026 às 23:11, Gênesis 1):
              as três fileiras da organização anterior comiam espaço
              demais do texto. Agora: fileira 1 = voltar, título
              (encolhe e trunca, nunca empurra ícone), nota da
              música, capítulo anterior/próximo e chave de boca;
              fileira 2 = original, versão e as ferramentas
              (anotar, busca, áudio, Aa, recolher) distribuídas por
              igual, primeira e última encostadas nas margens.
              A nota da música mora na fileira 1 nos dois modos: no
              Simples ela sempre aparece e abre o painel; no Estudo
              só aparece com sessão ativa, encolhendo o título, sem
              criar terceira fileira nem sobrepor (começar a música
              no Estudo continua pela chave de boca). Sem balões,
              sem subtítulo "ARC · N versículos" e sem estrela,
              como na simplificação das 22:27. Em tela estreita as
              células da fileira 2 encolhem por igual (altura de
              toque de 44px mantida), sem rolagem horizontal. */}
          <div className="flex min-h-[44px] items-center gap-1">
            {onGoBack && <DaletBackArrow onGoBack={onGoBack} dark />}
            <button
              type="button"
              onClick={openBookSelector}
              aria-label={`Selecionar livro e capítulo — atual: ${currentBook.name} ${currentChapter}. Toque para ver os 66 livros`}
              aria-haspopup="dialog"
              title="Selecionar livro e capítulo"
              className="flex min-h-[44px] min-w-0 flex-1 flex-col justify-center text-left rounded-md hover:opacity-85 transition-opacity cursor-pointer touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
            >
              <span className="flex items-center gap-1 font-dalet-display text-[21px] font-semibold leading-[24px] text-[var(--dalet-olive-950)]">
                <span className="min-w-0 truncate whitespace-nowrap">
                  {currentBook.name} {currentChapter}
                </span>
                <DaletIcon
                  name="chevron-down"
                  size={16}
                  className="shrink-0 text-[var(--dalet-gold-700)]"
                />
              </span>
            </button>

            <MusicStatusButton
              openPanelWhenIdle={modoSimples}
              iconSize={20}
              className="h-[44px] w-[44px] shrink-0"
            />

            <div className="flex h-[44px] shrink-0 items-center">
              <button
                type="button"
                disabled={isAtBeginning}
                onClick={handlePreviousChapter}
                aria-label="Capítulo anterior"
                title="Capítulo anterior"
                className="inline-flex h-[44px] w-[40px] shrink-0 items-center justify-center rounded-full text-[var(--dalet-olive-900)] hover:bg-[var(--dalet-ivory)] disabled:opacity-30 disabled:pointer-events-none transition-colors cursor-pointer touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
              >
                <DaletIcon name="chevron-left" size={20} />
              </button>
              <button
                type="button"
                disabled={isAtEnd}
                onClick={handleNextChapter}
                aria-label="Próximo capítulo"
                title="Próximo capítulo"
                className="inline-flex h-[44px] w-[40px] shrink-0 items-center justify-center rounded-full text-[var(--dalet-olive-900)] hover:bg-[var(--dalet-ivory)] disabled:opacity-30 disabled:pointer-events-none transition-colors cursor-pointer touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
              >
                <DaletIcon name="chevron-right" size={20} />
              </button>
            </div>

            {!modoSimples && (
            <button
              type="button"
              onClick={onOpenToolsMenu}
              aria-haspopup="dialog"
              aria-label={
                toolsMenuHasExtra
                  ? `Ferramentas de estudo — há conteúdo extra para ${currentBook.name} ${currentChapter}:${versiculoContexto ?? 1} (ponto dourado). Palavra, Chave Exegética, Original, Comparar, Comentários e mais`
                  : 'Ferramentas de estudo — Palavra, Chave Exegética, Original, Comparar, Comentários e mais'
              }
              title={
                toolsMenuHasExtra
                  ? `Ferramentas de estudo · ponto dourado: conteúdo extra para ${currentBook.name} ${currentChapter}:${versiculoContexto ?? 1}`
                  : 'Ferramentas de estudo'
              }
              className="relative inline-flex h-[44px] w-[44px] shrink-0 items-center justify-center rounded-full text-[var(--dalet-olive-950)] hover:bg-[var(--dalet-ivory)] transition-colors cursor-pointer touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
            >
              <DaletIcon name="wrench" size={20} />
              {toolsMenuHasExtra && (
                <span
                  aria-hidden="true"
                  className="absolute right-[6px] top-[6px] h-[8px] w-[8px] rounded-full bg-[var(--dalet-gold-600)] ring-2 ring-[var(--dalet-ivory)]"
                />
              )}
            </button>
            )}
          </div>

          {/* Fileira 2: original e versão sem balão, seguidos das
              ferramentas. Recolher mora no fim para o título ficar
              encostado no topo; recolhido, a faixa fina mostra
              livro/capítulo e a seta de expandir. No Simples não
              há original nem chave: ficam a versão e as
              ferramentas, nas mesmas margens. */}
          <div className="flex min-h-[44px] items-center justify-between">
            {!modoSimples && (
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
              className={`inline-flex h-[44px] min-w-0 max-w-[44px] flex-1 items-center justify-center rounded-full font-serif text-[18px] font-semibold leading-none transition-colors cursor-pointer touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)] ${
                interlinearOn
                  ? 'text-[var(--dalet-olive-950)]'
                  : 'text-[var(--dalet-ink-muted)] hover:bg-[var(--dalet-ivory)] hover:text-[var(--dalet-olive-950)]'
              }`}
            >
              <span
                className={`border-b-2 pb-[2px] ${
                  interlinearOn
                    ? 'border-[var(--dalet-gold-600)]'
                    : 'border-transparent'
                }`}
              >
                {currentBook.testament === 'NT' ? 'α' : 'א'}
              </span>
            </button>
            )}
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
              className="h-[44px] w-[64px] shrink-0 rounded-md bg-transparent px-1 text-center text-[14px] font-bold text-[var(--dalet-olive-950)] hover:bg-[var(--dalet-ivory)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)] cursor-pointer"
            >
              {BIBLE_TRANSLATIONS.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.shortLabel}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={enterAnnotationMode}
              aria-pressed={annotationMode}
              aria-label="Abrir modo de anotações"
              title="Anotações — marcar e anotar no texto"
              className="inline-flex h-[44px] min-w-0 max-w-[44px] flex-1 items-center justify-center rounded-full text-[var(--dalet-ink-muted)] hover:bg-[var(--dalet-ivory)] hover:text-[var(--dalet-olive-950)] transition-colors cursor-pointer touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
            >
              <DaletIcon name="pencil" size={20} />
            </button>
            <button
              type="button"
              onClick={onOpenPalavraNaBiblia}
              aria-expanded={palavraNaBibliaOpen}
              aria-label={
                  modoSimples
                    ? 'Buscar referência ou palavra na Bíblia'
                    : 'Palavra na Bíblia — onde a palavra aparece nos 66 livros'
                }
              title={modoSimples ? 'Buscar na Bíblia' : 'Palavra na Bíblia'}
              className={`inline-flex h-[44px] min-w-0 max-w-[44px] flex-1 items-center justify-center rounded-full transition-colors cursor-pointer touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)] ${
                palavraNaBibliaOpen
                  ? 'bg-[var(--dalet-olive-900)] text-[var(--dalet-ivory)]'
                  : 'text-[var(--dalet-ink-muted)] hover:bg-[var(--dalet-ivory)] hover:text-[var(--dalet-olive-950)]'
              }`}
            >
              <DaletIcon name="search" size={20} />
            </button>
            {/* Fones reaproveitados: sem sessão começam a narração;
                com sessão, só mostram/escondem a barra. */}
            <NarrationStatusButton
              active={audioOpen}
              status={audioStatus}
              barVisible={audioBarVisible}
              onPress={handleToggleAudioFromHeader}
              showWhenIdle
              startDisabled={loadingChapter || verses.length === 0}
              iconSize={20}
              className="h-[44px] min-w-0 max-w-[44px] flex-1"
            />
            <button
              type="button"
              onClick={() => {
                setSettingsOpen(false);
                setTypographyOpen((prev) => !prev);
              }}
              aria-expanded={typographyOpen}
              aria-label="Leitura — tamanho da letra e aparência"
              title={`Leitura · letra ${fontSizePx}px`}
              className={`inline-flex h-[44px] min-w-0 max-w-[44px] flex-1 items-center justify-center rounded-full text-[17px] font-serif font-bold leading-none tracking-tight transition-colors cursor-pointer touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)] ${
                typographyOpen
                  ? 'bg-[var(--dalet-olive-900)] text-[var(--dalet-ivory)]'
                  : 'text-[var(--dalet-olive-950)] hover:bg-[var(--dalet-ivory)]'
              }`}
            >
              Aa
            </button>
            <button
              type="button"
              onClick={onToggleTelaLimpa}
              aria-pressed={telaLimpa}
              aria-label="Tela limpa — esconder os menus e ler só o texto"
              title="Tela limpa"
              className="inline-flex h-[44px] min-w-0 max-w-[44px] flex-1 items-center justify-center rounded-full text-[var(--dalet-ink-muted)] hover:bg-[var(--dalet-ivory)] hover:text-[var(--dalet-olive-950)] transition-colors cursor-pointer touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
            >
              <DaletIcon name="fullscreen" size={20} />
            </button>
            <button
              type="button"
              onClick={onCollapseHeader}
              aria-expanded="true"
              aria-controls="dalet-reader-fixed-header"
              aria-label="Recolher cabeçalho — ler só o texto"
              title="Recolher cabeçalho"
              className="inline-flex h-[44px] min-w-0 max-w-[44px] flex-1 items-center justify-center rounded-full text-[var(--dalet-ink-muted)] hover:bg-[var(--dalet-ivory)] hover:text-[var(--dalet-olive-950)] transition-colors cursor-pointer touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
            >
              <DaletIcon name="chevron-up" size={20} />
            </button>
          </div>
        </section>
        {/* Menu Aa "LEITURA" na casca comum dos painéis. */}
        <DaletBottomSheet
          isOpen={typographyOpen}
          onClose={() => setTypographyOpen(false)}
          title="Leitura"
          ariaLabel="Leitura — tamanho da letra e aparência"
          panelColorId="leitura-aa"
          size="md"
        >
          {readingSettings}
        </DaletBottomSheet>

      </div>
    </>
  );
}
