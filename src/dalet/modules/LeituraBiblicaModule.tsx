import { useEffect, useMemo, useState } from 'react';
import { ReaderBookSelector } from '../components/ReaderBookSelector';
import {
  VerseStudyPanel,
  type VerseAnnotation,
} from '../components/VerseStudyPanel';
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
import type { DaletModuleProps } from '../types/navigation';
import { DaletButton, DaletIcon } from '../ui';

const MIN_FONT_SIZE = 15;
const MAX_FONT_SIZE = 24;

function makeVerseKey(bookId: string, chapter: number, verse: number): string {
  return `${bookId}:${chapter}:${verse}`;
}

export default function LeituraBiblicaModule({
  selectedTool,
  onNavigateModule,
}: DaletModuleProps) {
  const bibleService = useMemo(() => getBiblicalTextService(), []);

  // Inicia em Romanos 8 (coerente com a Continuidade de Leitura da página inicial)
  const initialBook =
    BIBLICAL_BOOKS.find((b) => b.id === 'rom') ?? BIBLICAL_BOOKS[0];

  const [currentBook, setCurrentBook] = useState<BiblicalBook>(initialBook);
  const [currentChapter, setCurrentChapter] = useState<number>(8);
  const [selectedEditionId, setSelectedEditionId] =
    useState<BibleTranslationId>('ARC');
  const [fontSizePx, setFontSizePx] = useState<number>(18);
  const [selectedVerseNumber, setSelectedVerseNumber] = useState<number | null>(1);
  const [bookSelectorOpen, setBookSelectorOpen] = useState<boolean>(false);
  const [studyPanelOpen, setStudyPanelOpen] = useState<boolean>(true);

  const [verses, setVerses] = useState<ReaderVerse[]>([]);
  const [loadingChapter, setLoadingChapter] = useState<boolean>(true);
  const [chapterError, setChapterError] = useState<string | null>(null);
  const [chapterFromCache, setChapterFromCache] = useState<boolean>(false);
  const [reloadToken, setReloadToken] = useState<number>(0);

  const [highlightsByKey, setHighlightsByKey] = useState<
    Record<string, VerseHighlightTone>
  >({});
  const [favoritesByKey, setFavoritesByKey] = useState<
    Record<string, { bookId: string; chapter: number; verse: number; reference: string }>
  >({});
  const [notesByKey, setNotesByKey] = useState<Record<string, VerseAnnotation>>({});
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Sincroniza quando outro micronúcleo solicita abrir uma referência específica no Leitor
  useEffect(() => {
    if (!selectedTool || selectedTool.targetModuleId !== 'leitura-biblica') return;
    const resolved = bibleService.resolveReference(selectedTool.title);
    if (!resolved) return;
    setCurrentBook(resolved.book);
    setCurrentChapter(resolved.chapter);
    setSelectedVerseNumber(resolved.verse);
  }, [bibleService, selectedTool]);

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

  const handleSelectLocation = (
    book: BiblicalBook,
    chapter: number,
    verse?: number,
  ) => {
    setCurrentBook(book);
    setCurrentChapter(chapter);
    setSelectedVerseNumber(verse ?? null);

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
      setCurrentChapter((prev) => prev - 1);
      setSelectedVerseNumber(null);
      return;
    }
    const prevBook = BIBLICAL_BOOKS.find(
      (b) => b.order === currentBook.order - 1,
    );
    if (prevBook) {
      setCurrentBook(prevBook);
      setCurrentChapter(prevBook.chapters);
      setSelectedVerseNumber(null);
    }
  };

  const handleNextChapter = () => {
    if (isAtEnd) return;
    if (currentChapter < currentBook.chapters) {
      setCurrentChapter((prev) => prev + 1);
      setSelectedVerseNumber(null);
      return;
    }
    const nextBook = BIBLICAL_BOOKS.find(
      (b) => b.order === currentBook.order + 1,
    );
    if (nextBook) {
      setCurrentBook(nextBook);
      setCurrentChapter(1);
      setSelectedVerseNumber(null);
    }
  };

  const handleSelectVerse = (verseNumber: number) => {
    setSelectedVerseNumber((prev) => (prev === verseNumber ? null : verseNumber));
    setStudyPanelOpen(true);
  };

  const handleChangeHighlight = (tone: VerseHighlightTone) => {
    if (!selectedVerseKey) return;
    setHighlightsByKey((prev) => ({
      ...prev,
      [selectedVerseKey]: tone,
    }));
  };

  const handleToggleFavorite = () => {
    if (!selectedVerseKey || !selectedVerse) return;
    setFavoritesByKey((prev) => {
      if (prev[selectedVerseKey]) {
        const next = { ...prev };
        delete next[selectedVerseKey];
        return next;
      }
      return {
        ...prev,
        [selectedVerseKey]: {
          bookId: currentBook.id,
          chapter: currentChapter,
          verse: selectedVerse.number,
          reference: `${currentBook.name} ${currentChapter}:${selectedVerse.number}`,
        },
      };
    });
  };

  const handleSaveNote = (text: string) => {
    if (!selectedVerseKey || !selectedVerse) return;
    const trimmed = text.trim();
    setNotesByKey((prev) => {
      if (!trimmed) {
        const next = { ...prev };
        delete next[selectedVerseKey];
        return next;
      }
      return {
        ...prev,
        [selectedVerseKey]: {
          key: selectedVerseKey,
          reference: `${currentBook.name} ${currentChapter}:${selectedVerse.number}`,
          text: trimmed,
          updatedAt: 'Sessão atual',
        },
      };
    });
  };

  const handleShare = async (verseToShare?: number) => {
    const refText = verseToShare
      ? `${currentBook.name} ${currentChapter}:${verseToShare} (${currentEdition.name}) — DALET ESTUDOS`
      : `${currentBook.name} ${currentChapter} (${currentEdition.name}) — DALET ESTUDOS`;
    const copyId = verseToShare ? `verse-${verseToShare}` : 'chapter';

    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(refText);
      }
    } catch {
      // Fallback silencioso em ambientes sem permissão de área de transferência
    }

    setCopiedKey(copyId);
    window.setTimeout(() => setCopiedKey(null), 1800);
  };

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

  return (
    <div className="space-y-5">
      {/* 5. Barra superior do Leitor com livro, capítulo, versão, fonte, compartilhamento e painel */}
      <section
        aria-label="Controles do Leitor Bíblico"
        className="rounded-lg bg-[var(--dalet-surface)] border border-[var(--dalet-border)] p-3.5 sm:px-5 sm:py-4"
      >
        <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
          {/* Esquerda: Livro, Capítulo, Versículo e Seletor de Tradução */}
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setBookSelectorOpen(true)}
              aria-label="Selecionar livro e capítulo"
              className="min-h-[40px] inline-flex items-center gap-2.5 rounded-md bg-[var(--dalet-olive-900)] px-3.5 py-2 text-sm font-medium text-[var(--dalet-ivory)] hover:bg-[var(--dalet-olive-800)] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
            >
              <DaletIcon name="book" size={16} className="text-[var(--dalet-gold-300)]" />
              <span className="whitespace-nowrap">
                {currentBook.name} {currentChapter}
              </span>
              <DaletIcon name="chevron-down" size={15} />
            </button>

            {/* Navegação rápida de versículo */}
            <label className="inline-flex items-center gap-1.5 rounded-md bg-[var(--dalet-ivory)] border border-[var(--dalet-border)] px-2.5 min-h-[40px] text-xs text-[var(--dalet-ink-muted)]">
              <span className="whitespace-nowrap">Versículo</span>
              <select
                aria-label="Ir para versículo"
                value={selectedVerseNumber ?? ''}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  if (val) {
                    setSelectedVerseNumber(val);
                    setStudyPanelOpen(true);
                    const el = document.getElementById(`dalet-verse-${val}`);
                    el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                  }
                }}
                className="bg-transparent font-dalet-mono text-xs font-medium text-[var(--dalet-olive-950)] focus:outline-none cursor-pointer"
              >
                <option value="">Todos</option>
                {verses.map((v) => (
                  <option key={v.number} value={v.number}>
                    {v.number}
                  </option>
                ))}
              </select>
            </label>

            {/* 4. Seletor de tradução oficial conectada ao Supabase */}
            <label className="inline-flex items-center gap-2 rounded-md bg-[var(--dalet-surface)] border border-[var(--dalet-border-strong)] px-3 min-h-[40px] text-xs text-[var(--dalet-ink-muted)]">
              <span className="hidden sm:inline whitespace-nowrap">Tradução:</span>
              <select
                aria-label="Selecionar edição ou tradução"
                value={selectedEditionId}
                onChange={(e) => setSelectedEditionId(e.target.value as BibleTranslationId)}
                className="bg-transparent text-xs font-medium text-[var(--dalet-olive-950)] focus:outline-none cursor-pointer max-w-[200px] sm:max-w-none"
              >
                {BIBLE_TRANSLATIONS.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.name}
                  </option>
                ))}
              </select>
            </label>
          </div>

          {/* Direita: Controles de fonte, compartilhamento e painel de ferramentas */}
          <div className="flex flex-wrap items-center gap-2">
            {/* 6. Controles de tamanho de fonte */}
            <div
              role="group"
              aria-label="Tamanho da fonte de leitura"
              className="inline-flex items-center rounded-md bg-[var(--dalet-ivory)] border border-[var(--dalet-border)] p-0.5 min-h-[40px]"
            >
              <button
                type="button"
                onClick={() =>
                  setFontSizePx((prev) => Math.max(MIN_FONT_SIZE, prev - 1))
                }
                disabled={fontSizePx <= MIN_FONT_SIZE}
                aria-label="Diminuir tamanho da fonte"
                title="Diminuir fonte"
                className="inline-flex h-8 w-8 items-center justify-center rounded text-[var(--dalet-olive-900)] hover:bg-[var(--dalet-surface)] disabled:opacity-40 cursor-pointer"
              >
                <DaletIcon name="minus" size={14} />
              </button>
              <span className="px-2 font-dalet-mono text-xs text-[var(--dalet-ink-muted)]">
                {fontSizePx}px
              </span>
              <button
                type="button"
                onClick={() =>
                  setFontSizePx((prev) => Math.min(MAX_FONT_SIZE, prev + 1))
                }
                disabled={fontSizePx >= MAX_FONT_SIZE}
                aria-label="Aumentar tamanho da fonte"
                title="Aumentar fonte"
                className="inline-flex h-8 w-8 items-center justify-center rounded text-[var(--dalet-olive-900)] hover:bg-[var(--dalet-surface)] disabled:opacity-40 cursor-pointer"
              >
                <DaletIcon name="plus" size={14} />
              </button>
            </div>

            <DaletButton
              variant="secondary"
              size="sm"
              leadingIcon={
                <DaletIcon
                  name={copiedKey === 'chapter' ? 'check' : 'share'}
                  size={15}
                />
              }
              onClick={() => handleShare()}
            >
              {copiedKey === 'chapter' ? 'Referência copiada' : 'Compartilhar'}
            </DaletButton>

            <DaletButton
              variant={studyPanelOpen ? 'subtle' : 'secondary'}
              size="sm"
              aria-expanded={studyPanelOpen}
              leadingIcon={
                <DaletIcon
                  name={studyPanelOpen ? 'panel-close' : 'panel-open'}
                  size={15}
                  className={studyPanelOpen ? 'text-[var(--dalet-gold-700)]' : ''}
                />
              }
              onClick={() => setStudyPanelOpen((prev) => !prev)}
            >
              {studyPanelOpen ? 'Ocultar ferramentas' : 'Ferramentas de estudo'}
            </DaletButton>
          </div>
        </div>
      </section>

      {/* Barra de fonte bíblica conectada ao Supabase */}
      <div className="rounded-md bg-[var(--dalet-surface-subtle)] border border-[var(--dalet-border)] px-4 py-2.5 flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between text-xs text-[var(--dalet-ink-muted)]">
        <span>
          <strong className="font-semibold text-[var(--dalet-olive-900)]">
            Fonte oficial Supabase ({currentEdition.code}):
          </strong>{' '}
          {loadingChapter
            ? `carregando ${currentBook.name} ${currentChapter}...`
            : chapterError
              ? 'erro de conexão com a base bíblica'
              : `${verses.length} versículos exibidos integralmente${
                  chapterFromCache ? ' · recuperado do cache' : ''
                }.`}
        </span>
        <span className="font-dalet-mono text-[11px] text-[var(--dalet-ink-subtle)] shrink-0">
          {currentBook.testament === 'AT' ? 'Antigo Testamento' : 'Novo Testamento'} · {currentBook.category}
        </span>
      </div>

      {/* Área principal: Coluna de leitura + Painel de ferramentas de estudo */}
      <div
        className={`grid gap-6 items-start ${
          studyPanelOpen ? 'grid-cols-1 lg:grid-cols-[minmax(0,1fr)_340px]' : 'grid-cols-1'
        }`}
      >
        {/* Coluna de leitura bíblica */}
        <article className="rounded-lg bg-[var(--dalet-surface)] border border-[var(--dalet-border)] px-5 py-7 sm:px-10 sm:py-10">
          <header className="mx-auto max-w-[70ch] pb-6 border-b border-[var(--dalet-border)] flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-medium tracking-[0.06em] text-[var(--dalet-gold-700)]">
                {currentEdition.name}
              </p>
              <h2 className="font-dalet-display text-3xl sm:text-4xl font-semibold text-[var(--dalet-olive-950)] mt-1">
                {currentBook.name}, Capítulo {currentChapter}
              </h2>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <DaletButton
                variant="subtle"
                size="sm"
                disabled={isAtBeginning}
                aria-label="Capítulo anterior"
                onClick={handlePreviousChapter}
              >
                <DaletIcon name="chevron-left" size={16} />
              </DaletButton>
              <DaletButton
                variant="subtle"
                size="sm"
                disabled={isAtEnd}
                aria-label="Próximo capítulo"
                onClick={handleNextChapter}
              >
                <DaletIcon name="chevron-right" size={16} />
              </DaletButton>
            </div>
          </header>

          {/* Lista de versículos com legibilidade acadêmica */}
          <div className="mx-auto max-w-[70ch] py-6 space-y-2">
            {loadingChapter ? (
              <div className="py-12 text-center text-sm text-[var(--dalet-ink-muted)]">
                Carregando {currentBook.name} {currentChapter} ({currentEdition.code}) do Supabase...
              </div>
            ) : chapterError ? (
              <div className="rounded-md border border-[#DFC7BE] bg-[#FCF6F3] p-5 text-center space-y-3">
                <p className="text-sm font-medium text-[#844332]">{chapterError}</p>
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
                  className={`rounded-md px-3.5 py-2.5 transition-colors duration-150 ${
                    highlightOption?.surfaceClass || ''
                  } ${
                    isSelected
                      ? 'ring-1 ring-[var(--dalet-gold-600)] bg-[var(--dalet-ivory)]/75'
                      : 'hover:bg-[var(--dalet-ivory)]/45'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => handleSelectVerse(verse.number)}
                    aria-pressed={isSelected}
                    className="w-full text-left cursor-pointer focus-visible:outline-none"
                  >
                    <p
                      className="leading-[1.82] text-[var(--dalet-ink)]"
                      style={{ fontSize: `${fontSizePx}px` }}
                    >
                      <sup className="mr-2 font-dalet-mono text-[0.72em] font-semibold text-[var(--dalet-gold-700)] select-none">
                        {verse.number}
                      </sup>
                      <span>{verse.text}</span>
                    </p>
                  </button>

                  {(isFav || note || isSelected) && (
                    <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-[var(--dalet-ink-subtle)]">
                      {isFav && (
                        <span className="inline-flex items-center gap-1 text-[var(--dalet-gold-700)] font-medium">
                          <DaletIcon
                            name="star"
                            size={12}
                            className="fill-[var(--dalet-gold-500)]"
                          />
                          <span>Favorito</span>
                        </span>
                      )}
                      {note && (
                        <span className="inline-flex items-center gap-1 text-[var(--dalet-olive-800)]">
                          <DaletIcon name="notes" size={12} />
                          <span>Anotação: {note.text}</span>
                        </span>
                      )}
                    </div>
                  )}
                </div>
              );
            })
            )}
          </div>

          {/* 12. Navegação entre capítulos no rodapé da leitura */}
          <footer className="mx-auto max-w-[70ch] pt-6 border-t border-[var(--dalet-border)] flex flex-wrap items-center justify-between gap-3">
            <DaletButton
              variant="secondary"
              size="md"
              disabled={isAtBeginning}
              leadingIcon={<DaletIcon name="arrow-left" size={16} />}
              onClick={handlePreviousChapter}
            >
              Capítulo anterior
            </DaletButton>

            <span className="font-dalet-mono text-xs text-[var(--dalet-ink-subtle)]">
              {currentBook.abbr} {currentChapter} / {currentBook.chapters}
            </span>

            <DaletButton
              variant="primary"
              size="md"
              disabled={isAtEnd}
              trailingIcon={<DaletIcon name="arrow-right" size={16} />}
              onClick={handleNextChapter}
            >
              Próximo capítulo
            </DaletButton>
          </footer>
        </article>

        {/* 11. Painel de ferramentas de estudo e contexto do versículo */}
        {studyPanelOpen && (
          <div className="lg:sticky lg:top-4">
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
              onToggleFavorite={handleToggleFavorite}
              onSaveNote={handleSaveNote}
              onShareVerse={() => handleShare(selectedVerse?.number)}
              copiedFeedback={
                selectedVerse ? copiedKey === `verse-${selectedVerse.number}` : false
              }
              onNavigateModule={onNavigateModule}
              favoriteReferences={favoriteList}
              annotations={annotationsList}
              onJumpToReference={(bookId, chapterNum, verseNum) => {
                const targetBook = BIBLICAL_BOOKS.find((b) => b.id === bookId);
                if (targetBook) {
                  handleSelectLocation(targetBook, chapterNum, verseNum);
                }
              }}
              onClearSelectedVerse={() => setSelectedVerseNumber(null)}
            />
          </div>
        )}
      </div>

      {/* Modal de seleção dos 66 livros, capítulos e versículos */}
      <ReaderBookSelector
        isOpen={bookSelectorOpen}
        onClose={() => setBookSelectorOpen(false)}
        selectedBook={currentBook}
        selectedChapter={currentChapter}
        onSelectLocation={handleSelectLocation}
        demoVerseCount={verses.length || 12}
        verseCount={verses.length}
      />
    </div>
  );
}
