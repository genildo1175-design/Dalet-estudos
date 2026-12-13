/**
 * Texto do capítulo: versículos, subtítulos de seção, palavras clicáveis e micro-barra do versículo selecionado.
 *
 * Extraído de LeituraBiblicaModule.tsx em 12 dez 2026, sem mudar
 * comportamento: o módulo passou de ~145 KB e o envio ao GitHub pelo
 * conector tem limite de ~128 KB por chamada. Manter cada arquivo do
 * Leitor abaixo de ~90 KB para a publicação continuar funcionando.
 */
import type { Dispatch, SetStateAction } from 'react';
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
  type ReaderFontFamily,
} from '../../services/readerDisplayPrefs';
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
  studyMode,
  verseDensityClasses,
  verses,
  wordHighlightsByKey,
}: ReaderVerseListProps) {
  return (
    <>
      {/* Área principal sempre centrada no texto bíblico — espaço máximo para leitura */}
      <div className="grid grid-cols-1 items-start">
        {/* Folha editorial do texto bíblico sem cabeçalho repetido acima */}
        <article className="mx-auto w-full max-w-[820px] sm:rounded-xl sm:bg-[var(--dalet-surface)] sm:border sm:border-[var(--dalet-border)] px-3 pt-2 pb-6 sm:px-9 sm:py-7 lg:max-w-[880px] lg:border-transparent lg:bg-transparent lg:px-6 lg:py-8">
          {/* Lista integral dos versículos em coluna ampla e numeração discreta à esquerda */}
          <div className={`mx-auto max-w-[66ch] pb-4 ${verseDensityClasses.list}`}>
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
                        className={`font-serif font-semibold text-[var(--dalet-wine)] ${
                          verse.number === verses[0]?.number
                            ? 'mt-1 mb-2'
                            : 'mt-5 mb-2'
                        } pl-9 sm:pl-11 pr-1 leading-snug`}
                        style={{
                          fontSize: `${Math.max(15, fontSizePx - 1)}px`,
                          ...readerFontFamilyStyle(fontFamily),
                        }}
                      >
                        {sectionHeading}
                      </h3>
                    )}
                  <div
                    id={`dalet-verse-${verse.number}`}
                    className={`rounded-lg ${verseDensityClasses.row} transition-colors duration-150 ${
                      highlightOption?.surfaceClass || ''
                    } ${
                      isNarrated
                        ? `ring-2 ring-[var(--dalet-gold-600)] ${
                            highlightTone === 'none'
                              ? 'bg-[var(--dalet-gold-100)]/65'
                              : ''
                          }`
                        : isSelected || isFocused
                          ? `ring-1 ring-[var(--dalet-gold-600)] ${
                              highlightTone === 'none'
                                ? 'bg-[var(--dalet-surface)]/90'
                                : ''
                            }`
                          : 'hover:bg-[var(--dalet-surface)]/65'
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
                          aria-label={`Estudar o versículo ${verse.number} — ocorrências em toda a Bíblia${showInlineMarkers && hasExtraContent ? '. Tem comentário ou estudo ligado a ele' : ''}`}
                          title="Estudar este versículo e ver propriedades"
                          className={`inline-flex items-center justify-center cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)] ${
                            highlightTone !== 'none' && highlightOption
                              ? `h-6 w-6 rounded-full border text-xs font-bold text-[var(--dalet-olive-950)] ${highlightOption.swatchClass}`
                              : isSelected || isFocused
                                ? 'h-6 w-6 rounded-full bg-[var(--dalet-gold-100)] text-xs font-bold text-[var(--dalet-olive-950)] lg:h-7 lg:w-7 lg:bg-[var(--dalet-gold-600)] lg:text-white'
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
                                      ? 'lg:text-[var(--dalet-linked-word)]'
                                      : ''
                                  }`}
                                >
                                  {part.text}
                                </button>
                              );
                            })}
                          </span>
                          {showInlineMarkers && (isFav || note) && (
                            <span className="ml-2 inline-flex items-center gap-1 align-middle text-[var(--dalet-gold-700)] select-none">
                              {isFav && (
                                <DaletIcon
                                  name="star"
                                  size={12}
                                  className="fill-[var(--dalet-gold-500)]"
                                />
                              )}
                              {note && (
                                <DaletIcon
                                  name="notes"
                                  size={12}
                                  className="text-[var(--dalet-olive-800)]"
                                />
                              )}
                            </span>
                          )}
                        </p>
                      </div>
                    </div>

                    {/* Micro-barra discreta de ações rápidas no versículo selecionado */}
                    {isSelected && !annotationMode && (
                      <div className="mt-2 pt-1.5 border-t border-[var(--dalet-border)]/70 flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => handleToggleFavorite(verse)}
                            aria-label={isFav ? 'Remover favorito' : 'Favoritar versículo'}
                            title={isFav ? 'Remover favorito' : 'Favoritar'}
                            className="inline-flex h-8 w-8 items-center justify-center rounded text-[var(--dalet-olive-900)] hover:bg-[var(--dalet-surface)] cursor-pointer"
                          >
                            <DaletIcon
                              name="star"
                              size={14}
                              className={
                                isFav
                                  ? 'fill-[var(--dalet-gold-500)] text-[var(--dalet-gold-600)]'
                                  : ''
                              }
                            />
                          </button>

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
                                className={`h-7 w-7 rounded-full border transition-transform cursor-pointer ${opt.swatchClass} ${
                                  active
                                    ? 'ring-2 ring-[var(--dalet-olive-900)] scale-110'
                                    : 'hover:scale-110'
                                }`}
                              />
                            );
                          })}

                          <button
                            type="button"
                            onClick={() => openPanelTab('contexto', { focusNote: true })}
                            aria-label="Anotar versículo"
                            title={note ? 'Editar anotação' : 'Adicionar anotação'}
                            className="inline-flex h-8 w-8 items-center justify-center rounded text-[var(--dalet-olive-900)] hover:bg-[var(--dalet-surface)] cursor-pointer"
                          >
                            <DaletIcon name="notes" size={14} />
                          </button>

                          <button
                            type="button"
                            onClick={() => handleShare(verse.number)}
                            aria-label="Compartilhar versículo"
                            title="Compartilhar versículo"
                            className="inline-flex h-8 w-8 items-center justify-center rounded text-[var(--dalet-olive-900)] hover:bg-[var(--dalet-surface)] cursor-pointer"
                          >
                            <DaletIcon
                              name={
                                copiedKey === `verse-${verse.number}` ? 'check' : 'share'
                              }
                              size={14}
                            />
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => openPanelTab('contexto')}
                          className="inline-flex items-center gap-1 rounded px-2 py-1 text-xs font-medium text-[var(--dalet-olive-900)] hover:bg-[var(--dalet-surface)] cursor-pointer"
                        >
                          <DaletIcon name="compass" size={13} />
                          <span>Estudo & Exegese</span>
                        </button>
                      </div>
                    )}
                  </div>
                  </div>
                );
              })
            )}
          </div>

          {chapterHeadings.size > 0 && (
            <p className="mx-auto max-w-[66ch] pt-1 pb-2 text-[11px] text-[var(--dalet-ink-subtle)]">
              Subtítulos de seção: Almeida 1911 (domínio público), com a
              ortografia atualizada. Não fazem parte do texto bíblico.
            </p>
          )}

          {studyMode && (
            <p className="mx-auto hidden max-w-[66ch] pb-2 text-[11px] text-[var(--dalet-ink-subtle)] lg:block">
              Modo Estudo: as palavras coloridas são as que têm
              ligação confirmada com o original neste capítulo — clique
              numa delas para estudar. As demais também abrem o estudo da
              palavra; a ligação palavra por palavra ainda está sendo
              completada.
            </p>
          )}

          {/* Navegação inferior enxuta entre capítulos */}
          <footer className="mx-auto max-w-[66ch] pt-4 border-t border-[var(--dalet-border)] flex items-center justify-between gap-2">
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

            <span className="font-dalet-mono text-xs text-[var(--dalet-ink-subtle)]">
              {currentBook.abbr} {currentChapter} / {currentBook.chapters}
            </span>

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
