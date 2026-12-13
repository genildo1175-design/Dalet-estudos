/**
 * Texto do capítulo: versículos, subtítulos de seção, palavras clicáveis e micro-barra do versículo selecionado.
 *
 * Extraído de LeituraBiblicaModule.tsx em 12 dez 2026, sem mudar
 * comportamento: o módulo passou de ~145 KB e o envio ao GitHub pelo
 * conector tem limite de ~128 KB por chamada. Manter cada arquivo do
 * Leitor abaixo de ~90 KB para a publicação continuar funcionando.
 */
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type Dispatch,
  type SetStateAction,
} from 'react';
import { DaletButton, DaletIcon } from '../../ui';
import {
  VERSE_HIGHLIGHT_OPTIONS,
  type BiblicalBook,
  type ReaderVerse,
  type VerseHighlightTone,
} from '../../data/biblicalBooks';
import type { BibleTranslationInfo } from '../../services/biblicalTextService';
import type { ChapterAudioStatus } from '../ChapterAudioBar';
import type { ReaderFavoriteEntry } from '../../services/readerPersistenceService';
import type { VerseAnnotation } from '../VerseStudyPanel';
import { splitVerseWords } from '../../services/wordStudyService';
import {
  readerFontFamilyStyle,
  type ReaderDisplayPrefs,
  type ReaderFontFamily,
} from '../../services/readerDisplayPrefs';
import type { InterlinearWordToken } from '../../data/interlinearData';
import type { ReaderInterlinearStatus } from '../../services/readerInterlinearService';
import {
  ReaderInterlinearStrip,
  type ReaderInterlinearShow,
} from './ReaderInterlinearStrip';
import { WORD_HIGHLIGHT_CLASS, makeVerseKey } from './readerShared';

export interface ReaderVerseListProps {
  annotationMode: boolean;
  annotationTool: 'marker' | 'eraser' | 'note';
  applyVerseAnnotation: (verseNumber: number) => void;
  applyWordAnnotation: (verseNumber: number, wordIndex: number) => void;
  audioOpen: boolean;
  audioStatus: ChapterAudioStatus;
  audioVerseNumber: number | null;
  chapterError: string | null;
  chapterHeadings: Map<number, string>;
  copiedKey: string | null;
  currentBook: BiblicalBook;
  currentChapter: number;
  currentEdition: BibleTranslationInfo;
  favoritesByKey: Record<string, ReaderFavoriteEntry>;
  focusedVerseNumber: number | null;
  fontSizePx: number;
  handleCaptureVerseSelection: (verseNumber?: number) => void;
  handleChangeHighlight: (tone: VerseHighlightTone, explicitVerseKey?: string) => void;
  handleCopyVerse: (verseToCopy?: number) => Promise<void>;
  handleNextChapter: () => void;
  handlePreviousChapter: () => void;
  handleSelectVerse: (verseNumber: number) => void;
  handleShare: (verseToShare?: number) => Promise<void>;
  handleToggleFavorite: (verseOverride?: ReaderVerse) => void;
  handleVerseNumberClick: (verseNumber: number) => void;
  highlightsByKey: Record<string, VerseHighlightTone>;
  isAtBeginning: boolean;
  isAtEnd: boolean;
  linkedWordKeys: Set<string>;
  loadingChapter: boolean;
  makeWordKey: (verseNumber: number, wordIndex: number) => string;
  notesByKey: Record<string, VerseAnnotation>;
  openPanelTab: (tab: 'contexto' | 'salvos' | 'historico', options?: { focusNote?: boolean }) => void;
  openWordStudy: (rawWord: string, verseNumber: number, verseText: string, initialStrongCode?: string, wordContentIndex?: number | null) => void;
  selectedVerseNumber: number | null;
  setReloadToken: Dispatch<SetStateAction<number>>;
  showInlineMarkers: boolean;
  /** Versículos com conteúdo extra real (comentário/estudo/piloto). */
  extraContentVerses: Set<number>;
  fontFamily: ReaderFontFamily;
  /** Botão do original (א/α) ligado: faixa interlinear sob cada versículo. */
  interlinearEnabled: boolean;
  interlinearStatus: 'idle' | 'loading' | ReaderInterlinearStatus;
  interlinearTokensByVerse: Map<number, InterlinearWordToken[]>;
  interlinearMeaningByCode: Map<string, string>;
  interlinearNotice: string;
  interlinearShow: ReaderInterlinearShow;
  onChangeInterlinearShow: (patch: Partial<ReaderDisplayPrefs>) => void;
  onRetryInterlinear: () => void;
  studyMode: boolean;
  verseDensityClasses: { list: string; line: string; row: string };
  verses: ReaderVerse[];
  wordHighlightsByKey: Record<string, VerseHighlightTone>;
}

export function ReaderVerseList({
  annotationMode,
  annotationTool,
  applyVerseAnnotation,
  applyWordAnnotation,
  audioOpen,
  audioStatus,
  audioVerseNumber,
  chapterError,
  chapterHeadings,
  copiedKey,
  currentBook,
  currentChapter,
  currentEdition,
  favoritesByKey,
  focusedVerseNumber,
  fontSizePx,
  handleCaptureVerseSelection,
  handleChangeHighlight,
  handleCopyVerse,
  handleNextChapter,
  handlePreviousChapter,
  handleSelectVerse,
  handleShare,
  handleToggleFavorite,
  handleVerseNumberClick,
  highlightsByKey,
  isAtBeginning,
  isAtEnd,
  linkedWordKeys,
  loadingChapter,
  makeWordKey,
  notesByKey,
  openPanelTab,
  openWordStudy,
  selectedVerseNumber,
  setReloadToken,
  showInlineMarkers,
  extraContentVerses,
  fontFamily,
  interlinearEnabled,
  interlinearStatus,
  interlinearTokensByVerse,
  interlinearMeaningByCode,
  interlinearNotice,
  interlinearShow,
  onChangeInterlinearShow,
  onRetryInterlinear,
  studyMode,
  verseDensityClasses,
  verses,
  wordHighlightsByKey,
}: ReaderVerseListProps) {
  // Toque numa palavra da faixa interlinear abre a ficha Strong dela.
  const handleOpenInterlinearToken = useCallback(
    (token: InterlinearWordToken, verseNumber: number, verseText: string) => {
      openWordStudy(token.originalWord, verseNumber, verseText, token.strongCode);
    },
    [openWordStudy],
  );
  const showInterlinear = interlinearEnabled && !annotationMode;

  // Faixa interlinear por versículo: "Sempre aberto" ligado abre
  // todas ao ligar o original; desligado, cada versículo abre pela
  // setinha. Recolher/expandir um versículo guarda uma exceção
  // local (não salva), limpa ao trocar de capítulo ou ao alternar o
  // "Sempre aberto". Os ajustes (pílulas) abrem num versículo por
  // vez e valem para o capítulo todo.
  const [interlinearOverrides, setInterlinearOverrides] = useState<
    Record<number, boolean>
  >({});
  const [interlinearSettingsVerse, setInterlinearSettingsVerse] = useState<
    number | null
  >(null);
  useEffect(() => {
    setInterlinearOverrides({});
    setInterlinearSettingsVerse(null);
  }, [currentBook.id, currentChapter, interlinearEnabled]);
  useEffect(() => {
    setInterlinearOverrides({});
  }, [interlinearShow.alwaysOpen]);
  const alwaysOpenRef = useRef(interlinearShow.alwaysOpen);
  alwaysOpenRef.current = interlinearShow.alwaysOpen;
  const handleToggleInterlinearVerse = useCallback((verseNumber: number) => {
    setInterlinearOverrides((prev) => {
      const current = prev[verseNumber] ?? alwaysOpenRef.current;
      return { ...prev, [verseNumber]: !current };
    });
  }, []);
  const handleToggleInterlinearSettings = useCallback(
    (verseNumber: number) => {
      setInterlinearSettingsVerse((prev) =>
        prev === verseNumber ? null : verseNumber,
      );
    },
    [],
  );
  // Objeto estável para as faixas memoizadas não re-renderizarem à toa
  // em capítulo longo (Salmo 119).
  const stableInterlinearShow = useMemo<ReaderInterlinearShow>(
    () => ({ ...interlinearShow }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [
      interlinearShow.transliteration,
      interlinearShow.meaning,
      interlinearShow.morphology,
      interlinearShow.strong,
      interlinearShow.alwaysOpen,
    ],
  );
  const onChangeShowRef = useRef(onChangeInterlinearShow);
  onChangeShowRef.current = onChangeInterlinearShow;
  const handleChangeInterlinearShow = useCallback(
    (patch: Partial<ReaderDisplayPrefs>) => onChangeShowRef.current(patch),
    [],
  );
  return (
    <>
      {/* Área principal sempre centrada no texto bíblico — espaço máximo para leitura */}
      <div className="grid grid-cols-1 items-start">
        {/* Folha editorial do texto bíblico sem cabeçalho repetido acima */}
        <article className="w-full pb-6 pt-1 sm:pb-7 lg:pb-8">
          {showInterlinear && !loadingChapter && !chapterError && (
            <>
              {interlinearStatus === 'loading' && (
                <p className="mb-3 text-sm text-[var(--dalet-ink-muted)]">
                  Carregando o original do capítulo…
                </p>
              )}
              {(interlinearStatus === 'error' ||
                interlinearStatus === 'not_configured' ||
                interlinearStatus === 'empty') && (
                <div className="mb-3 flex flex-wrap items-center gap-2 text-sm text-[var(--dalet-ink-muted)]">
                  <span>
                    {interlinearNotice ||
                      'O original deste capítulo não está disponível agora.'}
                  </span>
                  {interlinearStatus === 'error' && (
                    <DaletButton
                      variant="secondary"
                      size="sm"
                      onClick={onRetryInterlinear}
                    >
                      Tentar novamente
                    </DaletButton>
                  )}
                </div>
              )}
            </>
          )}
          {/* Lista integral dos versículos em coluna ampla e numeração discreta à esquerda */}
          <div className={`pb-4 ${verseDensityClasses.list}`}>
            {loadingChapter ? (
              <div className="py-12 text-center text-sm text-[var(--dalet-ink-muted)]">
                Carregando {currentBook.name} {currentChapter} ({currentEdition.code})...
              </div>
            ) : chapterError ? (
              <div className="rounded-md border border-[#DFC7BE] dark:border-[#6A3B31] bg-[#FCF6F3] dark:bg-[#2E1B18] p-5 text-center space-y-3">
                <p className="text-sm font-medium text-[#844332] dark:text-[#F4BFB4]">
                  {chapterError}
                </p>
                <DaletButton
                  variant="secondary"
                  size="sm"
                  onClick={() => setReloadToken((n) => n + 1)}
                >
                  Tentar novamente
                </DaletButton>
              </div>
            ) : (
              verses.map((verse) => {
                const key = makeVerseKey(currentBook.id, currentChapter, verse.number);
                const isSelected = selectedVerseNumber === verse.number;
                const isFocused =
                  !isSelected && focusedVerseNumber === verse.number;
                const isNarrated =
                  audioOpen &&
                  audioVerseNumber === verse.number &&
                  (audioStatus === 'playing' || audioStatus === 'paused');
                const highlightTone = highlightsByKey[key] ?? 'none';
                const highlightOption = VERSE_HIGHLIGHT_OPTIONS.find(
                  (opt) => opt.id === highlightTone,
                );
                const isFav = !!favoritesByKey[key];
                const note = notesByKey[key];
                const hasUserMarker =
                  isFav || !!note || highlightTone !== 'none';
                const hasExtraContent = extraContentVerses.has(verse.number);
                const hasVerseMarker = hasUserMarker || hasExtraContent;

                const sectionHeading = chapterHeadings.get(verse.number);
                return (
                  <div key={verse.number}>
                    {sectionHeading && (
                      <h3
                        title="Subtítulo de seção: Almeida 1911 (domínio público), ortografia atualizada. Não faz parte do texto bíblico."
                        className={`font-serif font-semibold text-[var(--dalet-wine)] ${
                          verse.number === verses[0]?.number
                            ? 'mt-1 mb-2'
                            : 'mt-5 mb-2'
                        } pl-[46px] sm:pl-[54px] pr-1 leading-snug`}
                        style={{
                          fontSize: `${Math.max(15, fontSizePx - 1)}px`,
                          scrollMarginTop:
                            'calc(var(--dalet-reader-sticky-height, 0px) + 16px)',
                          ...readerFontFamilyStyle(fontFamily),
                        }}
                      >
                        {sectionHeading}
                      </h3>
                    )}
                  <div
                    id={`dalet-verse-${verse.number}`}
                    style={{
                      scrollMarginTop:
                        'calc(var(--dalet-reader-sticky-height, 0px) + 16px)',
                    }}
                    className={`rounded-lg ${verseDensityClasses.row} transition-colors duration-150 ${
                      highlightOption?.surfaceClass || ''
                    } ${
isNarrated && highlightTone === 'none'
                        ? 'bg-[var(--dalet-gold-100)]/65'
                        : ''
                    }`}
                  >
                    <div className="flex items-start gap-2.5 sm:gap-3.5">
                      {/* Coluna esquerda: número discreto do versículo + pontinho de sinalização */}
                      <div className="w-7 shrink-0 pt-[0.26em] flex flex-col items-center gap-1 select-none">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            if (annotationMode) {
                              applyVerseAnnotation(verse.number);
                            } else {
                              handleVerseNumberClick(verse.number);
                            }
                          }}
                          aria-label={`Mostrar a barrinha de propriedades do versículo ${verse.number} — cores, compartilhar, copiar, favoritar, anotar e estudo${showInlineMarkers && hasExtraContent ? '. Tem comentário ou estudo ligado a ele' : ''}`}
                          title="Barrinha de propriedades deste versículo"
                          className={`inline-flex items-center justify-center cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)] ${
                            highlightTone !== 'none' && highlightOption
                              ? `h-6 w-6 rounded-full border text-xs font-bold text-[var(--dalet-olive-950)] ${highlightOption.swatchClass}`
                              : isSelected || isFocused
                                ? 'h-6 w-6 rounded-full bg-[var(--dalet-gold-600)] text-xs font-bold text-white lg:h-7 lg:w-7'
                                : 'min-h-[24px] min-w-[24px] rounded-full text-[13px] font-medium text-[var(--dalet-verse-number)] hover:bg-[var(--dalet-gold-100)]'
                          }`}
                        >
                          {verse.number}
                        </button>

                        {showInlineMarkers && hasVerseMarker && (
                          <span
                            aria-hidden="true"
                            title={
                              hasExtraContent
                                ? 'Tem comentário ou estudo ligado a este versículo'
                                : 'Você marcou este versículo'
                            }
                            className={`h-1.5 w-1.5 rounded-full ${
                              hasExtraContent
                                ? 'bg-[var(--dalet-wine)]'
                                : 'bg-[var(--dalet-verse-number)]'
                            }`}
                          />
                        )}
                      </div>

                      {/* Coluna direita: texto bíblico amplo e limpo */}
                      <div
                        role="button"
                        tabIndex={0}
                        onClick={() => {
                          if (annotationMode) {
                            if (annotationTool === 'note') {
                              applyVerseAnnotation(verse.number);
                            }
                            return;
                          }
                          handleSelectVerse(verse.number);
                        }}
                        onMouseUp={() => handleCaptureVerseSelection(verse.number)}
                        onTouchEnd={() => handleCaptureVerseSelection(verse.number)}
                        onKeyUp={() => handleCaptureVerseSelection(verse.number)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            if (!annotationMode) {
                              handleSelectVerse(verse.number);
                            }
                          }
                        }}
                        aria-pressed={isSelected}
                        className="flex-1 min-w-0 text-left select-text cursor-pointer focus-visible:outline-none"
                      >
                        <p
                          className={`${verseDensityClasses.line} text-[var(--dalet-ink)]`}
                          style={{
                            fontSize: `${fontSizePx}px`,
                            ...readerFontFamilyStyle(fontFamily),
                          }}
                        >
                          {isNarrated && audioStatus === 'playing' && (
                            <DaletIcon
                              name="volume"
                              size={12}
                              className="inline-block mr-1.5 text-[var(--dalet-gold-700)] align-baseline select-none"
                            />
                          )}
                          {/*
                            Palavras clicáveis: cada palavra do versículo
                            abre o sheet de estudo da palavra (ocorrências
                            na Bíblia, Strong no original, estudos
                            relacionados). Espaços e pontuação ficam fora
                            dos botões para não quebrar a seleção de texto.
                          */}
                          <span className="select-text">
                            {splitVerseWords(verse.text).map((part, idx) => {
                              if (part.isSpace) return <span key={idx}>{part.text}</span>;
                              const wordTone =
                                wordHighlightsByKey[
                                  makeWordKey(verse.number, idx)
                                ] ?? 'none';
                              const wordClass = WORD_HIGHLIGHT_CLASS[wordTone];
                              if (annotationMode) {
                                return (
                                  <button
                                    key={idx}
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      applyWordAnnotation(verse.number, idx);
                                    }}
                                    aria-label={
                                      annotationTool === 'note'
                                        ? `Anotar o versículo ${verse.number}`
                                        : annotationTool === 'eraser'
                                          ? `Apagar marcação de ${part.text}`
                                          : `Destacar a palavra ${part.text}`
                                    }
                                    className={`cursor-pointer rounded-sm hover:outline hover:outline-1 hover:outline-[var(--dalet-gold-600)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)] ${wordClass}`}
                                  >
                                    {part.text}
                                  </button>
                                );
                              }
                              if (!part.clean)
                                return (
                                  <span key={idx} className={wordClass}>
                                    {part.text}
                                  </span>
                                );
                              const isLinkedWord =
                                studyMode &&
                                part.contentIndex !== null &&
                                linkedWordKeys.has(
                                  `${verse.number}:${part.contentIndex}`,
                                );
                              return (
                                <button
                                  key={idx}
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    openWordStudy(
                                      part.clean,
                                      verse.number,
                                      verse.text,
                                      undefined,
                                      part.contentIndex,
                                    );
                                  }}
                                  aria-label={`Estudar a palavra ${part.clean}`}
                                  title={`Estudar “${part.clean}” — ocorrências em toda a Bíblia`}
                                  className={`cursor-pointer rounded-sm hover:bg-[var(--dalet-gold-100)] hover:text-[var(--dalet-olive-950)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)] ${wordClass} ${
                                    isLinkedWord
                                      ? 'text-[var(--dalet-linked-word)]'
                                      : ''
                                  }`}
                                >
                                  {part.text}
                                </button>
                              );
                            })}
                          </span>
                        </p>
                      </div>
                    </div>

                    {/* Faixa interlinear (botão do original ligado):
                        original, transliteração e significado em
                        português embaixo do versículo. */}
                    {showInterlinear && interlinearStatus === 'ready' && (
                      <div className="pl-[38px] sm:pl-[42px]">
                        {(interlinearTokensByVerse.get(verse.number)?.length ??
                          0) > 0 ? (
                          <ReaderInterlinearStrip
                            tokens={
                              interlinearTokensByVerse.get(verse.number) ?? []
                            }
                            meaningByCode={interlinearMeaningByCode}
                            testament={currentBook.testament}
                            verseNumber={verse.number}
                            verseText={verse.text}
                            show={stableInterlinearShow}
                            expanded={
                              interlinearOverrides[verse.number] ??
                              stableInterlinearShow.alwaysOpen
                            }
                            onToggleExpanded={handleToggleInterlinearVerse}
                            settingsOpen={
                              interlinearSettingsVerse === verse.number
                            }
                            onToggleSettings={handleToggleInterlinearSettings}
                            onChangeShow={handleChangeInterlinearShow}
                            onOpenToken={handleOpenInterlinearToken}
                          />
                        ) : (
                          <p className="mt-1.5 text-xs text-[var(--dalet-ink-subtle)]">
                            Sem palavras do original na base para este
                            versículo.
                          </p>
                        )}
                      </div>
                    )}

                    {/* Barrinha horizontal de propriedades logo abaixo do
                        versículo selecionado (pedido de Genildo, 13 dez
                        2026): tocar fora da palavra abre SÓ esta barrinha
                        — cores, compartilhar, copiar, favoritar, anotar e
                        o ícone de Estudo & Exegese. Nada de aba/cartão
                        subindo de baixo para cima; a tela de estudo só
                        abre ao tocar no ícone de estudo. Uma linha só,
                        com deslize lateral dentro da barrinha quando não
                        couber (a página continua sem rolagem horizontal). */}
                    {isSelected && !annotationMode && (
                      <div className="mt-1.5 ml-[38px] sm:ml-[42px] flex flex-nowrap items-center gap-1 overflow-x-auto overscroll-x-contain rounded-full border border-[var(--dalet-border)] bg-[var(--dalet-surface)] px-1.5 py-1 shadow-sm [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                        {VERSE_HIGHLIGHT_OPTIONS.map((opt) => {
                          const active = highlightTone === opt.id;
                          return (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() => handleChangeHighlight(opt.id, key)}
                              aria-pressed={active}
                              aria-label={opt.label}
                              title={opt.label}
                              className={`h-6 w-6 shrink-0 rounded-full border transition-transform cursor-pointer touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)] ${opt.swatchClass} ${
                                active
                                  ? 'ring-2 ring-[var(--dalet-olive-900)] scale-110'
                                  : 'hover:scale-110'
                              }`}
                            />
                          );
                        })}

                        <span
                          aria-hidden="true"
                          className="mx-0.5 h-5 w-px shrink-0 bg-[var(--dalet-border)]"
                        />

                        <button
                          type="button"
                          onClick={() => handleShare(verse.number)}
                          aria-label="Compartilhar versículo"
                          title="Compartilhar versículo"
                          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[var(--dalet-olive-900)] hover:bg-[var(--dalet-ivory)] cursor-pointer touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
                        >
                          <DaletIcon name="share" size={15} />
                        </button>

                        <button
                          type="button"
                          onClick={() => handleCopyVerse(verse.number)}
                          aria-label="Copiar versículo"
                          title="Copiar versículo"
                          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[var(--dalet-olive-900)] hover:bg-[var(--dalet-ivory)] cursor-pointer touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
                        >
                          <DaletIcon
                            name={
                              copiedKey === `verse-${verse.number}` ? 'check' : 'copy'
                            }
                            size={15}
                          />
                        </button>

                        <button
                          type="button"
                          onClick={() => handleToggleFavorite(verse)}
                          aria-label={isFav ? 'Remover favorito' : 'Favoritar versículo'}
                          aria-pressed={isFav}
                          title={isFav ? 'Remover favorito' : 'Favoritar'}
                          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[var(--dalet-olive-900)] hover:bg-[var(--dalet-ivory)] cursor-pointer touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
                        >
                          <DaletIcon
                            name="star"
                            size={15}
                            className={
                              isFav
                                ? 'fill-[var(--dalet-gold-500)] text-[var(--dalet-gold-600)]'
                                : ''
                            }
                          />
                        </button>

                        <button
                          type="button"
                          onClick={() => openPanelTab('contexto', { focusNote: true })}
                          aria-label="Anotar versículo"
                          title={note ? 'Editar anotação' : 'Adicionar anotação'}
                          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[var(--dalet-olive-900)] hover:bg-[var(--dalet-ivory)] cursor-pointer touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
                        >
                          <DaletIcon name="notes" size={15} />
                        </button>

                        <span
                          aria-hidden="true"
                          className="mx-0.5 h-5 w-px shrink-0 bg-[var(--dalet-border)]"
                        />

                        <button
                          type="button"
                          onClick={() => openPanelTab('contexto')}
                          aria-label="Abrir Estudo e Exegese deste versículo"
                          title="Estudo & Exegese"
                          className="inline-flex h-8 shrink-0 items-center gap-1 rounded-full px-2 text-xs font-semibold text-[var(--dalet-olive-900)] hover:bg-[var(--dalet-ivory)] cursor-pointer touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
                        >
                          <DaletIcon name="compass" size={15} />
                          <span>Estudo &amp; Exegese</span>
                        </button>
                      </div>
                    )}
                  </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Navegação inferior enxuta entre capítulos */}
          <footer className="pt-4 border-t border-[var(--dalet-border)] flex items-center justify-between gap-2">
            <DaletButton
              variant="secondary"
              size="sm"
              disabled={isAtBeginning}
              leadingIcon={<DaletIcon name="chevron-left" size={15} />}
              onClick={handlePreviousChapter}
            >
              <span className="sm:hidden">Anterior</span>
              <span className="hidden sm:inline">Capítulo anterior</span>
            </DaletButton>

            <DaletButton
              variant="primary"
              size="sm"
              disabled={isAtEnd}
              trailingIcon={<DaletIcon name="chevron-right" size={15} />}
              onClick={handleNextChapter}
            >
              <span className="sm:hidden">Próximo</span>
              <span className="hidden sm:inline">Próximo capítulo</span>
            </DaletButton>
          </footer>
        </article>

      </div>
    </>
  );
}
