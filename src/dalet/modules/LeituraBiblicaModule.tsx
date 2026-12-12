import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { ReaderBookSelector } from '../components/ReaderBookSelector';
import {
  VerseStudyPanel,
  type VerseAnnotation,
} from '../components/VerseStudyPanel';
import {
  WordStudySheet,
  type WordStudyContext,
} from '../components/WordStudySheet';

const VerseScopeSheet = lazy(() =>
  import('../components/VerseScopeSheet').then((m) => ({
    default: m.VerseScopeSheet,
  })),
);
import {
  enrichOccurrencesWithSamples,
  fetchVerseStrongTokens,
  splitVerseWords,
  type VerseStrongOccurrence,
} from '../services/wordStudyService';
import {
  BIBLICAL_BOOKS,
  VERSE_HIGHLIGHT_OPTIONS,
  type BiblicalBook,
  type ReaderVerse,
  type VerseHighlightTone,
} from '../data/biblicalBooks';
import {
  BIBLE_TRANSLATIONS,
  getBiblicalTextService,
  type BibleTranslationId,
} from '../services/biblicalTextService';
import {
  READER_DEFAULT_FONT_SIZE_PX,
  READER_STORAGE_KEYS,
  loadReaderFavorites,
  loadReaderHighlights,
  loadReaderHistory,
  loadReaderNotes,
  loadReaderPosition,
  loadReaderWordHighlights,
  persistClearHistory,
  persistFavoriteToggle,
  persistHighlightChange,
  persistHistoryVisit,
  persistNoteChange,
  persistReaderPosition,
  persistWordHighlightChange,
  type ReaderFavoriteEntry,
  type ReaderHistoryEntry,
  type ReaderPositionState,
} from '../services/readerPersistenceService';
import {
  ChapterAudioBar,
  type ChapterAudioStatus,
} from '../components/ChapterAudioBar';
import {
  getNextAudioSpeed,
  isChapterSpeechSupported,
  listPortugueseVoices,
  loadChapterAudioPreferences,
  normalizeVerseForSpeech,
  persistChapterAudioPreferences,
  pickPreferredPortugueseVoice,
  type ChapterAudioPreferences,
} from '../services/chapterAudioService';
import { useDaletHomeTheme } from '../services/homeTheme';
import {
  headingsForChapter,
  loadSectionHeadings,
  type SectionHeading,
} from '../services/sectionHeadingsService';
import { publishStudyHandoff } from '../services/studyContextBridge';
import type { DaletModuleId, DaletModuleProps } from '../types/navigation';
import { DaletBottomSheet, DaletButton, DaletIcon, DaletSearchInput } from '../ui';

const MIN_FONT_SIZE = 15;
const MAX_FONT_SIZE = 24;

/** Fundo do destaque por palavra (modo de anotações, modelo Strong). */
const WORD_HIGHLIGHT_CLASS: Record<VerseHighlightTone, string> = {
  none: '',
  gold: 'bg-[#F7E7A8]/85 dark:bg-[#6B5716]/70 rounded-[3px] px-[1px]',
  olive: 'bg-[#CFE3C0]/90 dark:bg-[#33502E]/75 rounded-[3px] px-[1px]',
  ivory: 'bg-[#F5D9BE]/90 dark:bg-[#6B4526]/75 rounded-[3px] px-[1px]',
  slate: 'bg-[#C9D9EC]/90 dark:bg-[#33506E]/75 rounded-[3px] px-[1px]',
};

function makeVerseKey(bookId: string, chapter: number, verse: number): string {
  return `${bookId}:${chapter}:${verse}`;
}

/**
 * Texto compartilhado de um versículo: o texto do versículo seguido da
 * referência. Antes o compartilhamento copiava só a referência
 * ("Gênesis 1:1 (ARC) — DALET ESTUDOS"), sem o texto do versículo, e nunca
 * abria o compartilhamento nativo do celular — parecia não funcionar.
 */
export function buildVerseShareText(reference: string, verseText: string): string {
  const text = verseText.trim();
  return text ? `"${text}"\n${reference}` : reference;
}

export default function LeituraBiblicaModule({
  selectedTool,
  onSelectTool,
  onNavigateModule,
}: DaletModuleProps) {
  const [homeTheme, toggleHomeTheme] = useDaletHomeTheme();
  const bibleService = useMemo(() => getBiblicalTextService(), []);
  const [initialPosition] = useState<ReaderPositionState>(() => loadReaderPosition());

  const initialBook =
    BIBLICAL_BOOKS.find((b) => b.id === initialPosition.bookId) ??
    BIBLICAL_BOOKS.find((b) => b.id === 'gen') ??
    BIBLICAL_BOOKS[0];

  const [currentBook, setCurrentBook] = useState<BiblicalBook>(initialBook);
  const [currentChapter, setCurrentChapter] = useState<number>(
    Math.min(Math.max(1, initialPosition.chapter), initialBook.chapters),
  );
  const [selectedEditionId, setSelectedEditionId] = useState<BibleTranslationId>(
    initialPosition.translationId,
  );
  const [fontSizePx, setFontSizePx] = useState<number>(initialPosition.fontSizePx);
  // O Leitor abre limpo, só com o texto (pedido de Genildo, 12 dez 2026):
  // nenhum versículo vem pré-selecionado mostrando propriedades/barra de
  // ações. selectedVerseNumber só nasce do toque do usuário no versículo
  // ou no número dele. focusedVerseNumber é só o destaque de chegada
  // (busca, ocorrência, Descobrir, seletor): rola até o versículo e o
  // realça, sem abrir painel nem barra de propriedades.
  const [selectedVerseNumber, setSelectedVerseNumber] = useState<number | null>(
    null,
  );
  const [focusedVerseNumber, setFocusedVerseNumber] = useState<number | null>(
    null,
  );
  const pendingFocusScrollRef = useRef<number | null>(null);
  const [bookSelectorOpen, setBookSelectorOpen] = useState<boolean>(false);
  const [studyPanelOpen, setStudyPanelOpen] = useState<boolean>(false);
  const [verseScopeOpen, setVerseScopeOpen] = useState<boolean>(false);
  const [chapterSearchOpen, setChapterSearchOpen] = useState<boolean>(false);
  const [chapterSearchQuery, setChapterSearchQuery] = useState<string>('');
  const [panelTabRequest, setPanelTabRequest] = useState<{
    tab: 'contexto' | 'salvos' | 'historico';
    focusNote?: boolean;
    nonce: number;
  } | null>(null);
  const [typographyOpen, setTypographyOpen] = useState<boolean>(false);
  const [settingsOpen, setSettingsOpen] = useState<boolean>(false);
  const [lineDensity, setLineDensity] = useState<'compacto' | 'confortavel' | 'amplo'>('confortavel');
  const [showInlineMarkers, setShowInlineMarkers] = useState<boolean>(true);
  const toolbarPopoversRef = useRef<HTMLDivElement | null>(null);

  const [verses, setVerses] = useState<ReaderVerse[]>([]);
  // Subtítulos de seção (Almeida 1911, domínio público, ortografia
  // atualizada), carregados por livro sob demanda.
  const [sectionHeadings, setSectionHeadings] = useState<SectionHeading[]>(
    [],
  );
  useEffect(() => {
    let active = true;
    loadSectionHeadings(currentBook.id).then((headings) => {
      if (active) setSectionHeadings(headings);
    });
    return () => {
      active = false;
    };
  }, [currentBook.id]);
  const chapterHeadings = useMemo(
    () => headingsForChapter(sectionHeadings, currentChapter),
    [sectionHeadings, currentChapter],
  );
  const [loadingChapter, setLoadingChapter] = useState<boolean>(true);
  const [chapterError, setChapterError] = useState<string | null>(null);
  const [chapterFromCache, setChapterFromCache] = useState<boolean>(false);
  const [reloadToken, setReloadToken] = useState<number>(0);

  const [highlightsByKey, setHighlightsByKey] = useState<
    Record<string, VerseHighlightTone>
  >(() => loadReaderHighlights());
  const [wordHighlightsByKey, setWordHighlightsByKey] = useState<
    Record<string, VerseHighlightTone>
  >(() => loadReaderWordHighlights());
  // Modo de anotações (modelo Strong): barra de ferramentas escura no
  // topo, marcador/borracha/desfazer e anotação escrita, com o texto
  // visível. Tudo fica neste aparelho, sem sincronização.
  const [annotationMode, setAnnotationMode] = useState<boolean>(false);
  const [annotationTool, setAnnotationTool] = useState<
    'marker' | 'eraser' | 'note'
  >('marker');
  const [annotationTone, setAnnotationTone] =
    useState<VerseHighlightTone>('gold');
  const [annotationHelpOpen, setAnnotationHelpOpen] = useState<boolean>(false);
  const [annotationNoteVerse, setAnnotationNoteVerse] = useState<number | null>(
    null,
  );
  const [annotationNoteDraft, setAnnotationNoteDraft] = useState<string>('');
  const [annotationUndoStack, setAnnotationUndoStack] = useState<
    Array<
      | { kind: 'verse-highlight'; key: string; previousTone: VerseHighlightTone }
      | { kind: 'word-highlight'; key: string; previousTone: VerseHighlightTone }
      | { kind: 'note'; verseNumber: number; previousText: string }
    >
  >([]);
  const [favoritesByKey, setFavoritesByKey] = useState<
    Record<string, ReaderFavoriteEntry>
  >(() => loadReaderFavorites());
  const [notesByKey, setNotesByKey] = useState<Record<string, VerseAnnotation>>(() =>
    loadReaderNotes(),
  );
  const [readingHistory, setReadingHistory] = useState<ReaderHistoryEntry[]>(() =>
    loadReaderHistory(),
  );
  const [storageNotice, setStorageNotice] = useState<string | null>(null);
  const [shareNotice, setShareNotice] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [selectedTerm, setSelectedTerm] = useState<string>('');
  // Estudo da palavra clicada (bottom sheet de baixo para cima).
  const [wordStudy, setWordStudy] = useState<
    (WordStudyContext & { initialStrongCode?: string | null }) | null
  >(null);
  // Ocorrências dos Strong do versículo selecionado (painel de estudo).
  const [verseOccurrences, setVerseOccurrences] = useState<
    VerseStrongOccurrence[] | undefined
  >(undefined);
  const [verseOccurrencesLoading, setVerseOccurrencesLoading] =
    useState<boolean>(false);

  const hasSeededInitialHistoryRef = useRef(false);

  // Áudio do capítulo (Fase 3A — síntese de voz do aparelho)
  const [audioOpen, setAudioOpen] = useState<boolean>(false);
  const [audioStatus, setAudioStatus] = useState<ChapterAudioStatus>('idle');
  const [audioVerseNumber, setAudioVerseNumber] = useState<number | null>(null);
  const [audioError, setAudioError] = useState<string | null>(null);
  const [audioPrefs, setAudioPrefs] = useState<ChapterAudioPreferences>(() =>
    loadChapterAudioPreferences(),
  );
  const [audioVoices, setAudioVoices] = useState<SpeechSynthesisVoice[]>(() =>
    listPortugueseVoices(),
  );
  const playbackTokenRef = useRef(0);
  const versesRef = useRef<ReaderVerse[]>(verses);
  const audioPrefsRef = useRef<ChapterAudioPreferences>(audioPrefs);
  const audioVoicesRef = useRef<SpeechSynthesisVoice[]>(audioVoices);
  versesRef.current = verses;
  audioPrefsRef.current = audioPrefs;
  audioVoicesRef.current = audioVoices;

  const reportWriteResult = (result: { ok: boolean; error?: string }) => {
    if (!result.ok) {
      setStorageNotice(
        'Não foi possível gravar no armazenamento local deste navegador. Os dados continuam disponíveis nesta sessão.',
      );
    } else if (storageNotice) {
      setStorageNotice(null);
    }
  };

  // Fecha popovers de tipografia e configurações ao clicar fora ou pressionar Escape
  useEffect(() => {
    if (!typographyOpen && !settingsOpen) return;

    const handlePointerDown = (event: MouseEvent) => {
      if (
        toolbarPopoversRef.current &&
        !toolbarPopoversRef.current.contains(event.target as Node)
      ) {
        setTypographyOpen(false);
        setSettingsOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setTypographyOpen(false);
        setSettingsOpen(false);
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [typographyOpen, settingsOpen]);

  // Sincroniza quando outro micronúcleo solicita abrir uma referência específica no Leitor
  useEffect(() => {
    if (!selectedTool || selectedTool.targetModuleId !== 'leitura-biblica') return;
    const resolved = bibleService.resolveReference(selectedTool.title);
    if (!resolved) return;

    setCurrentBook(resolved.book);
    setCurrentChapter(resolved.chapter);
    setSelectedVerseNumber(null);
    setFocusedVerseNumber(resolved.verse);
    pendingFocusScrollRef.current = resolved.verse;
    setStudyPanelOpen(false);
    setVerseScopeOpen(false);

    const posRes = persistReaderPosition({
      bookId: resolved.book.id,
      chapter: resolved.chapter,
      translationId: selectedEditionId,
      selectedVerseNumber: resolved.verse,
      fontSizePx,
    });
    reportWriteResult(posRes.result);

    const histRes = persistHistoryVisit(
      {
        book: resolved.book,
        chapter: resolved.chapter,
        verse: resolved.verse,
        translationId: selectedEditionId,
      },
      readingHistory,
    );
    setReadingHistory(histRes.next);
    reportWriteResult(histRes.result);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bibleService, selectedTool]);

  // Sincroniza atualizações feitas em outras abas do mesmo navegador
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const handleStorage = (event: StorageEvent) => {
      if (event.key === READER_STORAGE_KEYS.highlights) {
        setHighlightsByKey(loadReaderHighlights());
      } else if (event.key === READER_STORAGE_KEYS.favorites) {
        setFavoritesByKey(loadReaderFavorites());
      } else if (event.key === READER_STORAGE_KEYS.notes) {
        setNotesByKey(loadReaderNotes());
      } else if (event.key === 'dalet_reader_word_highlights_v1') {
        setWordHighlightsByKey(loadReaderWordHighlights());
      } else if (event.key === READER_STORAGE_KEYS.history) {
        setReadingHistory(loadReaderHistory());
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  // Carrega sob demanda apenas o capítulo e tradução selecionados no Supabase (com cache e deduplicação)
  useEffect(() => {
    let active = true;
    setLoadingChapter(true);
    setChapterError(null);

    bibleService
      .getChapterVerses(currentBook.id, currentChapter, selectedEditionId)
      .then((chapterResult) => {
        if (!active) return;
        const mapped: ReaderVerse[] = chapterResult.verses.map((v) => ({
          number: v.verseNumber,
          text: v.text,
          isDemo: false,
          translationCode: chapterResult.translation.code,
          crossRefHints: [
            `Passagem oficial (${chapterResult.translation.code}): ${chapterResult.book.name} ${chapterResult.chapter}:${v.verseNumber}`,
            'Use o módulo Referências Cruzadas para consultar conexões intertextuais detalhadas.',
          ],
        }));
        setVerses(mapped);
        setChapterFromCache(chapterResult.fromCache);
        // Nunca pré-selecionar versículo ao carregar o capítulo: a tela
        // abre só com o texto. Só limpa seleção/foco que não existam
        // neste capítulo (ex.: troca de tradução).
        setSelectedVerseNumber((prev) =>
          prev && mapped.some((v) => v.number === prev) ? prev : null,
        );
        setFocusedVerseNumber((prev) =>
          prev && mapped.some((v) => v.number === prev) ? prev : null,
        );
        if (pendingFocusScrollRef.current !== null) {
          const target = pendingFocusScrollRef.current;
          pendingFocusScrollRef.current = null;
          window.setTimeout(() => {
            document
              .getElementById(`dalet-verse-${target}`)
              ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
          }, 60);
        }
        if (!hasSeededInitialHistoryRef.current && mapped.length > 0) {
          hasSeededInitialHistoryRef.current = true;
          const existing = loadReaderHistory();
          if (existing.length === 0) {
            const histRes = persistHistoryVisit(
              {
                book: chapterResult.book,
                chapter: chapterResult.chapter,
                verse: mapped[0]?.number ?? null,
                translationId: chapterResult.translation.code,
              },
              [],
            );
            setReadingHistory(histRes.next);
            reportWriteResult(histRes.result);
          }
        }
      })
      .catch((err) => {
        if (!active) return;
        setVerses([]);
        setChapterError(
          err instanceof Error
            ? err.message
            : 'Falha ao carregar o capítulo bíblico no Supabase.',
        );
      })
      .finally(() => {
        if (active) setLoadingChapter(false);
      });

    return () => {
      active = false;
    };
  }, [bibleService, currentBook.id, currentChapter, selectedEditionId, reloadToken]);

  // Carrega vozes em português disponíveis no aparelho e cancela narração ao desmontar
  useEffect(() => {
    if (!isChapterSpeechSupported()) return;
    const syncVoices = () => {
      setAudioVoices(listPortugueseVoices());
    };
    syncVoices();
    window.speechSynthesis.addEventListener?.('voiceschanged', syncVoices);
    return () => {
      window.speechSynthesis.removeEventListener?.('voiceschanged', syncVoices);
      playbackTokenRef.current += 1;
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignora erro ao cancelar na desmontagem.
      }
    };
  }, []);

  // Para a narração ao trocar de livro, capítulo ou tradução
  useEffect(() => {
    playbackTokenRef.current += 1;
    if (isChapterSpeechSupported()) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignora erro ao cancelar na troca de passagem.
      }
    }
    setAudioOpen(false);
    setAudioStatus('idle');
    setAudioVerseNumber(null);
    setAudioError(null);
  }, [currentBook.id, currentChapter, selectedEditionId]);

  // Pausa a narração do capítulo se o usuário abrir a pronúncia de uma palavra no original
  useEffect(() => {
    if (!wordStudy || audioStatus !== 'playing') return;
    playbackTokenRef.current += 1;
    if (isChapterSpeechSupported()) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // noop
      }
    }
    setAudioStatus('paused');
  }, [wordStudy, audioStatus]);

  // Rola suavemente para manter o versículo narrado visível na tela
  useEffect(() => {
    if (
      audioStatus !== 'playing' ||
      audioVerseNumber === null ||
      studyPanelOpen ||
      chapterSearchOpen ||
      bookSelectorOpen ||
      wordStudy !== null
    ) {
      return;
    }
    const el = document.getElementById(`dalet-verse-${audioVerseNumber}`);
    el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, [
    audioStatus,
    audioVerseNumber,
    studyPanelOpen,
    chapterSearchOpen,
    bookSelectorOpen,
    wordStudy,
  ]);

  const stopChapterAudio = (closeBar = true) => {
    playbackTokenRef.current += 1;
    if (isChapterSpeechSupported()) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // noop
      }
    }
    setAudioError(null);
    setAudioStatus('idle');
    if (closeBar) {
      setAudioOpen(false);
      setAudioVerseNumber(null);
    }
  };

  const pauseChapterAudio = () => {
    playbackTokenRef.current += 1;
    if (isChapterSpeechSupported()) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // noop
      }
    }
    setAudioError(null);
    setAudioStatus('paused');
  };

  const speakVerseAtIndex = (index: number) => {
    if (!isChapterSpeechSupported()) {
      setAudioOpen(true);
      setAudioStatus('unsupported');
      return;
    }

    const list = versesRef.current;
    if (index < 0 || index >= list.length) {
      playbackTokenRef.current += 1;
      setAudioStatus('finished');
      return;
    }

    const target = list[index];
    const speechText = normalizeVerseForSpeech(target.text);
    if (!speechText) {
      speakVerseAtIndex(index + 1);
      return;
    }

    const token = ++playbackTokenRef.current;
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(speechText);
      const chosenVoice = pickPreferredPortugueseVoice(
        audioVoicesRef.current,
        audioPrefsRef.current.voiceURI,
      );
      if (chosenVoice) {
        utterance.voice = chosenVoice;
        utterance.lang = chosenVoice.lang;
      } else {
        utterance.lang = 'pt-BR';
      }
      utterance.rate = audioPrefsRef.current.rate;
      utterance.onend = () => {
        if (playbackTokenRef.current !== token) return;
        speakVerseAtIndex(index + 1);
      };
      utterance.onerror = (event) => {
        if (playbackTokenRef.current !== token) return;
        const code = (event as SpeechSynthesisErrorEvent | undefined)?.error;
        if (code === 'interrupted' || code === 'canceled') {
          setAudioStatus('paused');
          return;
        }
        setAudioError('O aparelho interrompeu a síntese de voz.');
        setAudioStatus('error');
      };

      setAudioOpen(true);
      setAudioError(null);
      setAudioVerseNumber(target.number);
      setAudioStatus('playing');
      window.speechSynthesis.speak(utterance);
    } catch {
      if (playbackTokenRef.current !== token) return;
      setAudioOpen(true);
      setAudioError('Não foi possível iniciar a voz do aparelho.');
      setAudioStatus('error');
    }
  };

  const handleToggleAudioFromHeader = () => {
    setTypographyOpen(false);
    setSettingsOpen(false);
    if (loadingChapter || verses.length === 0) return;

    if (!isChapterSpeechSupported()) {
      setAudioOpen(true);
      setAudioStatus('unsupported');
      return;
    }

    if (audioOpen && audioStatus === 'playing') {
      pauseChapterAudio();
      return;
    }

    if (audioOpen && audioStatus === 'paused' && audioVerseNumber !== null) {
      const idx = verses.findIndex((v) => v.number === audioVerseNumber);
      speakVerseAtIndex(idx >= 0 ? idx : 0);
      return;
    }

    const startVerse =
      selectedVerseNumber ?? focusedVerseNumber ?? verses[0]?.number ?? 1;
    const startIdx = verses.findIndex((v) => v.number === startVerse);
    speakVerseAtIndex(startIdx >= 0 ? startIdx : 0);
  };

  const handleToggleAudioPlayPause = () => {
    if (verses.length === 0) return;
    if (audioStatus === 'playing') {
      pauseChapterAudio();
      return;
    }
    const targetVerse =
      audioVerseNumber ?? selectedVerseNumber ?? focusedVerseNumber ?? verses[0]?.number ?? 1;
    const idx = verses.findIndex((v) => v.number === targetVerse);
    speakVerseAtIndex(idx >= 0 ? idx : 0);
  };

  const handleAudioPreviousVerse = () => {
    if (verses.length === 0) return;
    const currentIdx = verses.findIndex((v) => v.number === (audioVerseNumber ?? 1));
    const prevIdx = Math.max(0, (currentIdx >= 0 ? currentIdx : 0) - 1);
    if (audioStatus === 'playing') {
      speakVerseAtIndex(prevIdx);
    } else {
      setAudioVerseNumber(verses[prevIdx].number);
      setAudioError(null);
      setAudioStatus('paused');
    }
  };

  const handleAudioNextVerse = () => {
    if (verses.length === 0) return;
    const currentIdx = verses.findIndex((v) => v.number === (audioVerseNumber ?? 1));
    const nextIdx = Math.min(verses.length - 1, (currentIdx >= 0 ? currentIdx : 0) + 1);
    if (audioStatus === 'playing') {
      speakVerseAtIndex(nextIdx);
    } else {
      setAudioVerseNumber(verses[nextIdx].number);
      setAudioError(null);
      setAudioStatus('paused');
    }
  };

  const handleCycleAudioSpeed = () => {
    const nextRate = getNextAudioSpeed(audioPrefs.rate);
    const nextPrefs: ChapterAudioPreferences = { ...audioPrefs, rate: nextRate };
    audioPrefsRef.current = nextPrefs;
    setAudioPrefs(nextPrefs);
    persistChapterAudioPreferences(nextPrefs);
    if (audioStatus === 'playing' && audioVerseNumber !== null) {
      const idx = verses.findIndex((v) => v.number === audioVerseNumber);
      speakVerseAtIndex(idx >= 0 ? idx : 0);
    }
  };

  const handleSelectAudioVoice = (voiceURI: string | null) => {
    const nextPrefs: ChapterAudioPreferences = { ...audioPrefs, voiceURI };
    audioPrefsRef.current = nextPrefs;
    setAudioPrefs(nextPrefs);
    persistChapterAudioPreferences(nextPrefs);
    if (audioStatus === 'playing' && audioVerseNumber !== null) {
      const idx = verses.findIndex((v) => v.number === audioVerseNumber);
      speakVerseAtIndex(idx >= 0 ? idx : 0);
    }
  };

  const selectedVerse = useMemo(
    () => verses.find((v) => v.number === selectedVerseNumber) ?? null,
    [verses, selectedVerseNumber],
  );

  const currentEdition =
    BIBLE_TRANSLATIONS.find((item) => item.id === selectedEditionId) ??
    BIBLE_TRANSLATIONS[0];

  const selectedVerseKey =
    selectedVerse !== null
      ? makeVerseKey(currentBook.id, currentChapter, selectedVerse.number)
      : null;

  const isAtBeginning = currentBook.order === 1 && currentChapter === 1;
  const isAtEnd =
    currentBook.order === BIBLICAL_BOOKS.length &&
    currentChapter === currentBook.chapters;

  const commitLocationAndHistory = (
    book: BiblicalBook,
    chapter: number,
    verse: number | null,
    editionId: BibleTranslationId = selectedEditionId,
    nextFontSize: number = fontSizePx,
  ) => {
    const posRes = persistReaderPosition({
      bookId: book.id,
      chapter,
      translationId: editionId,
      selectedVerseNumber: verse,
      fontSizePx: nextFontSize,
    });
    reportWriteResult(posRes.result);

    const histRes = persistHistoryVisit(
      {
        book,
        chapter,
        verse,
        translationId: editionId,
      },
      readingHistory,
    );
    setReadingHistory(histRes.next);
    reportWriteResult(histRes.result);
  };

  const handleSelectLocation = (
    book: BiblicalBook,
    chapter: number,
    verse?: number,
    editionOverride?: BibleTranslationId,
  ) => {
    const targetEdition = editionOverride ?? selectedEditionId;
    const targetVerse = verse ?? null;
    setCurrentBook(book);
    setCurrentChapter(chapter);
    // Chegar a um versículo (seletor, busca, ocorrência, Descobrir,
    // favoritos/histórico) só destaca e rola até ele — propriedades só
    // aparecem quando Genildo toca no versículo.
    setSelectedVerseNumber(null);
    setFocusedVerseNumber(targetVerse);
    setStudyPanelOpen(false);
    setVerseScopeOpen(false);
    if (editionOverride) {
      setSelectedEditionId(editionOverride);
    }
    commitLocationAndHistory(book, chapter, targetVerse, targetEdition);

    if (verse) {
      // Se o capítulo já está carregado, rola agora; senão, o efeito de
      // carregamento consome o pedido quando os versículos chegarem.
      pendingFocusScrollRef.current = verse;
      window.setTimeout(() => {
        const el = document.getElementById(`dalet-verse-${verse}`);
        if (el) {
          pendingFocusScrollRef.current = null;
          el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }, 60);
    }
  };

  const handlePreviousChapter = () => {
    if (isAtBeginning) return;
    if (currentChapter > 1) {
      const nextChap = currentChapter - 1;
      setCurrentChapter(nextChap);
      setSelectedVerseNumber(null);
      setFocusedVerseNumber(null);
      setStudyPanelOpen(false);
      commitLocationAndHistory(currentBook, nextChap, null);
      return;
    }
    const prevBook = BIBLICAL_BOOKS.find(
      (b) => b.order === currentBook.order - 1,
    );
    if (prevBook) {
      setCurrentBook(prevBook);
      setCurrentChapter(prevBook.chapters);
      setSelectedVerseNumber(null);
      setFocusedVerseNumber(null);
      setStudyPanelOpen(false);
      commitLocationAndHistory(prevBook, prevBook.chapters, null);
    }
  };

  const handleNextChapter = () => {
    if (isAtEnd) return;
    if (currentChapter < currentBook.chapters) {
      const nextChap = currentChapter + 1;
      setCurrentChapter(nextChap);
      setSelectedVerseNumber(null);
      setFocusedVerseNumber(null);
      setStudyPanelOpen(false);
      commitLocationAndHistory(currentBook, nextChap, null);
      return;
    }
    const nextBook = BIBLICAL_BOOKS.find(
      (b) => b.order === currentBook.order + 1,
    );
    if (nextBook) {
      setCurrentBook(nextBook);
      setCurrentChapter(1);
      setSelectedVerseNumber(null);
      setFocusedVerseNumber(null);
      setStudyPanelOpen(false);
      commitLocationAndHistory(nextBook, 1, null);
    }
  };

  const extractVerseSelectedTerm = (verseNumber?: number): string => {
    if (typeof window === 'undefined') return '';
    const selection = window.getSelection();
    if (!selection || selection.isCollapsed === true) return '';

    if (typeof verseNumber === 'number' && selection.anchorNode) {
      const verseEl = document.getElementById(`dalet-verse-${verseNumber}`);
      if (verseEl) {
        const anchorInside = verseEl.contains(selection.anchorNode);
        const focusInside = selection.focusNode
          ? verseEl.contains(selection.focusNode)
          : false;
        if (!anchorInside && !focusInside) {
          return '';
        }
      }
    }

    const normalized = selection.toString().replace(/\s+/g, ' ').trim();
    if (normalized.length > 0 && normalized.length <= 60) {
      return normalized;
    }
    return '';
  };

  // Quando o painel de estudo abre, carrega as ocorrências dos Strong
  // do versículo em toda a Bíblia (contagem de strong_entries + amostras
  // da concordância). É o "assunto do versículo" pedido por Genildo:
  // cada palavra com Strong do versículo, com seu total na Bíblia.
  //
  // Em duas etapas, como no WordStudySheet: primeiro tokens + contagens
  // (rápido) e depois as amostras em segundo plano — a seção não fica
  // presa esperando a amostra mais lenta (H0853, ~3,5 s) sem timeout.
  useEffect(() => {
    if (!studyPanelOpen || !selectedVerse) {
      setVerseOccurrences(undefined);
      return;
    }
    let active = true;
    setVerseOccurrencesLoading(true);
    fetchVerseStrongTokens(currentBook.id, currentChapter, selectedVerse.number)
      .then(({ occurrences }) => {
        if (!active) return;
        setVerseOccurrences(occurrences);
        setVerseOccurrencesLoading(false);
        enrichOccurrencesWithSamples(occurrences).then((enriched) => {
          if (active) setVerseOccurrences(enriched);
        });
      })
      .catch(() => {
        if (!active) return;
        setVerseOccurrences([]);
        setVerseOccurrencesLoading(false);
      });
    return () => {
      active = false;
    };
  }, [studyPanelOpen, selectedVerse, currentBook.id, currentChapter]);

  /**
   * Clicar no NÚMERO do versículo: abre o painel de estudo do versículo
   * (sempre abre — não alterna como o toque no texto, para o número
   * nunca "desselecionar" e parecer morto).
   */
  const handleVerseNumberClick = (verseNumber: number) => {
    setSelectedVerseNumber(verseNumber);
    setFocusedVerseNumber(verseNumber);
    setSelectedTerm('');
    setStudyPanelOpen(true);
    const posRes = persistReaderPosition({
      bookId: currentBook.id,
      chapter: currentChapter,
      translationId: selectedEditionId,
      selectedVerseNumber: verseNumber,
      fontSizePx,
    });
    reportWriteResult(posRes.result);
  };

  /**
   * Clicar numa PALAVRA do versículo: abre o bottom sheet de estudo da
   * palavra (ocorrências na Bíblia, Strong no original, estudos
   * relacionados). Seleção de texto (toque longo) não abre o sheet.
   * wordContentIndex é o índice da palavra entre as palavras de
   * conteúdo do versículo — o sheet usa ele para sugerir o Strong
   * correspondente por posição (ver mapClickedWordToStrong).
   */
  const openWordStudy = (
    rawWord: string,
    verseNumber: number,
    verseText: string,
    initialStrongCode?: string,
    wordContentIndex?: number | null,
  ) => {
    const selection = window.getSelection();
    if (selection && !selection.isCollapsed) return;
    // Palavra clicada abre o original dela — não as propriedades do
    // versículo. O versículo fica só em foco (destaque) ao fechar.
    setSelectedVerseNumber(null);
    setFocusedVerseNumber(verseNumber);
    setWordStudy({
      word: rawWord,
      bookId: currentBook.id,
      bookName: currentBook.name,
      chapter: currentChapter,
      verse: verseNumber,
      verseText,
      translationLabel: currentEdition.shortLabel,
      initialStrongCode: initialStrongCode ?? null,
      wordContentIndex: wordContentIndex ?? null,
    });
  };

  const handleSelectVerse = (verseNumber: number) => {
    const capturedTerm = extractVerseSelectedTerm(verseNumber);
    const hasTextSelection = capturedTerm.length > 0;
    const nextSelected = hasTextSelection
      ? selectedVerseNumber
      : selectedVerseNumber === verseNumber
        ? null
        : verseNumber;

    setSelectedVerseNumber(nextSelected);
    setFocusedVerseNumber(nextSelected);
    setSelectedTerm(hasTextSelection ? capturedTerm : '');

    // Toque simples num versículo abre o painel "Estudo do Versículo"
    // (Marcação, compartilhar, favoritos, anotação). Antes o toque só
    // marcava o versículo e mostrava uma micro-barra discreta — no celular
    // parecia que nada acontecia. Seleção de texto (toque longo) não abre
    // o painel, para não atrapalhar quem está copiando o texto.
    if (nextSelected !== null && !hasTextSelection) {
      setStudyPanelOpen(true);
    }

    const posRes = persistReaderPosition({
      bookId: currentBook.id,
      chapter: currentChapter,
      translationId: selectedEditionId,
      selectedVerseNumber: nextSelected,
      fontSizePx,
    });
    reportWriteResult(posRes.result);

    if (nextSelected !== null && selectedVerseNumber !== nextSelected) {
      const histRes = persistHistoryVisit(
        {
          book: currentBook,
          chapter: currentChapter,
          verse: nextSelected,
          translationId: selectedEditionId,
        },
        readingHistory,
      );
      setReadingHistory(histRes.next);
      reportWriteResult(histRes.result);
    }
  };

  const handleCaptureVerseSelection = (verseNumber?: number) => {
    const capturedTerm = extractVerseSelectedTerm(verseNumber);
    if (!capturedTerm) return;

    setSelectedTerm(capturedTerm);
    // Selecionar texto (toque longo) não abre propriedades: o versículo
    // fica só em foco para as ferramentas saberem o contexto.
    if (typeof verseNumber === 'number' && focusedVerseNumber !== verseNumber) {
      setFocusedVerseNumber(verseNumber);
      const posRes = persistReaderPosition({
        bookId: currentBook.id,
        chapter: currentChapter,
        translationId: selectedEditionId,
        selectedVerseNumber: verseNumber,
        fontSizePx,
      });
      reportWriteResult(posRes.result);

      const histRes = persistHistoryVisit(
        {
          book: currentBook,
          chapter: currentChapter,
          verse: verseNumber,
          translationId: selectedEditionId,
        },
        readingHistory,
      );
      setReadingHistory(histRes.next);
      reportWriteResult(histRes.result);
    }
  };

  const handleOpenStudyTool = (
    targetModuleId: DaletModuleId,
    explicitTerm?: string,
  ) => {
    const contextVerse =
      selectedVerse ??
      verses.find((v) => v.number === focusedVerseNumber) ??
      null;
    if (!contextVerse) {
      onNavigateModule(targetModuleId);
      return;
    }

    const cleanTerm = (explicitTerm ?? selectedTerm).trim();
    const { tool } = publishStudyHandoff({
      sourceModuleId: 'leitura-biblica',
      targetModuleId,
      bookId: currentBook.id,
      bookName: currentBook.name,
      bookAbbr: currentBook.abbr,
      testament: currentBook.testament,
      chapter: currentChapter,
      verse: contextVerse.number,
      reference: `${currentBook.name} ${currentChapter}:${contextVerse.number}`,
      translationId: selectedEditionId,
      translationName: currentEdition.name,
      verseText: contextVerse.text,
      selectedTerm: cleanTerm || undefined,
    });

    onNavigateModule(targetModuleId);
    onSelectTool(tool);
  };

  const handleChangeHighlight = (tone: VerseHighlightTone, explicitVerseKey?: string) => {
    const targetKey = explicitVerseKey ?? selectedVerseKey;
    if (!targetKey) return;
    const { next, result } = persistHighlightChange(
      targetKey,
      tone,
      highlightsByKey,
    );
    setHighlightsByKey(next);
    reportWriteResult(result);
  };

  const handleToggleFavorite = (verseOverride?: ReaderVerse) => {
    const targetVerse = verseOverride ?? selectedVerse;
    if (!targetVerse) return;
    const targetKey = makeVerseKey(currentBook.id, currentChapter, targetVerse.number);
    const { next, result } = persistFavoriteToggle(
      targetKey,
      {
        bookId: currentBook.id,
        chapter: currentChapter,
        verse: targetVerse.number,
        reference: `${currentBook.name} ${currentChapter}:${targetVerse.number}`,
      },
      favoritesByKey,
    );
    setFavoritesByKey(next);
    reportWriteResult(result);
  };

  const handleSaveNote = (text: string) => {
    if (!selectedVerseKey || !selectedVerse) return;
    const trimmed = text.trim();
    const { next, result } = persistNoteChange(
      selectedVerseKey,
      trimmed
        ? {
            key: selectedVerseKey,
            reference: `${currentBook.name} ${currentChapter}:${selectedVerse.number}`,
            text: trimmed,
            updatedAt: new Date().toISOString(),
          }
        : null,
      notesByKey,
    );
    setNotesByKey(next);
    reportWriteResult(result);
  };

  // ----- Modo de anotações (modelo Strong) -----
  const makeWordKey = (verseNumber: number, wordIndex: number) =>
    `${currentBook.id}:${currentChapter}:${verseNumber}:${selectedEditionId}:${wordIndex}`;

  const pushAnnotationUndo = (
    entry: (typeof annotationUndoStack)[number],
  ) => {
    setAnnotationUndoStack((prev) => [...prev.slice(-49), entry]);
  };

  const enterAnnotationMode = () => {
    setSelectedVerseNumber(null);
    setTypographyOpen(false);
    setSettingsOpen(false);
    setStudyPanelOpen(false);
    setVerseScopeOpen(false);
    setChapterSearchOpen(false);
    setWordStudy(null);
    setAnnotationMode(true);
  };

  const exitAnnotationMode = () => {
    setAnnotationMode(false);
    setAnnotationNoteVerse(null);
    setAnnotationHelpOpen(false);
  };

  const applyVerseAnnotation = (verseNumber: number) => {
    const key = makeVerseKey(currentBook.id, currentChapter, verseNumber);
    if (annotationTool === 'note') {
      setAnnotationNoteVerse(verseNumber);
      setAnnotationNoteDraft(notesByKey[key]?.text ?? '');
      return;
    }
    const previousTone = highlightsByKey[key] ?? 'none';
    const nextTone =
      annotationTool === 'eraser' || previousTone === annotationTone
        ? 'none'
        : annotationTone;
    if (nextTone === previousTone) return;
    pushAnnotationUndo({ kind: 'verse-highlight', key, previousTone });
    handleChangeHighlight(nextTone, key);
  };

  const applyWordAnnotation = (verseNumber: number, wordIndex: number) => {
    if (annotationTool === 'note') {
      applyVerseAnnotation(verseNumber);
      return;
    }
    const key = makeWordKey(verseNumber, wordIndex);
    const previousTone = wordHighlightsByKey[key] ?? 'none';
    const nextTone =
      annotationTool === 'eraser' || previousTone === annotationTone
        ? 'none'
        : annotationTone;
    if (nextTone === previousTone) return;
    pushAnnotationUndo({ kind: 'word-highlight', key, previousTone });
    const { next, result } = persistWordHighlightChange(
      key,
      nextTone,
      wordHighlightsByKey,
    );
    setWordHighlightsByKey(next);
    reportWriteResult(result);
  };

  const saveAnnotationNote = () => {
    if (annotationNoteVerse === null) return;
    const key = makeVerseKey(
      currentBook.id,
      currentChapter,
      annotationNoteVerse,
    );
    const previousText = notesByKey[key]?.text ?? '';
    const trimmed = annotationNoteDraft.trim();
    if (trimmed !== previousText) {
      pushAnnotationUndo({
        kind: 'note',
        verseNumber: annotationNoteVerse,
        previousText,
      });
      const { next, result } = persistNoteChange(
        key,
        trimmed
          ? {
              key,
              reference: `${currentBook.name} ${currentChapter}:${annotationNoteVerse}`,
              text: trimmed,
              updatedAt: new Date().toISOString(),
            }
          : null,
        notesByKey,
      );
      setNotesByKey(next);
      reportWriteResult(result);
    }
    setAnnotationNoteVerse(null);
  };

  const undoAnnotation = () => {
    const last = annotationUndoStack[annotationUndoStack.length - 1];
    if (!last) return;
    setAnnotationUndoStack((prev) => prev.slice(0, -1));
    if (last.kind === 'verse-highlight') {
      handleChangeHighlight(last.previousTone, last.key);
    } else if (last.kind === 'word-highlight') {
      const { next, result } = persistWordHighlightChange(
        last.key,
        last.previousTone,
        wordHighlightsByKey,
      );
      setWordHighlightsByKey(next);
      reportWriteResult(result);
    } else {
      const key = makeVerseKey(currentBook.id, currentChapter, last.verseNumber);
      const { next, result } = persistNoteChange(
        key,
        last.previousText
          ? {
              key,
              reference: `${currentBook.name} ${currentChapter}:${last.verseNumber}`,
              text: last.previousText,
              updatedAt: new Date().toISOString(),
            }
          : null,
        notesByKey,
      );
      setNotesByKey(next);
      reportWriteResult(result);
    }
  };

  const handleClearHistory = () => {
    const { next, result } = persistClearHistory();
    setReadingHistory(next);
    reportWriteResult(result);
  };

  const handleShare = async (verseToShare?: number) => {
    const verse = verseToShare
      ? verses.find((v) => v.number === verseToShare)
      : undefined;
    const refText = verseToShare
      ? `${currentBook.name} ${currentChapter}:${verseToShare} (${currentEdition.name}) — DALET ESTUDOS`
      : `${currentBook.name} ${currentChapter} (${currentEdition.name}) — DALET ESTUDOS`;
    const fullText = verse ? buildVerseShareText(refText, verse.text) : refText;
    const copyId = verseToShare ? `verse-${verseToShare}` : 'chapter';
    const showShareNotice = (message: string) => {
      setShareNotice(message);
      window.setTimeout(() => setShareNotice(null), 2600);
    };

    // 1) Compartilhamento nativo do celular (WhatsApp, etc.), quando disponível.
    if (typeof navigator !== 'undefined' && 'share' in navigator) {
      try {
        await navigator.share({ title: 'DALET ESTUDOS', text: fullText });
        setCopiedKey(copyId);
        window.setTimeout(() => setCopiedKey(null), 1800);
        showShareNotice(
          verseToShare ? 'Versículo compartilhado.' : 'Capítulo compartilhado.',
        );
        return;
      } catch (err) {
        // Usuário cancelou o painel de compartilhar: não é erro, não faz nada.
        if (err instanceof DOMException && err.name === 'AbortError') return;
        // Sem suporte ou falha: cai para o copiar abaixo.
      }
    }

    // 2) Fallback: copia o texto completo do versículo + referência.
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(fullText);
        setCopiedKey(copyId);
        window.setTimeout(() => setCopiedKey(null), 1800);
        showShareNotice(
          verseToShare
            ? 'Versículo copiado — cole onde quiser.'
            : 'Referência copiada — cole onde quiser.',
        );
      } else {
        showShareNotice('Não foi possível compartilhar neste aparelho.');
      }
    } catch {
      showShareNotice('Não foi possível compartilhar neste aparelho.');
    }
  };

  const handleCopyVerse = async (verseToCopy?: number) => {
    const verse = verseToCopy
      ? verses.find((v) => v.number === verseToCopy)
      : undefined;
    const refText = verseToCopy
      ? `${currentBook.name} ${currentChapter}:${verseToCopy} (${currentEdition.name}) — DALET ESTUDOS`
      : `${currentBook.name} ${currentChapter} (${currentEdition.name}) — DALET ESTUDOS`;
    const fullText = verse ? buildVerseShareText(refText, verse.text) : refText;
    const copyId = verseToCopy ? `verse-${verseToCopy}` : 'chapter';
    const showCopyNotice = (message: string) => {
      setShareNotice(message);
      window.setTimeout(() => setShareNotice(null), 2600);
    };

    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(fullText);
        setCopiedKey(copyId);
        window.setTimeout(() => setCopiedKey(null), 1800);
        showCopyNotice(
          verseToCopy
            ? 'Versículo copiado — cole onde quiser.'
            : 'Referência copiada — cole onde quiser.',
        );
      } else {
        showCopyNotice('Não foi possível copiar neste aparelho.');
      }
    } catch {
      showCopyNotice('Não foi possível copiar neste aparelho.');
    }
  };

  const updateFontSize = (nextSize: number) => {
    const clamped = Math.min(MAX_FONT_SIZE, Math.max(MIN_FONT_SIZE, nextSize));
    setFontSizePx(clamped);
    const posRes = persistReaderPosition({
      bookId: currentBook.id,
      chapter: currentChapter,
      translationId: selectedEditionId,
      selectedVerseNumber: selectedVerseNumber ?? focusedVerseNumber,
      fontSizePx: clamped,
    });
    reportWriteResult(posRes.result);
  };

  // Abrir o seletor de livros fecha qualquer outro painel do Leitor
  // (estudo, palavra clicada, pesquisa, tipografia, configurações):
  // só um painel por vez, e o seletor — camada máxima, por portal —
  // fica por cima de tudo. Antes, o estudo da palavra NÃO era fechado
  // aqui: ele ficava aberto na mesma camada (z-80) e o seletor não
  // aparecia por cima dele.
  const openBookSelector = () => {
    setTypographyOpen(false);
    setSettingsOpen(false);
    setStudyPanelOpen(false);
    setVerseScopeOpen(false);
    setChapterSearchOpen(false);
    setWordStudy(null);
    setBookSelectorOpen(true);
  };

  const openPanelTab = (
    tab: 'contexto' | 'salvos' | 'historico',
    options?: { focusNote?: boolean },
  ) => {
    setTypographyOpen(false);
    setSettingsOpen(false);
    setBookSelectorOpen(false);
    setVerseScopeOpen(false);
    setChapterSearchOpen(false);
    setStudyPanelOpen(true);
    setPanelTabRequest({
      tab,
      focusNote: options?.focusNote,
      nonce: Date.now(),
    });
  };

  const chapterSearchMatches = useMemo(() => {
    const q = chapterSearchQuery.trim().toLowerCase();
    if (!q) return verses.slice(0, 12);
    return verses.filter(
      (v) =>
        v.text.toLowerCase().includes(q) || String(v.number) === q,
    );
  }, [chapterSearchQuery, verses]);

  const favoriteList = useMemo(
    () =>
      Object.entries(favoritesByKey).map(([key, item]) => ({
        key,
        ...item,
      })),
    [favoritesByKey],
  );

  const annotationsList = useMemo(
    () => Object.values(notesByKey),
    [notesByKey],
  );

  const verseDensityClasses =
    lineDensity === 'compacto'
      ? { list: 'space-y-1', line: 'leading-[1.68]', row: 'px-2 py-1 sm:px-3' }
      : lineDensity === 'amplo'
        ? { list: 'space-y-3', line: 'leading-[2.02]', row: 'px-2 py-2.5 sm:px-3 sm:py-3' }
        : { list: 'space-y-1.5', line: 'leading-[1.84]', row: 'px-2 py-1.5 sm:px-3 sm:py-2' };

  return (
    <div className="-mx-4 -mt-6 sm:mx-0 sm:-mt-3 lg:mt-0 space-y-2.5 sm:space-y-3.5">
      {/* Cabeçalho compacto de 2 linhas com todos os ícones alinhados lado a lado */}
      <div ref={toolbarPopoversRef} className="relative">
        <section
          aria-label="Controles do Leitor Bíblico"
          className="bg-[var(--dalet-surface)] border-b border-[var(--dalet-border)] sm:rounded-xl sm:border px-4 pt-2.5 pb-2 sm:px-5"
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

            <div className="flex items-center justify-between gap-2 text-xs text-[var(--dalet-ink)] pt-1 border-t border-[var(--dalet-border)]">
              <span>Aparência</span>
              <button
                type="button"
                onClick={toggleHomeTheme}
                className="rounded-md border border-[var(--dalet-border)] bg-[var(--dalet-ivory)] px-2.5 py-1 text-[11px] font-medium text-[var(--dalet-olive-950)] hover:border-[var(--dalet-gold-600)] cursor-pointer"
              >
                {homeTheme === 'light' ? 'Tema escuro' : 'Tema claro'}
              </button>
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

      {annotationMode && (
        <div className="sticky top-2 z-30 space-y-1.5">
          <div
            role="toolbar"
            aria-label="Ferramentas de anotações"
            className="flex items-center justify-between gap-1 rounded-xl bg-[#23272B] px-2 py-1.5 shadow-lg text-[#F3F0E8]"
          >
            <button
              type="button"
              onClick={exitAnnotationMode}
              aria-label="Sair do modo de anotações"
              title="Voltar à leitura"
              className="inline-flex h-11 w-10 shrink-0 items-center justify-center rounded-full hover:bg-white/10 cursor-pointer touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-500)]"
            >
              <DaletIcon name="arrow-left" size={20} />
            </button>
            <button
              type="button"
              onClick={() => setAnnotationTool('marker')}
              aria-pressed={annotationTool === 'marker'}
              aria-label="Marcador — tocar numa palavra ou no número do versículo destaca"
              title="Marcador"
              className={`inline-flex h-11 w-10 shrink-0 items-center justify-center rounded-full cursor-pointer touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-500)] ${
                annotationTool === 'marker'
                  ? 'bg-white/20 text-white'
                  : 'hover:bg-white/10'
              }`}
            >
              <DaletIcon name="highlighter" size={20} />
            </button>
            <div
              className="flex items-center gap-1.5 px-0.5"
              role="group"
              aria-label="Cor do marcador"
            >
              {VERSE_HIGHLIGHT_OPTIONS.filter((opt) => opt.id !== 'none').map(
                (opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      setAnnotationTone(opt.id);
                      setAnnotationTool('marker');
                    }}
                    aria-pressed={
                      annotationTool === 'marker' && annotationTone === opt.id
                    }
                    aria-label={`Cor ${opt.label}`}
                    title={opt.label}
                    className={`h-7 w-7 shrink-0 rounded-full border cursor-pointer touch-manipulation ${opt.swatchClass} ${
                      annotationTool === 'marker' && annotationTone === opt.id
                        ? 'ring-2 ring-white scale-110'
                        : 'hover:scale-110'
                    }`}
                  />
                ),
              )}
            </div>
            <button
              type="button"
              onClick={() => setAnnotationTool('eraser')}
              aria-pressed={annotationTool === 'eraser'}
              aria-label="Borracha — tocar numa palavra ou versículo apaga a marcação"
              title="Borracha"
              className={`inline-flex h-11 w-10 shrink-0 items-center justify-center rounded-full cursor-pointer touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-500)] ${
                annotationTool === 'eraser'
                  ? 'bg-white/20 text-white'
                  : 'hover:bg-white/10'
              }`}
            >
              <DaletIcon name="eraser" size={20} />
            </button>
            <button
              type="button"
              onClick={undoAnnotation}
              disabled={annotationUndoStack.length === 0}
              aria-label="Desfazer última anotação"
              title="Desfazer"
              className="inline-flex h-11 w-10 shrink-0 items-center justify-center rounded-full hover:bg-white/10 disabled:opacity-35 disabled:pointer-events-none cursor-pointer touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-500)]"
            >
              <DaletIcon name="undo" size={20} />
            </button>
            <button
              type="button"
              onClick={() => setAnnotationTool('note')}
              aria-pressed={annotationTool === 'note'}
              aria-label="Anotação escrita — tocar num versículo escreve a nota"
              title="Anotação escrita"
              className={`inline-flex h-11 w-10 shrink-0 items-center justify-center rounded-full cursor-pointer touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-500)] ${
                annotationTool === 'note'
                  ? 'bg-white/20 text-white'
                  : 'hover:bg-white/10'
              }`}
            >
              <DaletIcon name="notes" size={20} />
            </button>
            <button
              type="button"
              onClick={() => setAnnotationHelpOpen((prev) => !prev)}
              aria-expanded={annotationHelpOpen}
              aria-label="Como funciona o modo de anotações"
              title="Mais opções e ajuda"
              className="inline-flex h-11 w-10 shrink-0 items-center justify-center rounded-full hover:bg-white/10 cursor-pointer touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-500)]"
            >
              <DaletIcon name="more" size={20} />
            </button>
          </div>
          <p className="rounded-lg bg-[var(--dalet-surface)] border border-[var(--dalet-border)] px-3 py-1.5 text-[13px] leading-snug text-[var(--dalet-ink-muted)]">
            {annotationTool === 'marker'
              ? 'Marcador: toque numa palavra para destacar só ela, ou no número para destacar o versículo inteiro. Tocar de novo na mesma cor apaga.'
              : annotationTool === 'eraser'
                ? 'Borracha: toque numa palavra destacada ou no número do versículo para apagar a marcação.'
                : 'Anotação escrita: toque num versículo para escrever ou editar a nota dele.'}{' '}
            Fica neste aparelho, sem sincronização.
          </p>
          {annotationHelpOpen && (
            <div className="rounded-lg bg-[var(--dalet-surface)] border border-[var(--dalet-border)] px-3 py-2 text-[13px] leading-relaxed text-[var(--dalet-ink-muted)] space-y-1.5">
              <p>
                As marcações e notas são salvas neste aparelho (sem login e
                sem sincronização na nuvem). A seta volta à leitura normal
                sem perder a posição nem o áudio.
              </p>
              <button
                type="button"
                onClick={() => {
                  exitAnnotationMode();
                  openPanelTab('salvos');
                }}
                className="font-semibold text-[var(--dalet-olive-900)] underline underline-offset-2 cursor-pointer"
              >
                Ver favoritos e anotações salvas
              </button>
            </div>
          )}
        </div>
      )}

      {storageNotice && (
        <div
          role="status"
          className="rounded-md bg-[#FCF6F3] dark:bg-[#2E1B18] border border-[#DFC7BE] dark:border-[#6A3B31] px-3.5 py-2 text-xs text-[#844332] dark:text-[#F4BFB4]"
        >
          {storageNotice}
        </div>
      )}

      {shareNotice && (
        <div
          role="status"
          className="rounded-md bg-[#F1F5EE] dark:bg-[#1A2A25] border border-[#B9C9AE] dark:border-[#3D5A45] px-3.5 py-2 text-xs text-[var(--dalet-olive-900)] dark:text-[#CFE3C8]"
        >
          {shareNotice}
        </div>
      )}

      {/* Área principal sempre centrada no texto bíblico — espaço máximo para leitura */}
      <div className="grid grid-cols-1 items-start">
        {/* Folha editorial do texto bíblico sem cabeçalho repetido acima */}
        <article className="mx-auto w-full max-w-[820px] sm:rounded-xl sm:bg-[var(--dalet-surface)] sm:border sm:border-[var(--dalet-border)] px-3 pt-2 pb-6 sm:px-9 sm:py-7">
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
                const hasVerseMarker = isFav || !!note || highlightTone !== 'none';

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
                          aria-label={`Estudar o versículo ${verse.number} — ocorrências em toda a Bíblia`}
                          title="Estudar este versículo e ver propriedades"
                          className={`inline-flex items-center justify-center cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)] ${
                            highlightTone !== 'none' && highlightOption
                              ? `h-6 w-6 rounded-full border text-xs font-bold text-[var(--dalet-olive-950)] ${highlightOption.swatchClass}`
                              : isSelected || isFocused
                                ? 'h-6 w-6 rounded-full bg-[var(--dalet-gold-100)] text-xs font-bold text-[var(--dalet-olive-950)]'
                                : 'min-h-[24px] min-w-[24px] rounded-full text-[13px] font-medium text-[#6D3BB3]/85 dark:text-[var(--dalet-gold-400)] hover:bg-[var(--dalet-gold-100)]'
                          }`}
                        >
                          {verse.number}
                        </button>

                        {showInlineMarkers && hasVerseMarker && (
                          <span
                            aria-hidden="true"
                            className="h-1.5 w-1.5 rounded-full bg-[#6D3BB3] dark:bg-[var(--dalet-gold-400)]"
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
                          className={`font-serif ${verseDensityClasses.line} text-[var(--dalet-ink)]`}
                          style={{ fontSize: `${fontSizePx}px` }}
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
                                  className={`cursor-pointer rounded-sm hover:bg-[var(--dalet-gold-100)] hover:text-[var(--dalet-olive-950)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)] ${wordClass}`}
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

      {/* Player inferior compacto de áudio do capítulo (Fase 3A) */}
      <ChapterAudioBar
        isOpen={audioOpen}
        status={audioStatus}
        bookName={currentBook.name}
        bookAbbr={currentBook.abbr}
        chapter={currentChapter}
        translationShortLabel={currentEdition.shortLabel}
        currentVerseNumber={audioVerseNumber}
        totalVerses={verses.length}
        speed={audioPrefs.rate}
        voices={audioVoices}
        selectedVoiceURI={audioPrefs.voiceURI}
        errorMessage={audioError}
        onTogglePlayPause={handleToggleAudioPlayPause}
        onStopAndClose={() => stopChapterAudio(true)}
        onPreviousVerse={handleAudioPreviousVerse}
        onNextVerse={handleAudioNextVerse}
        onRestartChapter={() => speakVerseAtIndex(0)}
        onCycleSpeed={handleCycleAudioSpeed}
        onSelectVoice={handleSelectAudioVoice}
      />

      {/* Bottom Sheet de painéis complementares, anotações, favoritos, destaques e exegese */}
      <DaletBottomSheet
        isOpen={studyPanelOpen}
        onClose={() => setStudyPanelOpen(false)}
        size="md"
        subtitle={
          selectedVerse
            ? `VERSÍCULO EM FOCO · ${currentEdition.shortLabel}`
            : currentEdition.shortLabel
        }
        title={
          selectedVerse
            ? `${currentBook.name} ${currentChapter}:${selectedVerse.number}`
            : 'Estudo, Salvos e Histórico'
        }
        ariaLabel="Painel complementar de estudo"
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
      </DaletBottomSheet>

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

      {/* Bottom Sheet de estudo da palavra clicada no versículo */}
      <DaletBottomSheet
        isOpen={wordStudy !== null}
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
        {wordStudy && (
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
    </div>
  );
}
