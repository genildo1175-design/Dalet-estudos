import { useEffect, useMemo, useRef, useState } from 'react';
import { ReaderBookSelector } from '../components/ReaderBookSelector';
import {
  VerseStudyPanel,
  type VerseAnnotation,
} from '../components/VerseStudyPanel';
import {
  WordStudySheet,
  type WordStudyContext,
} from '../components/WordStudySheet';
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
  READER_STORAGE_KEYS,
  loadReaderFavorites,
  loadReaderHighlights,
  loadReaderHistory,
  loadReaderNotes,
  loadReaderPosition,
  persistClearHistory,
  persistFavoriteToggle,
  persistHighlightChange,
  persistHistoryVisit,
  persistNoteChange,
  persistReaderPosition,
  type ReaderFavoriteEntry,
  type ReaderHistoryEntry,
  type ReaderPositionState,
} from '../services/readerPersistenceService';
import { publishStudyHandoff } from '../services/studyContextBridge';
import type { DaletModuleId, DaletModuleProps } from '../types/navigation';
import { DaletBottomSheet, DaletButton, DaletIcon, DaletSearchInput } from '../ui';

const MIN_FONT_SIZE = 15;
const MAX_FONT_SIZE = 24;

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
  const bibleService = useMemo(() => getBiblicalTextService(), []);
  const [initialPosition] = useState<ReaderPositionState>(() => loadReaderPosition());

  const initialBook =
    BIBLICAL_BOOKS.find((b) => b.id === initialPosition.bookId) ??
    BIBLICAL_BOOKS.find((b) => b.id === 'rom') ??
    BIBLICAL_BOOKS[0];

  const [currentBook, setCurrentBook] = useState<BiblicalBook>(initialBook);
  const [currentChapter, setCurrentChapter] = useState<number>(
    Math.min(Math.max(1, initialPosition.chapter), initialBook.chapters),
  );
  const [selectedEditionId, setSelectedEditionId] = useState<BibleTranslationId>(
    initialPosition.translationId,
  );
  const [fontSizePx, setFontSizePx] = useState<number>(initialPosition.fontSizePx);
  const [selectedVerseNumber, setSelectedVerseNumber] = useState<number | null>(
    initialPosition.selectedVerseNumber,
  );
  const [bookSelectorOpen, setBookSelectorOpen] = useState<boolean>(false);
  const [studyPanelOpen, setStudyPanelOpen] = useState<boolean>(false);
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
  const [loadingChapter, setLoadingChapter] = useState<boolean>(true);
  const [chapterError, setChapterError] = useState<string | null>(null);
  const [chapterFromCache, setChapterFromCache] = useState<boolean>(false);
  const [reloadToken, setReloadToken] = useState<number>(0);

  const [highlightsByKey, setHighlightsByKey] = useState<
    Record<string, VerseHighlightTone>
  >(() => loadReaderHighlights());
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
    setSelectedVerseNumber(resolved.verse);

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
        setSelectedVerseNumber((prev) => {
          if (prev && mapped.some((v) => v.number === prev)) return prev;
          return mapped[0]?.number ?? null;
        });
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
    setSelectedVerseNumber(targetVerse);
    if (editionOverride) {
      setSelectedEditionId(editionOverride);
    }
    commitLocationAndHistory(book, chapter, targetVerse, targetEdition);

    if (verse) {
      window.setTimeout(() => {
        const el = document.getElementById(`dalet-verse-${verse}`);
        el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 60);
    }
  };

  const handlePreviousChapter = () => {
    if (isAtBeginning) return;
    if (currentChapter > 1) {
      const nextChap = currentChapter - 1;
      setCurrentChapter(nextChap);
      setSelectedVerseNumber(null);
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
      commitLocationAndHistory(prevBook, prevBook.chapters, null);
    }
  };

  const handleNextChapter = () => {
    if (isAtEnd) return;
    if (currentChapter < currentBook.chapters) {
      const nextChap = currentChapter + 1;
      setCurrentChapter(nextChap);
      setSelectedVerseNumber(null);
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
    setSelectedVerseNumber(verseNumber);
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
      ? verseNumber
      : selectedVerseNumber === verseNumber
        ? null
        : verseNumber;

    setSelectedVerseNumber(nextSelected);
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
    if (typeof verseNumber === 'number' && selectedVerseNumber !== verseNumber) {
      setSelectedVerseNumber(verseNumber);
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
    if (!selectedVerse) {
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
      verse: selectedVerse.number,
      reference: `${currentBook.name} ${currentChapter}:${selectedVerse.number}`,
      translationId: selectedEditionId,
      translationName: currentEdition.name,
      verseText: selectedVerse.text,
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

  const updateFontSize = (nextSize: number) => {
    const clamped = Math.min(MAX_FONT_SIZE, Math.max(MIN_FONT_SIZE, nextSize));
    setFontSizePx(clamped);
    const posRes = persistReaderPosition({
      bookId: currentBook.id,
      chapter: currentChapter,
      translationId: selectedEditionId,
      selectedVerseNumber,
      fontSizePx: clamped,
    });
    reportWriteResult(posRes.result);
  };

  // Abrir o seletor de livros fecha qualquer outro painel do Leitor
  // (estudo, pesquisa, tipografia, configurações): só um painel por vez,
  // e o seletor — camada máxima, por portal — fica por cima de tudo.
  const openBookSelector = () => {
    setTypographyOpen(false);
    setSettingsOpen(false);
    setStudyPanelOpen(false);
    setChapterSearchOpen(false);
    setBookSelectorOpen(true);
  };

  const openPanelTab = (
    tab: 'contexto' | 'salvos' | 'historico',
    options?: { focusNote?: boolean },
  ) => {
    setTypographyOpen(false);
    setSettingsOpen(false);
    setBookSelectorOpen(false);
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
      ? { list: 'space-y-1', line: 'leading-[1.68]', row: 'px-3 py-1.5' }
      : lineDensity === 'amplo'
        ? { list: 'space-y-3.5', line: 'leading-[2.05]', row: 'px-3.5 py-2.5' }
        : { list: 'space-y-2', line: 'leading-[1.88]', row: 'px-3.5 py-2' };

  return (
    <div className="space-y-3.5">
      {/* Cabeçalho compacto e barra de ícones do Leitor Bíblico */}
      <div ref={toolbarPopoversRef} className="relative">
        <section
          aria-label="Controles do Leitor Bíblico"
          className="rounded-lg bg-[var(--dalet-surface)] border border-[var(--dalet-border)] px-2.5 py-2 sm:px-3.5 flex flex-wrap items-center justify-between gap-2"
        >
          {/* Esquerda: Livro/Capítulo, Versículo, Sigla da Tradução e Setas */}
          <div className="flex flex-wrap items-center gap-1.5 min-w-0">
            <button
              type="button"
              onClick={openBookSelector}
              aria-label="Selecionar livro e capítulo"
              className="min-h-[38px] inline-flex items-center gap-1.5 rounded-md bg-[var(--dalet-olive-900)] px-2.5 sm:px-3 py-1.5 text-xs sm:text-sm font-medium text-[var(--dalet-ivory)] hover:bg-[var(--dalet-olive-800)] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
            >
              <DaletIcon name="book" size={15} className="text-[var(--dalet-gold-300)]" />
              <span className="truncate max-w-[130px] sm:max-w-none whitespace-nowrap">
                {currentBook.name} {currentChapter}
              </span>
              <DaletIcon name="chevron-down" size={14} />
            </button>

            <select
              aria-label="Ir para versículo"
              title="Ir para versículo"
              value={selectedVerseNumber ?? ''}
              onChange={(e) => {
                const val = Number(e.target.value);
                if (val) {
                  setSelectedVerseNumber(val);
                  commitLocationAndHistory(currentBook, currentChapter, val);
                  const el = document.getElementById(`dalet-verse-${val}`);
                  el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                }
              }}
              className="min-h-[38px] rounded-md bg-[var(--dalet-ivory)] border border-[var(--dalet-border)] px-2 font-dalet-mono text-xs font-medium text-[var(--dalet-olive-950)] focus:outline-none focus:border-[var(--dalet-olive-700)] cursor-pointer"
            >
              <option value="">v. —</option>
              {verses.map((v) => (
                <option key={v.number} value={v.number}>
                  v. {v.number}
                </option>
              ))}
            </select>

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
                  selectedVerseNumber,
                  nextEdition,
                );
              }}
              className="min-h-[38px] rounded-md bg-[var(--dalet-surface-subtle)] border border-[var(--dalet-border-strong)] px-2 text-xs font-semibold text-[var(--dalet-olive-950)] focus:outline-none focus:border-[var(--dalet-olive-700)] cursor-pointer"
            >
              {BIBLE_TRANSLATIONS.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.shortLabel}
                </option>
              ))}
            </select>

            <div className="inline-flex items-center rounded-md border border-[var(--dalet-border)] bg-[var(--dalet-ivory)] p-0.5">
              <button
                type="button"
                disabled={isAtBeginning}
                onClick={handlePreviousChapter}
                aria-label="Capítulo anterior"
                title="Capítulo anterior"
                className="inline-flex h-8 w-8 items-center justify-center rounded text-[var(--dalet-olive-900)] hover:bg-[var(--dalet-surface)] disabled:opacity-35 disabled:pointer-events-none transition-colors cursor-pointer"
              >
                <DaletIcon name="chevron-left" size={15} />
              </button>
              <button
                type="button"
                disabled={isAtEnd}
                onClick={handleNextChapter}
                aria-label="Próximo capítulo"
                title="Próximo capítulo"
                className="inline-flex h-8 w-8 items-center justify-center rounded text-[var(--dalet-olive-900)] hover:bg-[var(--dalet-surface)] disabled:opacity-35 disabled:pointer-events-none transition-colors cursor-pointer"
              >
                <DaletIcon name="chevron-right" size={15} />
              </button>
            </div>
          </div>

          {/* Direita: Barra compacta de ícones para funcionalidades reais */}
          <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                setTypographyOpen(false);
                setSettingsOpen(false);
                setBookSelectorOpen(false);
                setStudyPanelOpen(false);
                setChapterSearchOpen(true);
              }}
              aria-expanded={chapterSearchOpen}
              aria-label="Pesquisar no capítulo ou nas Escrituras"
              title="Pesquisar"
              className={`inline-flex h-9 w-9 items-center justify-center rounded-md border transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)] ${
                chapterSearchOpen
                  ? 'bg-[var(--dalet-olive-900)] text-[var(--dalet-ivory)] border-[var(--dalet-olive-900)]'
                  : 'border-transparent text-[var(--dalet-ink-muted)] hover:bg-[var(--dalet-ivory)] hover:text-[var(--dalet-olive-950)]'
              }`}
            >
              <DaletIcon name="search" size={16} />
            </button>

            <button
              type="button"
              onClick={() => openPanelTab('salvos')}
              aria-label="Abrir favoritos e salvos"
              title={`Favoritos (${favoriteList.length})`}
              className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-transparent text-[var(--dalet-ink-muted)] hover:bg-[var(--dalet-ivory)] hover:text-[var(--dalet-olive-950)] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
            >
              <DaletIcon
                name="star"
                size={16}
                className={
                  favoriteList.length > 0 ? 'text-[var(--dalet-gold-700)]' : ''
                }
              />
            </button>

            <button
              type="button"
              onClick={() =>
                openPanelTab(selectedVerse ? 'contexto' : 'salvos', {
                  focusNote: Boolean(selectedVerse),
                })
              }
              aria-label="Abrir anotações"
              title={`Anotações (${annotationsList.length})`}
              className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-transparent text-[var(--dalet-ink-muted)] hover:bg-[var(--dalet-ivory)] hover:text-[var(--dalet-olive-950)] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
            >
              <DaletIcon name="notes" size={16} />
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
              className={`inline-flex h-9 px-2.5 items-center justify-center rounded-md border text-xs font-serif font-semibold tracking-tight transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)] ${
                typographyOpen
                  ? 'bg-[var(--dalet-olive-900)] text-[var(--dalet-ivory)] border-[var(--dalet-olive-900)]'
                  : 'bg-[var(--dalet-ivory)] text-[var(--dalet-olive-950)] border-[var(--dalet-border)] hover:border-[var(--dalet-olive-700)]'
              }`}
            >
              Aa
            </button>

            <button
              type="button"
              onClick={() => {
                setTypographyOpen(false);
                setSettingsOpen((prev) => !prev);
              }}
              aria-expanded={settingsOpen}
              aria-label="Configurações de leitura"
              title="Configurações de leitura"
              className={`inline-flex h-9 w-9 items-center justify-center rounded-md border transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)] ${
                settingsOpen
                  ? 'bg-[var(--dalet-olive-900)] text-[var(--dalet-ivory)] border-[var(--dalet-olive-900)]'
                  : 'border-transparent text-[var(--dalet-ink-muted)] hover:bg-[var(--dalet-ivory)] hover:text-[var(--dalet-olive-950)]'
              }`}
            >
              <DaletIcon name="sliders" size={16} />
            </button>

            <button
              type="button"
              onClick={() => handleShare()}
              aria-label={
                copiedKey === 'chapter'
                  ? 'Referência copiada'
                  : 'Compartilhar capítulo'
              }
              title={
                copiedKey === 'chapter'
                  ? 'Referência copiada'
                  : 'Compartilhar capítulo'
              }
              className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-transparent text-[var(--dalet-ink-muted)] hover:bg-[var(--dalet-ivory)] hover:text-[var(--dalet-olive-950)] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
            >
              <DaletIcon
                name={copiedKey === 'chapter' ? 'check' : 'share'}
                size={16}
                className={
                  copiedKey === 'chapter' ? 'text-[var(--dalet-gold-700)]' : ''
                }
              />
            </button>

            <button
              type="button"
              onClick={() => {
                setTypographyOpen(false);
                setSettingsOpen(false);
                setBookSelectorOpen(false);
                setChapterSearchOpen(false);
                setStudyPanelOpen((prev) => !prev);
              }}
              aria-expanded={studyPanelOpen}
              aria-label={
                studyPanelOpen
                  ? 'Ocultar painéis complementares'
                  : 'Abrir painéis complementares e estudo'
              }
              title={
                studyPanelOpen
                  ? 'Ocultar ferramentas de estudo'
                  : 'Painéis complementares e exegese'
              }
              className={`inline-flex h-9 w-9 items-center justify-center rounded-md border transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)] ${
                studyPanelOpen
                  ? 'bg-[var(--dalet-gold-100)] border-[var(--dalet-gold-500)] text-[var(--dalet-olive-950)]'
                  : 'bg-[var(--dalet-ivory)] border-[var(--dalet-border)] text-[var(--dalet-olive-900)] hover:border-[var(--dalet-olive-700)]'
              }`}
            >
              <DaletIcon
                name={studyPanelOpen ? 'panel-close' : 'panel-open'}
                size={16}
              />
            </button>
          </div>
        </section>

        {/* Popover compacto de Controle Tipográfico (Aa) */}
        {typographyOpen && (
          <div
            role="dialog"
            aria-label="Controle tipográfico Aa"
            className="absolute right-0 mt-1.5 z-30 w-60 rounded-lg bg-[var(--dalet-surface)] border border-[var(--dalet-border-strong)] p-3.5 shadow-lg space-y-2.5"
          >
            <div className="flex items-center justify-between text-xs">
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
                className="inline-flex h-9 flex-1 items-center justify-center gap-1 rounded text-xs font-medium text-[var(--dalet-olive-950)] hover:bg-[var(--dalet-surface)] disabled:opacity-40 cursor-pointer"
              >
                <DaletIcon name="minus" size={14} />
                <span>A-</span>
              </button>

              <span className="font-dalet-mono text-xs text-[var(--dalet-ink-muted)] px-1">
                {fontSizePx}
              </span>

              <button
                type="button"
                onClick={() => updateFontSize(fontSizePx + 1)}
                disabled={fontSizePx >= MAX_FONT_SIZE}
                aria-label="Aumentar tamanho da fonte"
                title="Aumentar fonte"
                className="inline-flex h-9 flex-1 items-center justify-center gap-1 rounded text-xs font-medium text-[var(--dalet-olive-950)] hover:bg-[var(--dalet-surface)] disabled:opacity-40 cursor-pointer"
              >
                <span>A+</span>
                <DaletIcon name="plus" size={14} />
              </button>
            </div>
          </div>
        )}

        {/* Popover compacto de Configurações de leitura */}
        {settingsOpen && (
          <div
            role="dialog"
            aria-label="Configurações de leitura"
            className="absolute right-0 mt-1.5 z-30 w-64 rounded-lg bg-[var(--dalet-surface)] border border-[var(--dalet-border-strong)] p-3.5 shadow-lg space-y-3"
          >
            <div className="space-y-1.5">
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

      {/* Área principal sempre centrada no texto bíblico */}
      <div className="grid grid-cols-1 items-start">
        {/* Folha editorial do texto bíblico */}
        <article className="mx-auto w-full max-w-[820px] rounded-lg bg-[var(--dalet-surface)] border border-[var(--dalet-border)] px-4 py-6 sm:px-10 sm:py-9">
          <header className="mx-auto max-w-[66ch] pb-4 border-b border-[var(--dalet-border)] flex items-baseline justify-between gap-3">
            <div>
              <p className="text-[11px] font-medium tracking-[0.05em] text-[var(--dalet-gold-700)]">
                {currentBook.testament === 'AT' ? 'Antigo Testamento' : 'Novo Testamento'} ·{' '}
                {currentEdition.shortLabel}
              </p>
              <h2 className="font-dalet-display text-2xl sm:text-3xl font-semibold text-[var(--dalet-olive-950)] mt-0.5">
                {currentBook.name} {currentChapter}
              </h2>
            </div>

            <span className="font-dalet-mono text-[11px] text-[var(--dalet-ink-subtle)] shrink-0">
              {loadingChapter ? '...' : `${verses.length} v.`}
            </span>
          </header>

          {/* Lista integral dos versículos */}
          <div className={`mx-auto max-w-[66ch] py-5 ${verseDensityClasses.list}`}>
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
                const highlightTone = highlightsByKey[key] ?? 'none';
                const highlightOption = VERSE_HIGHLIGHT_OPTIONS.find(
                  (opt) => opt.id === highlightTone,
                );
                const isFav = !!favoritesByKey[key];
                const note = notesByKey[key];

                return (
                  <div
                    key={verse.number}
                    id={`dalet-verse-${verse.number}`}
                    className={`rounded-md transition-colors duration-150 ${verseDensityClasses.row} ${
                      highlightOption?.surfaceClass || ''
                    } ${
                      // O fundo marfim do versículo selecionado cobria a cor
                      // do destaque: a cor escolhida sumia justo enquanto o
                      // versículo estava selecionado. Selecionado agora só
                      // ganha o anel dourado; o fundo marfim só aparece
                      // quando não há destaque.
                      isSelected
                        ? `ring-1 ring-[var(--dalet-gold-600)] ${
                            highlightTone === 'none'
                              ? 'bg-[var(--dalet-ivory)]/70'
                              : ''
                          }`
                        : 'hover:bg-[var(--dalet-ivory)]/40'
                    }`}
                  >
                    <div
                      role="button"
                      tabIndex={0}
                      onClick={() => handleSelectVerse(verse.number)}
                      onMouseUp={() => handleCaptureVerseSelection(verse.number)}
                      onTouchEnd={() => handleCaptureVerseSelection(verse.number)}
                      onKeyUp={() => handleCaptureVerseSelection(verse.number)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          handleSelectVerse(verse.number);
                        }
                      }}
                      aria-pressed={isSelected}
                      className="w-full text-left select-text cursor-pointer focus-visible:outline-none"
                    >
                      <p
                        className={`font-serif ${verseDensityClasses.line} text-[var(--dalet-ink)]`}
                        style={{ fontSize: `${fontSizePx}px` }}
                      >
                        {/*
                          Número do versículo clicável: abre o painel de
                          estudo com as ocorrências dos assuntos do
                          versículo em toda a Bíblia.
                        */}
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleVerseNumberClick(verse.number);
                          }}
                          aria-label={`Estudar o versículo ${verse.number} — ocorrências em toda a Bíblia`}
                          title="Ver ocorrências deste versículo em toda a Bíblia"
                          className="mr-1.5 font-dalet-mono text-[0.64em] font-medium text-[var(--dalet-gold-700)]/85 align-super select-none cursor-pointer rounded px-0.5 hover:bg-[var(--dalet-gold-100)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
                        >
                          {verse.number}
                        </button>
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
                            if (!part.clean) return <span key={idx}>{part.text}</span>;
                            return (
                              <button
                                key={idx}
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  // contentIndex marca a posição da palavra
                                  // entre as palavras de conteúdo — o sheet
                                  // sugere o Strong correspondente por posição.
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
                                className="cursor-pointer rounded-sm hover:bg-[var(--dalet-gold-100)] hover:text-[var(--dalet-olive-950)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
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

                    {/* Micro-barra discreta de ações rápidas no versículo selecionado */}
                    {isSelected && (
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
                );
              })
            )}
          </div>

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

      {/* Bottom Sheet de painéis complementares, anotações, favoritos, destaques e exegese */}
      <DaletBottomSheet
        isOpen={studyPanelOpen}
        onClose={() => setStudyPanelOpen(false)}
        size="md"
        subtitle={`${currentBook.name} ${currentChapter}${selectedVerse ? `:${selectedVerse.number}` : ''} · ${currentEdition.shortLabel}`}
        title={
          selectedVerse
            ? `Estudo do Versículo ${selectedVerse.number}`
            : 'Estudo, Salvos e Histórico'
        }
        ariaLabel="Painel complementar de estudo"
        contentClassName="p-0"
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

      {/* Bottom Sheet de seleção dos 66 livros, capítulos e versículos */}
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
