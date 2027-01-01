/**
 * Texto do capítulo: versículos, subtítulos de seção, palavras clicáveis e micro-barra do versículo selecionado.
 *
 * Extraído de LeituraBiblicaModule.tsx em 12 dez 2026, sem mudar
 * comportamento: o módulo passou de ~145 KB e o envio ao GitHub pelo
 * conector tem limite de ~128 KB por chamada. Manter cada arquivo do
 * Leitor abaixo de ~90 KB para a publicação continuar funcionando.
 */
import {
  lazy,
  memo,
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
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
import {
  fetchStrongEntryResult,
  splitVerseWords,
} from '../../services/wordStudyService';
import {
  buildStrongPreview,
  strongPreviewPosition,
  type StrongPreviewContent,
} from '../../services/strongPreview';
import { StrongPreviewBalloon } from './StrongPreviewBalloon';
import {
  readerFontFamilyStyle,
  readerHeadingFontSizePx,
  readerStrongAboveLineHeight,
  type ReaderDisplayPrefs,
  type ReaderFontFamily,
  type ReaderHeadingFontFamily,
  type ReaderTextAlignment,
} from '../../services/readerDisplayPrefs';
import type { InterlinearWordToken } from '../../data/interlinearData';
import {
  indicesPalavrasJesus,
  type TrechosJesus,
} from '../../services/palavrasJesus';
import type { ReaderInterlinearStatus } from '../../services/readerInterlinearService';
import {
  HIGHLIGHT_STROKE_CLASS,
  WORD_HIGHLIGHT_CLASS,
  makeVerseKey,
  type ReaderInterlinearShow,
} from './readerShared';
import type {
  FerramentaAnotacao,
  MarcaMeta,
} from '../../core/anotacoesBarra';

// Faixa interlinear preguiçosa: só baixa no Estudo com o original
// ligado; o Leitor simples nunca a baixa (lote 3 do Modo Simples).
const ReaderInterlinearStrip = lazy(() =>
  import('./ReaderInterlinearStrip').then((m) => ({
    default: m.ReaderInterlinearStrip,
  })),
);

const EMPTY_WORD_TONES: Record<number, VerseHighlightTone> = {};
const EMPTY_WORD_METAS: Record<number, MarcaMeta> = {};
const EMPTY_LINKED_CONTENT_INDEXES: ReadonlySet<number> = new Set();
const EMPTY_INTERLINEAR_MEANINGS = new Map<string, string>();
const EMPTY_STRONG_CODES: Record<number, string> = {};

interface ReaderVerseRowHandlers {
  applyVerseAnnotation: (verseNumber: number) => void;
  applyWordAnnotation: (verseNumber: number, wordIndex: number) => void;
  captureVerseSelection: (verseNumber: number) => void;
  changeHighlight: (tone: VerseHighlightTone, verseKey: string) => void;
  copyVerse: (verseNumber: number) => void;
  selectVerse: (verseNumber: number) => void;
  shareVerse: (verseNumber: number) => void;
  toggleFavorite: (verse: ReaderVerse) => void;
  verseNumberClick: (verseNumber: number) => void;
  openVerseNote: (verseNumber: number) => void;
  startAudioFromVerse: (verseNumber: number) => void;
  /** Enviar ao telão (Fase 1, só Estudo): versículo vai para a TV. */
  enviarTelao: (verse: ReaderVerse) => void;
  openPanelTab: ReaderVerseListProps['openPanelTab'];
  openWordStudy: ReaderVerseListProps['openWordStudy'];
  /** Prévia do número Strong (mouse sobre o número, só computador). */
  showStrongPreview: (
    code: string,
    anchor: { left: number; right: number; top: number; bottom?: number },
  ) => void;
  hideStrongPreview: () => void;
  toggleInterlinearVerse: (verseNumber: number) => void;
  toggleInterlinearSettings: (verseNumber: number) => void;
  changeInterlinearShow: (patch: Partial<ReaderDisplayPrefs>) => void;
  openInterlinearToken: (
    token: InterlinearWordToken,
    verseNumber: number,
    verseText: string,
  ) => void;
}

interface ReaderVerseRowProps {
  verse: ReaderVerse;
  verseKey: string;
  sectionHeading?: string;
  isFirstVerse: boolean;
  isSelected: boolean;
  isFocused: boolean;
  isNarrated: boolean;
  audioPlaying: boolean;
  highlightTone: VerseHighlightTone;
  isFavorite: boolean;
  hasNote: boolean;
  hasExtraContent: boolean;
  showInlineMarkers: boolean;
  annotationMode: boolean;
  annotationTool: FerramentaAnotacao;
  fontSizePx: number;
  fontFamily: ReaderFontFamily;
  /** Fonte dos subtítulos de seção, escolha separada no menu Aa. */
  headingFontFamily: ReaderHeadingFontFamily;
  /** Tamanho do subtítulo, % da letra do texto (menu Aa). */
  headingFontSizePercent: number;
  rowClass: string;
  /** Alinhamento do texto (menu Aa); justificado alarga a coluna. */
  textAlignment: ReaderTextAlignment;
  /** Texto amplo (Aa): número perto do texto, margem mínima. */
  textWide: boolean;
  /** Respiro acima deste versículo, já escalado pelo menu Aa. */
  verseGapPx: number;
  /** Espaço do subtítulo, % do de hoje (menu Aa). */
  headingSpacingPercent: number;
  cleanReading: boolean;
  lineHeight: number;
  studyMode: boolean;
  /** Modo Simples: barrinha sem Estudo & Exegese, palavra = significado. */
  modoSimples: boolean;
  linkedContentIndexes: ReadonlySet<number>;
  /** Número Strong acima da palavra (Aa) ligado neste capítulo. */
  strongAboveWord: boolean;
  /** Tamanho do número Strong, % do de sempre (menu Aa, salvo). */
  strongAboveWordSizePercent: number;
  /** contentIndex → código Strong confirmado, só deste versículo. */
  strongCodes: Record<number, string>;
  /** Trechos de fala de Jesus neste versículo (Aa, dois modos). */
  jesusTrechos?: TrechosJesus;
  wordTones: Record<number, VerseHighlightTone>;
  /** Estilo/categoria da marca do versículo (Estudo). */
  verseMeta: MarcaMeta | null;
  wordMetas: Record<number, MarcaMeta>;
  /** Versículo aguardando o segundo toque da faixa (Estudo). */
  faixaPendente: boolean;
  showInterlinear: boolean;
  interlinearTokens?: InterlinearWordToken[];
  interlinearMeaningByCode: Map<string, string>;
  testament: BiblicalBook['testament'];
  interlinearShow: ReaderInterlinearShow;
  interlinearExpanded: boolean;
  interlinearSettingsOpen: boolean;
  copied: boolean;
  /** Retorno do Enviar ao telão neste versículo. */
  telaoEstado: 'parado' | 'enviando' | 'enviado' | 'erro';
  handlers: ReaderVerseRowHandlers;
}

export interface ReaderVerseListProps {
  annotationMode: boolean;
  annotationTool: FerramentaAnotacao;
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
  /** Lápis da barrinha: abre o editor completo do Caderno neste versículo. */
  openVerseNote: (verseNumber: number) => void;
  /** Ouvir daqui: narração começa neste versículo (24 dez 2026). */
  handleStartAudioFromVerse: (verseNumber: number) => void;
  openWordStudy: (rawWord: string, verseNumber: number, verseText: string, initialStrongCode?: string, wordContentIndex?: number | null, origemToque?: 'palavra' | 'numero-strong') => void;
  selectedVerseNumber: number | null;
  setReloadToken: Dispatch<SetStateAction<number>>;
  showInlineMarkers: boolean;
  /** Versículos com conteúdo extra real (comentário/estudo/piloto). */
  extraContentVerses: Set<number>;
  fontFamily: ReaderFontFamily;
  /** Fonte dos subtítulos de seção (menu Aa), separada da do texto. */
  headingFontFamily: ReaderHeadingFontFamily;
  /** Tamanho do subtítulo (menu Aa), % da letra do texto. */
  headingFontSizePercent: number;
  /** Alinhamento do texto bíblico (menu Aa). */
  textAlignment: ReaderTextAlignment;
  /** Texto amplo (Aa): margem bem pequena, número perto do texto. */
  textWide: boolean;
  /** Espaço entre versículos já escalado, em px (menu Aa). */
  verseGapPx: number;
  /** Espaço antes/depois do subtítulo, % do de hoje (menu Aa). */
  headingSpacingPercent: number;
  /** Leitura limpa: texto, subtítulo e número numa cor só. */
  cleanReading: boolean;
  /** Altura da linha escolhida no menu Aa (1,4–2,2). */
  lineHeight: number;
  /** Duas colunas como livro digital (menu Aa); estreito fica uma. */
  twoColumns: boolean;
  /** Número Strong acima da palavra (menu Aa), nos dois modos. */
  strongAboveWord: boolean;
  /** Tamanho do número Strong, % do de sempre (menu Aa, salvo). */
  strongAboveWordSizePercent: number;
  /** `${versículo}:${contentIndex}` → código Strong confirmado. */
  strongAboveCodes: Map<string, string>;
  /** Versículo → trechos de fala de Jesus (vazio = desligado/AT). */
  jesusTrechosByVerse: Record<string, TrechosJesus>;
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
  modoSimples?: boolean;
  verseDensityClasses: { list: string; row: string };
  verses: ReaderVerse[];
  wordHighlightsByKey: Record<string, VerseHighlightTone>;
  marcasMeta: Record<string, MarcaMeta>;
  faixaInicio: number | null;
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
  openVerseNote,
  handleStartAudioFromVerse,
  openWordStudy,
  selectedVerseNumber,
  setReloadToken,
  showInlineMarkers,
  extraContentVerses,
  fontFamily,
  headingFontFamily,
  headingFontSizePercent,
  textAlignment,
  textWide,
  verseGapPx,
  headingSpacingPercent,
  cleanReading,
  lineHeight,
  twoColumns,
  strongAboveWord,
  strongAboveWordSizePercent,
  strongAboveCodes,
  jesusTrechosByVerse,
  interlinearEnabled,
  interlinearStatus,
  interlinearTokensByVerse,
  interlinearMeaningByCode,
  interlinearNotice,
  interlinearShow,
  onChangeInterlinearShow,
  onRetryInterlinear,
  studyMode,
  modoSimples = false,
  verseDensityClasses,
  verses,
  wordHighlightsByKey,
  marcasMeta,
  faixaInicio,
}: ReaderVerseListProps) {
  const showInterlinear = interlinearEnabled && !annotationMode;

  /*
   * Prévia do número Strong acima da palavra (20 dez 2026): passar
   * o mouse sobre o número abre um balão pequeno um pouco
   * acima da palavra, com o essencial do verbete real (mesma
   * busca/cache da ficha completa); clicar no número abre o popup
   * completo que já existe — nenhum popup novo. Só com mouse de
   * verdade (hover + ponteiro fino): no celular o toque no número
   * abre direto o completo, como já era, e toque longo NÃO vira
   * prévia, para não conflitar com marcação/anotação/seleção.
   * Fecha ao sair do número, rolar, redimensionar, trocar de
   * capítulo, entrar no modo de anotações ou apertar Escape.
   */
  const [strongPreview, setStrongPreview] = useState<{
    code: string;
    left: number;
    top: number;
    side: 'acima' | 'abaixo';
    content: StrongPreviewContent | null;
  } | null>(null);
  const strongPreviewTimerRef = useRef<number | null>(null);
  const strongPreviewTokenRef = useRef(0);
  const hideStrongPreview = useCallback(() => {
    strongPreviewTokenRef.current += 1;
    if (strongPreviewTimerRef.current !== null) {
      window.clearTimeout(strongPreviewTimerRef.current);
      strongPreviewTimerRef.current = null;
    }
    setStrongPreview(null);
  }, []);
  const showStrongPreview = useCallback(
    (
      code: string,
      anchor: { left: number; right: number; top: number; bottom?: number },
    ) => {
      if (
        typeof window === 'undefined' ||
        !window.matchMedia('(hover: hover) and (pointer: fine)').matches
      ) {
        return;
      }
      if (strongPreviewTimerRef.current !== null) {
        window.clearTimeout(strongPreviewTimerRef.current);
      }
      const token = strongPreviewTokenRef.current + 1;
      strongPreviewTokenRef.current = token;
      strongPreviewTimerRef.current = window.setTimeout(() => {
        strongPreviewTimerRef.current = null;
        const position = strongPreviewPosition(anchor, {
          width: window.innerWidth,
          height: window.innerHeight,
        });
        setStrongPreview({ code, ...position, content: null });
        void fetchStrongEntryResult(code)
          .then((result) => {
            if (strongPreviewTokenRef.current !== token) return;
            setStrongPreview((prev) =>
              prev && prev.code === code
                ? { ...prev, content: buildStrongPreview(code, result) }
                : prev,
            );
          })
          .catch(() => {
            if (strongPreviewTokenRef.current !== token) return;
            setStrongPreview((prev) =>
              prev && prev.code === code
                ? {
                    ...prev,
                    content: buildStrongPreview(code, {
                      status: 'error',
                      error: undefined as never,
                    }),
                  }
                : prev,
            );
          });
      }, 220);
    },
    [],
  );
  useEffect(() => {
    hideStrongPreview();
  }, [currentBook.id, currentChapter, annotationMode, hideStrongPreview]);
  useEffect(() => {
    if (!strongPreview) return;
    const close = () => hideStrongPreview();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') hideStrongPreview();
    };
    window.addEventListener('scroll', close, { capture: true, passive: true });
    window.addEventListener('resize', close);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('scroll', close, { capture: true });
      window.removeEventListener('resize', close);
      window.removeEventListener('keydown', onKey);
    };
  }, [strongPreview, hideStrongPreview]);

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
  /*
   * Lote 2 de velocidade (14 dez 2026): a linha de cada versículo é
   * memoizada. Para a memoização valer, ela recebe só primitivos,
   * objetos estáveis do capítulo e este objeto único de callbacks.
   * Os callbacks do módulo são recriados a cada render do Leitor;
   * aqui eles são lidos sempre da referência mais recente, então o
   * comportamento é o mesmo sem trocar a identidade passada às
   * linhas. Toque, narração, favorito, nota e destaque passam a
   * re-renderizar só o versículo afetado (e o anterior, quando a
   * seleção/narração muda de lugar), não o capítulo inteiro —
   * Salmo 119 tem 176 versículos e milhares de botões de palavra.
   */
  const [telaoPorVersiculo, setTelaoPorVersiculo] = useState<
    Record<number, 'enviando' | 'enviado' | 'erro'>
  >({});
  const latestHandlersRef = useRef({
    applyVerseAnnotation,
    applyWordAnnotation,
    handleCaptureVerseSelection,
    handleChangeHighlight,
    handleCopyVerse,
    handleSelectVerse,
    handleShare,
    handleToggleFavorite,
    handleVerseNumberClick,
    openPanelTab,
    openVerseNote,
    handleStartAudioFromVerse,
    openWordStudy,
  });
  latestHandlersRef.current = {
    applyVerseAnnotation,
    applyWordAnnotation,
    handleCaptureVerseSelection,
    handleChangeHighlight,
    handleCopyVerse,
    handleSelectVerse,
    handleShare,
    handleToggleFavorite,
    handleVerseNumberClick,
    openPanelTab,
    openVerseNote,
    handleStartAudioFromVerse,
    openWordStudy,
  };
  const rowHandlers = useMemo<ReaderVerseRowHandlers>(
    () => ({
      applyVerseAnnotation: (verseNumber) =>
        latestHandlersRef.current.applyVerseAnnotation(verseNumber),
      applyWordAnnotation: (verseNumber, wordIndex) =>
        latestHandlersRef.current.applyWordAnnotation(verseNumber, wordIndex),
      captureVerseSelection: (verseNumber) =>
        latestHandlersRef.current.handleCaptureVerseSelection(verseNumber),
      changeHighlight: (tone, verseKey) =>
        latestHandlersRef.current.handleChangeHighlight(tone, verseKey),
      copyVerse: (verseNumber) => {
        void latestHandlersRef.current.handleCopyVerse(verseNumber);
      },
      selectVerse: (verseNumber) =>
        latestHandlersRef.current.handleSelectVerse(verseNumber),
      shareVerse: (verseNumber) => {
        void latestHandlersRef.current.handleShare(verseNumber);
      },
      toggleFavorite: (verse) =>
        latestHandlersRef.current.handleToggleFavorite(verse),
      verseNumberClick: (verseNumber) =>
        latestHandlersRef.current.handleVerseNumberClick(verseNumber),
      startAudioFromVerse: (verseNumber) =>
        latestHandlersRef.current.handleStartAudioFromVerse(verseNumber),
      enviarTelao: (verse) => {
        setTelaoPorVersiculo((atual) => ({ ...atual, [verse.number]: 'enviando' }));
        void import('../../core/telaoService')
          .then(({ enviarVersiculoAoTelao }) =>
            enviarVersiculoAoTelao({
              livroId: currentBook.id,
              livro: currentBook.name,
              capitulo: currentChapter,
              versiculo: verse.number,
              texto: verse.text,
              traducao: currentEdition.code,
              versiculos: verses.map((item) => ({
                numero: item.number,
                texto: item.text,
              })),
            }),
          )
          .then(() =>
            setTelaoPorVersiculo((atual) => ({ ...atual, [verse.number]: 'enviado' })),
          )
          .catch(() =>
            setTelaoPorVersiculo((atual) => ({ ...atual, [verse.number]: 'erro' })),
          );
      },
      openPanelTab: (tab, options) =>
        latestHandlersRef.current.openPanelTab(tab, options),
      openVerseNote: (verseNumber) =>
        latestHandlersRef.current.openVerseNote(verseNumber),
      openWordStudy: (...args) => {
        hideStrongPreview();
        latestHandlersRef.current.openWordStudy(...args);
      },
      showStrongPreview,
      hideStrongPreview,
      toggleInterlinearVerse: handleToggleInterlinearVerse,
      toggleInterlinearSettings: handleToggleInterlinearSettings,
      changeInterlinearShow: handleChangeInterlinearShow,
      // Toque numa palavra da faixa interlinear abre a ficha Strong dela.
      openInterlinearToken: (token, verseNumber, verseText) =>
        latestHandlersRef.current.openWordStudy(
          token.originalWord,
          verseNumber,
          verseText,
          token.strongCode,
          null,
          'numero-strong',
        ),
    }),
    [
      handleToggleInterlinearVerse,
      handleToggleInterlinearSettings,
      handleChangeInterlinearShow,
      showStrongPreview,
      hideStrongPreview,
      currentBook.id,
      currentBook.name,
      currentChapter,
      currentEdition.code,
      verses,
    ],
  );

  /*
   * Índices por versículo, recalculados só quando a base muda:
   * destaques de palavra e palavras ligadas ao original. Objetos de
   * versículos não afetados são reaproveitados entre recálculos,
   * para uma anotação numa palavra não re-renderizar as outras
   * linhas que também têm destaque.
   */
  const previousWordTonesRef = useRef(
    new Map<number, Record<number, VerseHighlightTone>>(),
  );
  const wordTonesByVerse = useMemo(() => {
    const result = new Map<number, Record<number, VerseHighlightTone>>();
    // Formato da chave vem de makeWordKey (módulo do Leitor):
    // livro:capítulo:versículo:edição:índice.
    const sampleParts = makeWordKey(1, 0).split(':');
    const prefix = `${sampleParts[0]}:${sampleParts[1]}:`;
    const editionId = sampleParts[3];
    for (const [key, tone] of Object.entries(wordHighlightsByKey)) {
      if (!key.startsWith(prefix)) continue;
      const parts = key.split(':');
      if (parts[3] !== editionId) continue;
      const verseNumber = Number(parts[2]);
      const wordIndex = Number(parts[4]);
      if (!Number.isInteger(verseNumber) || !Number.isInteger(wordIndex)) {
        continue;
      }
      const tones = result.get(verseNumber) ?? {};
      tones[wordIndex] = tone;
      result.set(verseNumber, tones);
    }
    for (const [verseNumber, tones] of result) {
      const previous = previousWordTonesRef.current.get(verseNumber);
      if (
        previous &&
        Object.keys(previous).length === Object.keys(tones).length &&
        Object.entries(tones).every(([idx, tone]) => previous[Number(idx)] === tone)
      ) {
        result.set(verseNumber, previous);
      }
    }
    return result;
    // makeWordKey só muda com livro/capítulo/edição, já nas dependências.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [wordHighlightsByKey, currentBook.id, currentChapter, currentEdition.id]);
  useEffect(() => {
    previousWordTonesRef.current = wordTonesByVerse;
  }, [wordTonesByVerse]);

  // Estilo/categoria das marcas de palavra por versículo, com o
  // mesmo reaproveitamento dos índices acima (25 dez 2026): antes
  // cada linha recebia um Object.fromEntries novo a cada render da
  // lista, o que furava a memoização da linha — qualquer mudança
  // no Leitor (selecionar versículo, subtítulos chegando, narração
  // andando) re-renderizava o capítulo inteiro, palavra por
  // palavra. Agora objeto só muda no versículo cuja marca mudou.
  const previousWordMetasRef = useRef(
    new Map<number, Record<number, MarcaMeta>>(),
  );
  const wordMetasByVerse = useMemo(() => {
    const result = new Map<number, Record<number, MarcaMeta>>();
    for (const [verseNumber, tones] of wordTonesByVerse) {
      const metas: Record<number, MarcaMeta> = {};
      for (const idx of Object.keys(tones)) {
        const meta = marcasMeta[makeWordKey(verseNumber, Number(idx))];
        if (meta) metas[Number(idx)] = meta;
      }
      if (Object.keys(metas).length > 0) result.set(verseNumber, metas);
    }
    for (const [verseNumber, metas] of result) {
      const previous = previousWordMetasRef.current.get(verseNumber);
      if (
        previous &&
        Object.keys(previous).length === Object.keys(metas).length &&
        Object.entries(metas).every(
          ([idx, meta]) => previous[Number(idx)] === meta,
        )
      ) {
        result.set(verseNumber, previous);
      }
    }
    return result;
    // makeWordKey só muda com livro/capítulo/edição, já nas dependências.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [wordTonesByVerse, marcasMeta, currentBook.id, currentChapter, currentEdition.id]);
  useEffect(() => {
    previousWordMetasRef.current = wordMetasByVerse;
  }, [wordMetasByVerse]);

  const previousLinkedRef = useRef(new Map<number, ReadonlySet<number>>());
  const linkedContentIndexesByVerse = useMemo(() => {
    const result = new Map<number, Set<number>>();
    for (const key of linkedWordKeys) {
      const [versePart, indexPart] = key.split(':');
      const verseNumber = Number(versePart);
      const contentIndex = Number(indexPart);
      if (!Number.isInteger(verseNumber) || !Number.isInteger(contentIndex)) {
        continue;
      }
      const indexes = result.get(verseNumber) ?? new Set<number>();
      indexes.add(contentIndex);
      result.set(verseNumber, indexes);
    }
    for (const [verseNumber, indexes] of result) {
      const previous = previousLinkedRef.current.get(verseNumber);
      if (
        previous &&
        previous.size === indexes.size &&
        [...indexes].every((index) => previous.has(index))
      ) {
        result.set(verseNumber, previous as Set<number>);
      }
    }
    return result;
  }, [linkedWordKeys]);
  useEffect(() => {
    previousLinkedRef.current = linkedContentIndexesByVerse;
  }, [linkedContentIndexesByVerse]);

  // Códigos Strong por versículo (número acima da palavra), mesmo
  // cuidado de reaproveitar objetos para a linha memoizada não
  // re-renderizar à toa. Desligado, mapa vazio e texto limpo.
  const previousStrongRef = useRef(
    new Map<number, Record<number, string>>(),
  );
  const strongCodesByVerse = useMemo(() => {
    const result = new Map<number, Record<number, string>>();
    {
      for (const [key, code] of strongAboveCodes) {
        const [versePart, indexPart] = key.split(':');
        const verseNumber = Number(versePart);
        const contentIndex = Number(indexPart);
        if (!Number.isInteger(verseNumber) || !Number.isInteger(contentIndex)) {
          continue;
        }
        const codes = result.get(verseNumber) ?? {};
        codes[contentIndex] = code;
        result.set(verseNumber, codes);
      }
      for (const [verseNumber, codes] of result) {
        const previous = previousStrongRef.current.get(verseNumber);
        if (
          previous &&
          Object.keys(previous).length === Object.keys(codes).length &&
          Object.entries(codes).every(
            ([idx, code]) => previous[Number(idx)] === code,
          )
        ) {
          result.set(verseNumber, previous);
        }
      }
    }
    return result;
  }, [strongAboveCodes]);
  useEffect(() => {
    previousStrongRef.current = strongCodesByVerse;
  }, [strongCodesByVerse]);

  return (
    <>
      {/* Área principal sempre centrada no texto bíblico — espaço máximo para leitura */}
      <div className="grid grid-cols-1 items-start">
        {/* Folha editorial do texto bíblico sem cabeçalho repetido acima */}
        <article className="@container w-full pb-6 pt-1 sm:pb-7 lg:pb-8">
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
          <div className={`pb-4 ${verseDensityClasses.list} ${twoColumns ? 'dalet-reader-two-columns' : ''}`}>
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
                const verseKey = makeVerseKey(
                  currentBook.id,
                  currentChapter,
                  verse.number,
                );
                const isSelected = selectedVerseNumber === verse.number;
                const isNarrated =
                  audioOpen &&
                  audioVerseNumber === verse.number &&
                  (audioStatus === 'playing' || audioStatus === 'paused');
                const interlinearTokens =
                  showInterlinear && interlinearStatus === 'ready'
                    ? interlinearTokensByVerse.get(verse.number)
                    : undefined;
                return (
                  <ReaderVerseRow
                    key={verse.number}
                    verse={verse}
                    verseKey={verseKey}
                    sectionHeading={chapterHeadings.get(verse.number)}
                    isFirstVerse={verse.number === verses[0]?.number}
                    isSelected={isSelected}
                    isFocused={
                      !isSelected && focusedVerseNumber === verse.number
                    }
                    isNarrated={isNarrated}
                    audioPlaying={isNarrated && audioStatus === 'playing'}
                    highlightTone={highlightsByKey[verseKey] ?? 'none'}
                    isFavorite={!!favoritesByKey[verseKey]}
                    hasNote={!!notesByKey[verseKey]}
                    hasExtraContent={extraContentVerses.has(verse.number)}
                    showInlineMarkers={showInlineMarkers}
                    annotationMode={annotationMode}
                    annotationTool={annotationTool}
                    fontSizePx={fontSizePx}
                    fontFamily={fontFamily}
                    headingFontFamily={headingFontFamily}
                    headingFontSizePercent={headingFontSizePercent}
                    textAlignment={textAlignment}
                    textWide={textWide}
                    verseGapPx={verseGapPx}
                    headingSpacingPercent={headingSpacingPercent}
                    rowClass={verseDensityClasses.row}
                    cleanReading={cleanReading}
                    lineHeight={lineHeight}
                    studyMode={studyMode}
                    modoSimples={modoSimples}
                    linkedContentIndexes={
                      linkedContentIndexesByVerse.get(verse.number) ??
                      EMPTY_LINKED_CONTENT_INDEXES
                    }
                    strongAboveWord={strongAboveWord}
                    strongAboveWordSizePercent={strongAboveWordSizePercent}
                    strongCodes={
                      strongCodesByVerse.get(verse.number) ??
                      EMPTY_STRONG_CODES
                    }
                    jesusTrechos={jesusTrechosByVerse[String(verse.number)]}
                    wordTones={
                      wordTonesByVerse.get(verse.number) ?? EMPTY_WORD_TONES
                    }
                    verseMeta={marcasMeta[verseKey] ?? null}
                    wordMetas={
                      wordMetasByVerse.get(verse.number) ?? EMPTY_WORD_METAS
                    }
                    faixaPendente={faixaInicio === verse.number}
                    showInterlinear={
                      showInterlinear && interlinearStatus === 'ready'
                    }
                    interlinearTokens={interlinearTokens}
                    interlinearMeaningByCode={
                      interlinearTokens
                        ? interlinearMeaningByCode
                        : EMPTY_INTERLINEAR_MEANINGS
                    }
                    testament={currentBook.testament}
                    interlinearShow={stableInterlinearShow}
                    interlinearExpanded={
                      interlinearOverrides[verse.number] ??
                      stableInterlinearShow.alwaysOpen
                    }
                    interlinearSettingsOpen={
                      interlinearSettingsVerse === verse.number
                    }
                    copied={copiedKey === `verse-${verse.number}`}
                    telaoEstado={telaoPorVersiculo[verse.number] ?? 'parado'}
                    handlers={rowHandlers}
                  />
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

      {/* Prévia do número Strong: balão pequeno um pouco acima da palavra, só leitura (o clique continua no número e
          abre o popup completo que já existe). */}
      {strongPreview && (
        <StrongPreviewBalloon
          code={strongPreview.code}
          content={strongPreview.content}
          left={strongPreview.left}
          top={strongPreview.top}
          side={strongPreview.side}
          cliqueTexto={modoSimples ? 'Clique na palavra para ver o significado completo.' : 'Clique na palavra para abrir o verbete completo.'}
        />
      )}
    </>
  );
}

/**
 * Um versículo do capítulo, memoizado (lote 2 de velocidade,
 * 14 dez 2026). Só re-renderiza quando algo DESTE versículo muda:
 * seleção/foco, narração, destaque, favorito, nota, palavra
 * destacada/ligada, faixa interlinear ou ajustes globais do texto
 * (letra, densidade, modo de anotações). O texto continua inteiro no
 * DOM — nada de virtualização — para busca do navegador, rolagem,
 * seleção e destaque de chegada seguirem como sempre.
 */
const ReaderVerseRow = memo(function ReaderVerseRow({
  verse,
  verseKey,
  sectionHeading,
  isFirstVerse,
  isSelected,
  isFocused,
  isNarrated,
  audioPlaying,
  highlightTone,
  isFavorite,
  hasNote,
  hasExtraContent,
  showInlineMarkers,
  annotationMode,
  annotationTool,
  fontSizePx,
  fontFamily,
  headingFontFamily,
  headingFontSizePercent,
  textAlignment,
  textWide,
  verseGapPx,
  headingSpacingPercent,
  rowClass,
  cleanReading,
  lineHeight,
  studyMode,
  modoSimples,
  linkedContentIndexes,
  strongAboveWord,
  strongAboveWordSizePercent,
  strongCodes,
  jesusTrechos,
  wordTones,
  verseMeta,
  wordMetas,
  faixaPendente,
  showInterlinear,
  interlinearTokens,
  interlinearMeaningByCode,
  testament,
  interlinearShow,
  interlinearExpanded,
  interlinearSettingsOpen,
  copied,
  telaoEstado,
  handlers,
}: ReaderVerseRowProps) {
  const highlightOption = VERSE_HIGHLIGHT_OPTIONS.find(
    (opt) => opt.id === highlightTone,
  );
  const hasVerseMarker =
    isFavorite || hasNote || highlightTone !== 'none' || hasExtraContent;
  const textAlign =
    textAlignment === 'justificado'
      ? 'justify'
      : textAlignment === 'centralizado'
        ? 'center'
        : textAlignment === 'direita'
          ? 'right'
          : 'left';
  // Subtítulo: no justificado fica à esquerda, alinhado ao
  // início do texto (justificar título curto não faz sentido);
  // nos demais acompanha o alinhamento escolhido.
  const headingTextAlign =
    textAlignment === 'justificado' ? 'left' : textAlign;
  // Seleção separada (20 dez 2026): mouse sobre a palavra seleciona
  // só a palavra; mouse sobre o número Strong seleciona só o
  // número e abre a prévia, sem pintar o texto bíblico junto.
  const [hoverStrong, setHoverStrong] = useState<{
    idx: number;
    kind: 'palavra' | 'numero';
  } | null>(null);
  return (
      <div style={{ marginTop: isFirstVerse ? 0 : verseGapPx }}>
        {sectionHeading && (
          <h3
            title="Subtítulo de seção: Almeida 1911 (domínio público), ortografia atualizada. Não faz parte do texto bíblico."
            className={`font-serif font-semibold ${
              cleanReading
                ? 'text-[var(--dalet-reader-text)]'
                : 'text-[var(--dalet-reader-heading)]'
            } ${
              textAlignment === 'centralizado'
                ? 'px-1'
                : textAlignment === 'direita'
                  ? textWide
                    ? 'pl-1 pr-[30px] sm:pr-[34px]'
                    : 'pl-1 pr-[46px] sm:pr-[54px]'
                  : textWide
                    ? 'pl-[30px] sm:pl-[34px] pr-1'
                    : 'pl-[46px] sm:pl-[54px] pr-1'
            } leading-snug`}
            style={{
              fontSize: `${readerHeadingFontSizePx(fontSizePx, headingFontSizePercent)}px`,
              textAlign: headingTextAlign,
              marginTop: `${((isFirstVerse ? 4 : 20) * headingSpacingPercent) / 100}px`,
              marginBottom: `${(8 * headingSpacingPercent) / 100}px`,
              scrollMarginTop:
                'calc(var(--dalet-reader-sticky-height, 0px) + 16px)',
              ...readerFontFamilyStyle(headingFontFamily),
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
        className={`rounded-lg ${rowClass} transition-colors duration-150 ${
          verseMeta && verseMeta.estilo !== 'marca'
            ? verseMeta.estilo === 'caixa'
              ? `outline outline-2 outline-offset-1 ${HIGHLIGHT_STROKE_CLASS[highlightTone]}`
              : ''
            : highlightOption?.surfaceClass || ''
        } ${faixaPendente ? 'ring-2 ring-[var(--dalet-gold-600)]' : ''} ${
    isNarrated && highlightTone === 'none'
            ? 'bg-[var(--dalet-gold-100)]/65'
            : ''
        }`}
      >
        <div className={`flex items-start ${textAlignment === 'direita' ? 'flex-row-reverse ' : ''}${textWide ? 'gap-1.5 sm:gap-2' : 'gap-2.5 sm:gap-3.5'}`}>
          {/* Coluna esquerda: número discreto do versículo + pontinho de sinalização */}
          <div className={`${textWide ? 'w-6' : 'w-7'} shrink-0 pt-[0.26em] flex flex-col items-center gap-1 select-none`}>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                if (annotationMode) {
                  handlers.applyVerseAnnotation(verse.number);
                } else {
                  handlers.verseNumberClick(verse.number);
                }
              }}
              aria-label={`Mostrar a barrinha de propriedades do versículo ${verse.number} — cores, compartilhar, copiar, favoritar e anotar${modoSimples ? '' : ' e estudo'}${showInlineMarkers && hasExtraContent ? '. Tem comentário ou estudo ligado a ele' : ''}`}
              title="Barrinha de propriedades deste versículo"
              className={`inline-flex items-center justify-center cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)] ${
                highlightTone !== 'none' && highlightOption
                  ? `h-6 w-6 rounded-full border text-xs font-bold text-[var(--dalet-olive-950)] ${highlightOption.swatchClass}`
                  : isSelected || isFocused
                    ? 'h-6 w-6 rounded-full bg-[var(--dalet-gold-600)] text-xs font-bold text-white lg:h-7 lg:w-7'
                    : cleanReading
                    ? 'min-h-[24px] min-w-[24px] rounded-full text-[13px] font-medium text-[var(--dalet-reader-text)] hover:bg-[var(--dalet-gold-100)]'
                    : 'min-h-[24px] min-w-[24px] rounded-full text-[13px] font-medium text-[var(--dalet-verse-number)] hover:bg-[var(--dalet-gold-100)]'
              }`}
            >
              {verse.number}
            </button>

            {highlightTone !== 'none' && verseMeta?.estilo === 'margem' && (
              <span
                aria-hidden="true"
                title="Marca com símbolo na margem"
                className={`text-[13px] leading-none ${HIGHLIGHT_STROKE_CLASS[highlightTone]}`}
              >
                ◆
              </span>
            )}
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
                if (
                  annotationTool === 'note' ||
                  annotationTool === 'favorite' ||
                  annotationTool === 'range'
                ) {
                  handlers.applyVerseAnnotation(verse.number);
                }
                return;
              }
              handlers.selectVerse(verse.number);
            }}
            onMouseUp={() => handlers.captureVerseSelection(verse.number)}
            onTouchEnd={() => handlers.captureVerseSelection(verse.number)}
            onKeyUp={() => handlers.captureVerseSelection(verse.number)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                if (!annotationMode) {
                  handlers.selectVerse(verse.number);
                }
              }
            }}
            aria-pressed={isSelected}
            className="flex-1 min-w-0 text-left select-text cursor-pointer focus-visible:outline-none"
          >
            <p
              className={`text-[var(--dalet-reader-text)] ${
                highlightTone !== 'none' && verseMeta?.estilo === 'sublinhado'
                  ? `underline decoration-[3px] underline-offset-4 ${HIGHLIGHT_STROKE_CLASS[highlightTone]}`
                  : ''
              }`}
              style={{
                fontSize: `${fontSizePx}px`,
                // Com o número Strong acima, a linha ganha respiro
                // uniforme para o número não encostar na linha de
                // cima (número maior, respiro um pouco maior);
                // espaçamento maior escolhido no Aa continua.
                lineHeight: strongAboveWord
                  ? readerStrongAboveLineHeight(
                      lineHeight,
                      strongAboveWordSizePercent,
                    )
                  : lineHeight,
                textAlign,
                // Tamanho do número escolhido no Aa (− e +, salvo).
                ['--dalet-strong-above-scale' as string]:
                  strongAboveWordSizePercent / 100,
                ...readerFontFamilyStyle(fontFamily),
              } as CSSProperties}
            >
              {isNarrated && audioPlaying && (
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
                  const isJesusWord =
                    !cleanReading &&
                    indicesPalavrasJesus(verse.text, jesusTrechos).has(idx);
                  const jesusClass = isJesusWord
                    ? 'text-[var(--dalet-jesus-words)]'
                    : '';
                  if (part.isSpace) return <span key={idx}>{part.text}</span>;
                  const wordTone = wordTones[idx] ?? 'none';
                  const wordMeta = wordMetas[idx];
                  const wordClass =
                    wordTone === 'none' || !wordMeta || wordMeta.estilo === 'marca'
                      ? WORD_HIGHLIGHT_CLASS[wordTone]
                      : wordMeta.estilo === 'sublinhado'
                        ? `underline decoration-[3px] underline-offset-4 ${HIGHLIGHT_STROKE_CLASS[wordTone]}`
                        : wordMeta.estilo === 'caixa'
                          ? `outline outline-2 outline-offset-1 rounded-[3px] px-[1px] ${HIGHLIGHT_STROKE_CLASS[wordTone]}`
                          : '';
                  const wordSymbol =
                    wordTone !== 'none' && wordMeta?.estilo === 'margem' ? (
                      <span
                        aria-hidden="true"
                        className={`mr-0.5 text-[0.7em] ${HIGHLIGHT_STROKE_CLASS[wordTone]}`}
                      >
                        ◆
                      </span>
                    ) : null;
                  // Número Strong acima da palavra (Aa): só palavra
                  // com código confirmado ganha o ruby; sem código,
                  // a palavra fica exatamente como sempre. Clicar/
                  // tocar no número segue o caminho de sempre, já
                  // com o verbete deste Strong aberto (Estudo) ou o
                  // significado (Simples) — o popup completo
                  // existente, sem caminho duplicado. Tocar na
                  // palavra segue o mesmo caminho, salvo nome
                  // reconhecido do dicionário de nomes, que abre o
                  // verbete completo dele (21 dez 2026).
                  // Seleção separada: mouse na palavra pinta só a
                  // palavra; mouse no número pinta só o número e
                  // abre a prévia um pouco acima da palavra. No modo
                  // de anotações nada disso entra: o toque continua
                  // marcando/anotando como sempre.
                  const codigoConfirmado =
                    part.contentIndex !== null
                      ? strongCodes[part.contentIndex]
                      : undefined;
                  const strongCode = strongAboveWord ? codigoConfirmado : undefined;
                  const strongInterativo =
                    !!strongCode && !!part.clean && !annotationMode;
                  const previaInterativa =
                    !!codigoConfirmado && !!part.clean && !annotationMode;
                  const numeroSelecionado =
                    strongInterativo &&
                    hoverStrong?.idx === idx &&
                    hoverStrong.kind === 'numero';
                  const palavraSelecionada =
                    strongInterativo &&
                    hoverStrong?.idx === idx &&
                    hoverStrong.kind === 'palavra';
                  const wordContent = strongCode ? (
                    <ruby
                      className={`dalet-strong-ruby${strongInterativo ? ' dalet-strong-interativo' : ''}`}
                    >
                      {wordSymbol}
                      {strongInterativo ? (
                        <span
                          onMouseEnter={(e) => {
                            setHoverStrong({ idx, kind: 'palavra' });
                            const rect = e.currentTarget.getBoundingClientRect();
                            handlers.showStrongPreview(codigoConfirmado!, {
                              left: rect.left, right: rect.right, top: rect.top, bottom: rect.bottom,
                            });
                          }}
                        >
                          {part.text}
                        </span>
                      ) : (
                        part.text
                      )}
                      <rt
                        aria-hidden="true"
                        className={
                          numeroSelecionado
                            ? 'dalet-strong-rt-selecionado'
                            : undefined
                        }
                        onMouseEnter={
                          strongInterativo
                            ? (e) => {
                                setHoverStrong({ idx, kind: 'numero' });
                                const rect =
                                  e.currentTarget.getBoundingClientRect();
                                handlers.showStrongPreview(strongCode, {
                                  left: rect.left,
                                  right: rect.right,
                                  top: rect.top,
                                  bottom: rect.bottom,
                                });
                              }
                            : undefined
                        }
                      >
                        {strongCode}
                      </rt>
                    </ruby>
                  ) : (
                    <>
                      {wordSymbol}
                      {part.text}
                    </>
                  );
                  if (annotationMode) {
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handlers.applyWordAnnotation(verse.number, idx);
                        }}
                        aria-label={
                          annotationTool === 'note'
                            ? `Anotar o versículo ${verse.number}`
                            : annotationTool === 'eraser'
                              ? `Apagar marcação de ${part.text}`
                              : annotationTool === 'favorite'
                                ? `Favoritar o versículo ${verse.number}`
                                : annotationTool === 'range'
                                  ? `Marcar faixa a partir do versículo ${verse.number}`
                                  : `Destacar a palavra ${part.text}`
                        }
                        className={`cursor-pointer rounded-sm hover:outline hover:outline-1 hover:outline-[var(--dalet-gold-600)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)] ${wordClass} ${jesusClass}`}
                      >
                        {wordContent}
                      </button>
                    );
                  }
                  if (!part.clean)
                    return (
                      <span key={idx} className={`${wordClass} ${jesusClass}`}>
                        {wordContent}
                      </span>
                    );
                  const isLinkedWord =
                    studyMode &&
                    !cleanReading &&
                    part.contentIndex !== null &&
                    linkedContentIndexes.has(part.contentIndex);
                  return (
                    <button
                      key={idx}
                      type="button"
                      onMouseEnter={
                        previaInterativa && !strongCode
                          ? (e) => {
                              const rect = e.currentTarget.getBoundingClientRect();
                              handlers.showStrongPreview(codigoConfirmado!, {
                                left: rect.left, right: rect.right, top: rect.top, bottom: rect.bottom,
                              });
                            }
                          : undefined
                      }
                      onFocus={
                        previaInterativa
                          ? (e) => {
                              const rect = e.currentTarget.getBoundingClientRect();
                              handlers.showStrongPreview(codigoConfirmado!, {
                                left: rect.left, right: rect.right, top: rect.top, bottom: rect.bottom,
                              });
                            }
                          : undefined
                      }
                      onBlur={previaInterativa ? () => handlers.hideStrongPreview() : undefined}
                      onMouseLeave={
                        previaInterativa
                          ? () => {
                              setHoverStrong((prev) =>
                                prev?.idx === idx ? null : prev,
                              );
                              handlers.hideStrongPreview();
                            }
                          : undefined
                      }
                      onClick={(e) => {
                        e.stopPropagation();
                        // Toque no NÚMERO Strong (o <rt> acima da
                        // palavra) segue o caminho de sempre: ficha
                        // daquele Strong. Toque na PALAVRA também,
                        // salvo nome reconhecido do dicionário de
                        // nomes, que o Leitor abre completo
                        // (redesign DALET | NOMES, 21 dez 2026).
                        const tocouNumero =
                          strongInterativo &&
                          (e.target as HTMLElement).closest('rt') !== null;
                        handlers.openWordStudy(
                          part.clean,
                          verse.number,
                          verse.text,
                          codigoConfirmado,
                          part.contentIndex,
                          tocouNumero ? 'numero-strong' : 'palavra',
                        );
                      }}
                      aria-label={
                        modoSimples
                          ? codigoConfirmado
                            ? `Ver o significado de ${part.clean}, Strong ${codigoConfirmado}`
                            : `Ver o significado de ${part.clean}`
                          : codigoConfirmado
                            ? `Estudar a palavra ${part.clean}, Strong ${codigoConfirmado}`
                            : `Estudar a palavra ${part.clean}`
                      }
                      // Com número Strong, sem título nativo: a
                      // frase do sistema aparecia por cima da
                      // prévia ao passar o mouse no número (print
                      // de Genildo, 20 dez 2026). O nome acessível
                      // fica no aria-label acima; a prévia e o
                      // clique no popup completo seguem iguais.
                      // Sem número, o título de sempre continua.
                      title={
                        codigoConfirmado
                          ? undefined
                          : modoSimples
                            ? `Significado de “${part.clean}”`
                            : `Estudar “${part.clean}” — ocorrências em toda a Bíblia`
                      }
                      className={`cursor-pointer rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)] ${wordClass} ${
                        // Com número Strong, a pintura da palavra é
                        // por estado (só palavra × só número); sem
                        // número, o hover de sempre.
                        strongInterativo
                          ? palavraSelecionada
                            ? 'bg-[var(--dalet-gold-100)] text-[var(--dalet-olive-950)]'
                            : ''
                          : 'hover:bg-[var(--dalet-gold-100)] hover:text-[var(--dalet-olive-950)]'
                      } ${
                        isJesusWord && !palavraSelecionada
                          ? 'text-[var(--dalet-jesus-words)]'
                          : isLinkedWord && !palavraSelecionada
                            ? 'text-[var(--dalet-linked-word)]'
                            : ''
                      }`}
                    >
                      {wordContent}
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
        {showInterlinear && (
          <div className="pl-[38px] sm:pl-[42px]">
            {(interlinearTokens?.length ?? 0) > 0 ? (
              <Suspense fallback={null}>
              <ReaderInterlinearStrip
                tokens={interlinearTokens ?? []}
                meaningByCode={interlinearMeaningByCode}
                testament={testament}
                verseNumber={verse.number}
                verseText={verse.text}
                show={interlinearShow}
                expanded={interlinearExpanded}
                onToggleExpanded={handlers.toggleInterlinearVerse}
                settingsOpen={interlinearSettingsOpen}
                onToggleSettings={handlers.toggleInterlinearSettings}
                onChangeShow={handlers.changeInterlinearShow}
                onOpenToken={handlers.openInterlinearToken}
              />
              </Suspense>
            ) : (
              <p className="mt-1.5 text-xs text-[var(--dalet-ink-subtle)]">
                Sem palavras do original para este
                versículo.
              </p>
            )}
          </div>
        )}

        {/* Barrinha de propriedades logo abaixo do versículo
            selecionado (pedido de Genildo, 13 dez 2026): tocar
            fora da palavra abre SÓ esta barrinha — cores,
            compartilhar, copiar, favoritar, o lápis de anotar
            (editor completo do Caderno) e Estudo & Exegese.
            Correção do print de 17 dez 2026 (Gênesis 1): no
            celular a barrinha quebra em duas linhas dentro da
            tela, sem corte à direita nem rolagem horizontal da
            página; "Estudo & Exegese" desce inteiro. Fecha tocando
            de novo no versículo, com Escape ou tocando fora; tocar
            em outro versículo troca a barrinha para ele (Leitor). */}
        {isSelected && !annotationMode && (
          <div data-dalet-verse-bar="true" className="mt-1.5 ml-0 sm:ml-[42px] flex max-w-full flex-wrap items-center gap-1 rounded-2xl sm:rounded-full border border-[var(--dalet-border)] bg-[var(--dalet-surface)] px-1.5 py-1 shadow-sm">
            {VERSE_HIGHLIGHT_OPTIONS.map((opt) => {
              const active = highlightTone === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => handlers.changeHighlight(opt.id, verseKey)}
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
              onClick={() => handlers.shareVerse(verse.number)}
              aria-label="Compartilhar versículo"
              title="Compartilhar versículo"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[var(--dalet-olive-900)] hover:bg-[var(--dalet-ivory)] cursor-pointer touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
            >
              <DaletIcon name="share" size={15} />
            </button>

            <button
              type="button"
              onClick={() => handlers.copyVerse(verse.number)}
              aria-label="Copiar versículo"
              title="Copiar versículo"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[var(--dalet-olive-900)] hover:bg-[var(--dalet-ivory)] cursor-pointer touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
            >
              <DaletIcon
                name={
                  copied ? 'check' : 'copy'
                }
                size={15}
              />
            </button>

            <button
              type="button"
              onClick={() => handlers.toggleFavorite(verse)}
              aria-label={isFavorite ? 'Remover favorito' : 'Favoritar versículo'}
              aria-pressed={isFavorite}
              title={isFavorite ? 'Remover favorito' : 'Favoritar'}
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[var(--dalet-olive-900)] hover:bg-[var(--dalet-ivory)] cursor-pointer touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
            >
              <DaletIcon
                name="star"
                size={15}
                className={
                  isFavorite
                    ? 'fill-[var(--dalet-gold-500)] text-[var(--dalet-gold-600)]'
                    : ''
                }
              />
            </button>

            <button
              type="button"
              onClick={() => handlers.openVerseNote(verse.number)}
              aria-label={hasNote
                ? 'Editar anotação deste versículo no Caderno'
                : 'Anotar este versículo no Caderno'}
              title={hasNote ? 'Editar anotação no Caderno' : 'Anotar no Caderno'}
              className="inline-flex h-9 shrink-0 items-center gap-1 rounded-full px-2 text-xs font-semibold text-[var(--dalet-olive-900)] hover:bg-[var(--dalet-ivory)] cursor-pointer touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
            >
              <DaletIcon name="pencil" size={15} />
              <span>Anotar</span>
            </button>


            <button
              type="button"
              onClick={() => handlers.startAudioFromVerse(verse.number)}
              aria-label={`Ouvir a partir do versículo ${verse.number}`}
              title="Ouvir daqui"
              className="inline-flex h-9 shrink-0 items-center gap-1 rounded-full px-2 text-xs font-semibold text-[var(--dalet-olive-900)] hover:bg-[var(--dalet-ivory)] cursor-pointer touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
            >
              <DaletIcon name="volume" size={15} />
              <span>Ouvir daqui</span>
            </button>

            {!modoSimples && (
              <>
            <span
              aria-hidden="true"
              className="mx-0.5 h-5 w-px shrink-0 bg-[var(--dalet-border)]"
            />

            <button
              type="button"
              onClick={() => handlers.openPanelTab('contexto')}
              aria-label="Abrir Estudo e Exegese deste versículo"
              title="Estudo & Exegese"
              className="inline-flex h-8 shrink-0 items-center gap-1 rounded-full px-2 text-xs font-semibold text-[var(--dalet-olive-900)] hover:bg-[var(--dalet-ivory)] cursor-pointer touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
            >
              <DaletIcon name="compass" size={15} />
              <span>Estudo &amp; Exegese</span>
            </button>

            <button
              type="button"
              onClick={() => handlers.enviarTelao(verse)}
              disabled={telaoEstado === 'enviando'}
              aria-label={`Enviar o versículo ${verse.number} ao telão`}
              title="Enviar ao telão"
              className="inline-flex h-8 shrink-0 items-center gap-1 rounded-full px-2 text-xs font-semibold text-[var(--dalet-olive-900)] hover:bg-[var(--dalet-ivory)] cursor-pointer touch-manipulation disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
            >
              <DaletIcon name="monitor" size={15} />
              <span>
                {telaoEstado === 'enviando'
                  ? 'Enviando…'
                  : telaoEstado === 'enviado'
                    ? 'No telão'
                    : telaoEstado === 'erro'
                      ? 'Telão: tente de novo'
                      : 'Enviar ao telão'}
              </span>
            </button>
              </>
            )}
          </div>
        )}
      </div>
      </div>
  );
});
