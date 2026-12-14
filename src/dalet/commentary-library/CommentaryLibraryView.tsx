import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type FormEvent,
} from 'react';
import {
  BookMarked,
  Check,
  Columns2,
  Copy,
  Download,
  Loader2,
  Search,
  Star,
  X,
} from 'lucide-react';
import { DaletBottomSheet } from '../ui/DaletBottomSheet';
import { CommentaryFichaInspector } from './CommentaryFichaInspector';
import type {
  CommentaryBookOption,
  CommentaryCatalogEntry,
  CommentaryCategoryId,
  CommentaryDataProvider,
  CommentaryHostBridge,
  CommentaryResearcherAnnotation,
  CommentaryRightsStatus,
  CommentarySearchQuery,
  CommentarySearchResult,
} from './contracts';

export interface CommentaryLibraryViewProps {
  books: CommentaryBookOption[];
  provider: CommentaryDataProvider;
  hostBridge: CommentaryHostBridge;
  /** Pedido da busca universal: abrir o item exato (ver buscaTipos.ts). */
  initialSectionId?: string | null;
  sectionRequestNonce?: number;
}

const CATEGORIES: Array<{ id: CommentaryCategoryId; label: string }> = [
  { id: 'todos', label: 'Acervo Geral' },
  { id: 'livro', label: 'Por livro' },
  { id: 'capitulo', label: 'Por capítulo' },
  { id: 'versiculo', label: 'Por versículo' },
  { id: 'linguistico', label: 'Linguísticos' },
  { id: 'historico', label: 'Históricos' },
  { id: 'teologico', label: 'Teológicos' },
  { id: 'exegetico', label: 'Exegéticos' },
  { id: 'obra_referencia', label: 'Obras de referência' },
  { id: 'autor', label: 'Autores e pesquisadores' },
  { id: 'bibliografia', label: 'Bibliografia' },
];

const RIGHTS_SHORT_LABEL: Record<CommentaryRightsStatus, string> = {
  dominio_publico: 'Domínio Público',
  licenca_aberta: 'Licença Aberta',
  metadados_bibliograficos: 'Metadados · Obra Protegida',
};

const FAVORITES_STORAGE_KEY = 'dalet_commentary_favorites_v1';

function readStoredFavorites(): string[] {
  try {
    const raw = window.localStorage.getItem(FAVORITES_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as string[]) : [];
  } catch {
    return [];
  }
}

function saveStoredFavorites(ids: string[]): void {
  try {
    window.localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(ids));
  } catch {
    // Silencioso
  }
}

function readAnnotation(entryId: string): CommentaryResearcherAnnotation {
  try {
    const raw = window.localStorage.getItem(`dalet_commentary_notes:${entryId}`);
    if (!raw) {
      return { entryId, noteText: '', customPageRef: '', updatedAt: '' };
    }
    const parsed = JSON.parse(raw) as Partial<CommentaryResearcherAnnotation>;
    return {
      entryId,
      noteText: parsed.noteText ?? '',
      customPageRef: parsed.customPageRef ?? '',
      updatedAt: parsed.updatedAt ?? '',
    };
  } catch {
    return { entryId, noteText: '', customPageRef: '', updatedAt: '' };
  }
}

function saveAnnotation(annotation: CommentaryResearcherAnnotation): void {
  try {
    window.localStorage.setItem(
      `dalet_commentary_notes:${annotation.entryId}`,
      JSON.stringify(annotation),
    );
  } catch {
    // Silencioso
  }
}

export function CommentaryLibraryView({
  books,
  provider,
  hostBridge,
  initialSectionId,
  sectionRequestNonce,
}: CommentaryLibraryViewProps) {
  const [category, setCategory] = useState<CommentaryCategoryId>('todos');
  const [authorQuery, setAuthorQuery] = useState('');
  const [workQuery, setWorkQuery] = useState('');
  const [bookId, setBookId] = useState('all');
  const [chapterInput, setChapterInput] = useState('');
  const [verseInput, setVerseInput] = useState('');
  const [onlyFavorites, setOnlyFavorites] = useState(false);

  const [favoriteIds, setFavoriteIds] = useState<string[]>(() =>
    readStoredFavorites(),
  );
  const [selectedEntry, setSelectedEntry] =
    useState<CommentaryCatalogEntry | null>(null);
  const [entrySheetOpen, setEntrySheetOpen] = useState(false);
  const [compareList, setCompareList] = useState<CommentaryCatalogEntry[]>([]);
  const [showComparator, setShowComparator] = useState(false);

  const [annotationsById, setAnnotationsById] = useState<
    Record<string, CommentaryResearcherAnnotation>
  >({});

  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<CommentarySearchResult | null>(null);
  const [copiedBib, setCopiedBib] = useState(false);

  const executeSearch = useCallback(
    async (overrides: Partial<CommentarySearchQuery> = {}) => {
      const parsedChapter = chapterInput.trim()
        ? Math.max(1, Number.parseInt(chapterInput, 10) || 1)
        : null;
      const parsedVerse = verseInput.trim()
        ? Math.max(1, Number.parseInt(verseInput, 10) || 1)
        : null;

      const query: CommentarySearchQuery = {
        category,
        authorQuery,
        workQuery,
        bookId,
        chapter: bookId === 'all' ? null : parsedChapter,
        verse: bookId === 'all' ? null : parsedVerse,
        onlyFavorites,
        favoriteIds,
        ...overrides,
      };

      setIsLoading(true);
      try {
        const res = await provider.searchCatalog(query);
        setResult(res);
        setSelectedEntry((prev) => {
          if (prev && res.items.some((i) => i.id === prev.id)) return prev;
          return res.items[0] ?? null;
        });
      } finally {
        setIsLoading(false);
      }
    },
    [
      authorQuery,
      bookId,
      category,
      chapterInput,
      favoriteIds,
      onlyFavorites,
      provider,
      verseInput,
      workQuery,
    ],
  );

  useEffect(() => {
    void executeSearch({});
  }, [executeSearch]);

  // Busca universal: `autor:<nome codificado>` já abre filtrando por
  // esse autor (a busca roda sozinha ao mudar authorQuery). Os demais
  // filtros são limpos para não esconder as obras do autor.
  useEffect(() => {
    if (!initialSectionId?.startsWith('autor:')) return;
    let nome = initialSectionId.slice('autor:'.length);
    try {
      nome = decodeURIComponent(nome);
    } catch {
      // Nome sem codificação válida: usa como veio.
    }
    nome = nome.trim();
    if (!nome) return;
    const filtroAutor =
      nome.includes(',') || /\s(e|&)\s/.test(nome)
        ? (nome.split(',')[0]?.trim().split(/\s+/)[0] ?? nome)
        : nome;
    setCategory('todos');
    setAuthorQuery(filtroAutor);
    setWorkQuery('');
    setBookId('all');
    setChapterInput('');
    setVerseInput('');
    setOnlyFavorites(false);
  }, [initialSectionId, sectionRequestNonce]);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    void executeSearch({});
  };

  const handleCategoryChange = (nextCat: CommentaryCategoryId) => {
    setCategory(nextCat);
    void executeSearch({ category: nextCat });
  };

  const handleToggleFavorite = (entryId: string) => {
    const exists = favoriteIds.includes(entryId);
    const nextIds = exists
      ? favoriteIds.filter((id) => id !== entryId)
      : [...favoriteIds, entryId];
    setFavoriteIds(nextIds);
    saveStoredFavorites(nextIds);
    if (onlyFavorites) {
      void executeSearch({ favoriteIds: nextIds });
    }
  };

  const handleToggleCompare = (entry: CommentaryCatalogEntry) => {
    setCompareList((prev) => {
      const exists = prev.some((i) => i.id === entry.id);
      if (exists) {
        return prev.filter((i) => i.id !== entry.id);
      }
      const next = [...prev, entry].slice(-3);
      setShowComparator(true);
      return next;
    });
  };

  const handlePresetCompareGenesis = () => {
    setCategory('versiculo');
    setBookId('gen');
    setChapterInput('1');
    setVerseInput('1');
    setAuthorQuery('');
    setWorkQuery('');
    setOnlyFavorites(false);
    void executeSearch({
      category: 'versiculo',
      bookId: 'gen',
      chapter: 1,
      verse: 1,
      authorQuery: '',
      workQuery: '',
      onlyFavorites: false,
    });
    if (result?.items) {
      const gnItems = result.items
        .filter((item) => item.bookId === 'gen' && item.chapter === 1)
        .slice(0, 3);
      if (gnItems.length >= 2) {
        setCompareList(gnItems);
        setShowComparator(true);
      }
    }
  };

  const activeAnnotation = useMemo(() => {
    if (!selectedEntry) {
      return { entryId: '', noteText: '', customPageRef: '', updatedAt: '' };
    }
    return annotationsById[selectedEntry.id] ?? readAnnotation(selectedEntry.id);
  }, [annotationsById, selectedEntry]);

  const handleUpdateAnnotation = (
    entryId: string,
    patch: Partial<
      Pick<CommentaryResearcherAnnotation, 'noteText' | 'customPageRef'>
    >,
  ) => {
    const current = annotationsById[entryId] ?? readAnnotation(entryId);
    const updated: CommentaryResearcherAnnotation = {
      ...current,
      ...patch,
      entryId,
      updatedAt: new Date().toLocaleTimeString('pt-BR', {
        hour: '2-digit',
        minute: '2-digit',
      }),
    };
    setAnnotationsById((prev) => ({ ...prev, [entryId]: updated }));
    saveAnnotation(updated);
  };

  const handleCopyAllBibliography = async () => {
    if (!result) return;
    const text = result.items.map((i) => i.bibliographicCitation).join('\n');
    try {
      await navigator.clipboard.writeText(text);
      setCopiedBib(true);
      window.setTimeout(() => setCopiedBib(false), 2000);
    } catch {
      // Silencioso
    }
  };

  const handleDownloadBibliography = () => {
    if (!result) return;
    const lines = [
      '# Bibliografia Catalogada — DALET ESTUDOS',
      '',
      ...result.items.map(
        (i) => `- ${i.bibliographicCitation} [${RIGHTS_SHORT_LABEL[i.rightsStatus]}]`,
      ),
      '',
    ];
    const blob = new Blob([lines.join('\n')], {
      type: 'text/markdown;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'bibliografia-dalet-estudos.md';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const currentBook = useMemo(
    () => books.find((b) => b.id === bookId) ?? null,
    [bookId, books],
  );

  return (
    <div className="space-y-6">
      {/* Cabeçalho da Biblioteca Acadêmica Digital */}
      <section className="rounded-lg border border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-6 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[var(--dalet-border)] pb-4">
          <div className="max-w-3xl">
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--dalet-gold)]">
              Biblioteca
            </p>
            <h2 className="dalet-serif mt-1 text-2xl font-semibold text-[var(--dalet-text)]">
              Biblioteca Acadêmica de Comentários & Referências
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-[var(--dalet-text-muted)]">
              Acervo estruturado por livro, capítulo, versículo, metodologia e
              autores. Reúne sínteses de obras em Domínio Público e fichas
              bibliográficas autorizadas de obras contemporâneas, com comparação
              lado a lado, referências de página, favoritos e anotações.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowComparator((v) => !v)}
              className={`inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-medium whitespace-nowrap ${
                showComparator
                  ? 'border-[var(--dalet-olive)] bg-[var(--dalet-olive)] text-[var(--dalet-on-olive)]'
                  : 'border-[var(--dalet-border-strong)] bg-[var(--dalet-surface-subtle)] text-[var(--dalet-text)] hover:border-[var(--dalet-olive)]'
              }`}
            >
              <Columns2 className="h-3.5 w-3.5" strokeWidth={1.75} />
              <span className="tabular-nums">
                Comparador ({compareList.length}/3)
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                const nextFav = !onlyFavorites;
                setOnlyFavorites(nextFav);
                void executeSearch({ onlyFavorites: nextFav });
              }}
              className={`inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-medium whitespace-nowrap ${
                onlyFavorites
                  ? 'border-[var(--dalet-gold)] bg-[var(--dalet-surface-subtle)] text-[var(--dalet-gold)]'
                  : 'border-[var(--dalet-border)] bg-[var(--dalet-surface)] text-[var(--dalet-text-muted)] hover:border-[var(--dalet-border-strong)]'
              }`}
            >
              <Star
                className="h-3.5 w-3.5"
                fill={onlyFavorites ? 'currentColor' : 'none'}
              />
              <span className="tabular-nums">
                Favoritos ({favoriteIds.length})
              </span>
            </button>
          </div>
        </div>

        {/* Barra das 10 categorias + Geral */}
        <div className="flex flex-wrap gap-1.5">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => handleCategoryChange(cat.id)}
              className={`rounded-md border px-2.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                category === cat.id
                  ? 'border-[var(--dalet-olive)] bg-[var(--dalet-olive)] text-[var(--dalet-on-olive)]'
                  : 'border-[var(--dalet-border)] bg-[var(--dalet-surface-subtle)] text-[var(--dalet-text-muted)] hover:border-[var(--dalet-olive)] hover:text-[var(--dalet-text)]'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Pesquisa por Autor, Obra e Passagem */}
        <form
          onSubmit={handleSubmit}
          className="grid grid-cols-1 gap-3 sm:grid-cols-12 sm:items-end"
        >
          <div className="sm:col-span-3">
            <label
              htmlFor="com-author-search"
              className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--dalet-text-subtle)]"
            >
              Pesquisar por autor
            </label>
            <input
              id="com-author-search"
              type="text"
              value={authorQuery}
              onChange={(e) => setAuthorQuery(e.target.value)}
              placeholder="Ex.: Calvino, Henry, Westcott..."
              className="h-10 w-full rounded-md border border-[var(--dalet-border-strong)] bg-[var(--dalet-surface)] px-3 text-xs text-[var(--dalet-text)] placeholder:text-[var(--dalet-text-subtle)] focus:border-[var(--dalet-olive)] focus:outline-none"
            />
          </div>

          <div className="sm:col-span-3">
            <label
              htmlFor="com-work-search"
              className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--dalet-text-subtle)]"
            >
              Pesquisar por obra ou tema
            </label>
            <input
              id="com-work-search"
              type="text"
              value={workQuery}
              onChange={(e) => setWorkQuery(e.target.value)}
              placeholder="Ex.: Léxico, Crítica textual, NICNT..."
              className="h-10 w-full rounded-md border border-[var(--dalet-border-strong)] bg-[var(--dalet-surface)] px-3 text-xs text-[var(--dalet-text)] placeholder:text-[var(--dalet-text-subtle)] focus:border-[var(--dalet-olive)] focus:outline-none"
            />
          </div>

          <div className="sm:col-span-2">
            <label
              htmlFor="com-book-filter"
              className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--dalet-text-subtle)]"
            >
              Passagem · Livro
            </label>
            <select
              id="com-book-filter"
              value={bookId}
              onChange={(e) => {
                setBookId(e.target.value);
                if (e.target.value === 'all') {
                  setChapterInput('');
                  setVerseInput('');
                }
              }}
              className="h-10 w-full rounded-md border border-[var(--dalet-border-strong)] bg-[var(--dalet-surface)] px-2.5 text-xs text-[var(--dalet-text)] focus:border-[var(--dalet-olive)] focus:outline-none"
            >
              <option value="all">Todos os livros</option>
              {books.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.order}. {b.name}
                </option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-1">
            <label
              htmlFor="com-cap-filter"
              className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--dalet-text-subtle)]"
            >
              Cap.
            </label>
            <input
              id="com-cap-filter"
              type="text"
              inputMode="numeric"
              disabled={bookId === 'all'}
              value={chapterInput}
              maxLength={3}
              placeholder={currentBook ? `1–${currentBook.chapters}` : '—'}
              onChange={(e) =>
                setChapterInput(e.target.value.replace(/[^0-9]/g, ''))
              }
              className="h-10 w-full rounded-md border border-[var(--dalet-border-strong)] bg-[var(--dalet-surface)] px-2 text-xs tabular-nums text-[var(--dalet-text)] disabled:opacity-50 focus:border-[var(--dalet-olive)] focus:outline-none"
            />
          </div>

          <div className="sm:col-span-1">
            <label
              htmlFor="com-ver-filter"
              className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--dalet-text-subtle)]"
            >
              Vers.
            </label>
            <input
              id="com-ver-filter"
              type="text"
              inputMode="numeric"
              disabled={bookId === 'all'}
              value={verseInput}
              maxLength={3}
              placeholder="—"
              onChange={(e) =>
                setVerseInput(e.target.value.replace(/[^0-9]/g, ''))
              }
              className="h-10 w-full rounded-md border border-[var(--dalet-border-strong)] bg-[var(--dalet-surface)] px-2 text-xs tabular-nums text-[var(--dalet-text)] disabled:opacity-50 focus:border-[var(--dalet-olive)] focus:outline-none"
            />
          </div>

          <div className="sm:col-span-2">
            <button
              type="submit"
              disabled={isLoading}
              className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-md border border-[var(--dalet-olive)] bg-[var(--dalet-olive)] px-4 text-xs font-medium text-[var(--dalet-on-olive)] hover:bg-[var(--dalet-olive-deep)] disabled:opacity-50"
            >
              {isLoading ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Search className="h-3.5 w-3.5" strokeWidth={1.75} />
              )}
              <span>Consultar Acervo</span>
            </button>
          </div>
        </form>

        {/* Atalhos rápidos */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--dalet-border)] pt-3.5 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--dalet-text-subtle)]">
              Consultas rápidas:
            </span>
            <button
              type="button"
              onClick={handlePresetCompareGenesis}
              className="rounded border border-[var(--dalet-border)] bg-[var(--dalet-surface-subtle)] px-2.5 py-1 text-xs font-medium text-[var(--dalet-olive)] hover:border-[var(--dalet-olive)]"
            >
              Gênesis 1:1 (Calvino · Henry · JFB · Wenham)
            </button>
            <button
              type="button"
              onClick={() => {
                setCategory('todos');
                setBookId('rom');
                setChapterInput('5');
                setVerseInput('1');
                void executeSearch({
                  category: 'todos',
                  bookId: 'rom',
                  chapter: 5,
                  verse: 1,
                });
              }}
              className="rounded border border-[var(--dalet-border)] bg-[var(--dalet-surface-subtle)] px-2.5 py-1 text-xs font-medium text-[var(--dalet-olive)] hover:border-[var(--dalet-olive)]"
            >
              Romanos 5:1 (Calvino · Moo · Metzger)
            </button>
            <button
              type="button"
              onClick={() => {
                setCategory('todos');
                setAuthorQuery('');
                setWorkQuery('');
                setBookId('all');
                setChapterInput('');
                setVerseInput('');
                setOnlyFavorites(false);
                void executeSearch({
                  category: 'todos',
                  authorQuery: '',
                  workQuery: '',
                  bookId: 'all',
                  chapter: null,
                  verse: null,
                  onlyFavorites: false,
                });
              }}
              className="rounded border border-[var(--dalet-border)] bg-[var(--dalet-surface)] px-2.5 py-1 text-xs text-[var(--dalet-text-muted)] hover:border-[var(--dalet-border-strong)]"
            >
              Limpar filtros
            </button>
          </div>

          {result && (
            <span className="font-mono text-xs tabular-nums text-[var(--dalet-text-subtle)]">
              {result.totalItems} registro(s)
            </span>
          )}
        </div>
      </section>

      {/* Painel Comparador Lado a Lado */}
      {showComparator && (
        <section className="rounded-lg border border-[var(--dalet-olive)] bg-[var(--dalet-surface)] p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--dalet-border)] pb-3">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[var(--dalet-gold)]">
                Comparação de Comentários
              </p>
              <h3 className="dalet-serif text-xl font-semibold text-[var(--dalet-text)]">
                Confronto Paralelo de Obras & Enfoques ({compareList.length}/3)
              </h3>
            </div>

            {compareList.length > 0 && (
              <button
                type="button"
                onClick={() => setCompareList([])}
                className="text-xs font-medium text-[var(--dalet-text-muted)] hover:text-[var(--dalet-danger)]"
              >
                Limpar comparação
              </button>
            )}
          </div>

          {compareList.length === 0 ? (
            <p className="text-xs leading-relaxed text-[var(--dalet-text-muted)]">
              Clique em &ldquo;Comparar&rdquo; em até 3 obras do catálogo abaixo
              para confrontar abordagem metodológica, referência de página,
              estatuto autoral e síntese expositiva lado a lado.
            </p>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {compareList.map((item) => (
                <article
                  key={item.id}
                  className="flex flex-col justify-between rounded-md border border-[var(--dalet-border)] bg-[var(--dalet-surface-subtle)] p-4 text-xs space-y-3"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-start justify-between gap-2">
                      <span className="font-semibold text-[var(--dalet-gold)]">
                        {item.authorName}
                      </span>
                      <button
                        type="button"
                        aria-label={`Remover ${item.workTitle} da comparação`}
                        onClick={() => handleToggleCompare(item)}
                        className="text-[var(--dalet-text-subtle)] hover:text-[var(--dalet-danger)]"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <h4 className="dalet-serif text-base font-semibold text-[var(--dalet-text)]">
                      {item.workTitle}
                    </h4>
                    <p className="font-mono text-[11px] text-[var(--dalet-olive)] tabular-nums">
                      {item.passageScopeLabel} · {item.pageReference}
                    </p>
                    <p className="text-[11px] text-[var(--dalet-text-subtle)]">
                      {RIGHTS_SHORT_LABEL[item.rightsStatus]} · {item.publicationYear}
                    </p>
                    <p className="pt-1 leading-relaxed text-[var(--dalet-text)]">
                      <strong>Enfoque:</strong> {item.methodologicalFocus}
                    </p>
                    <p className="leading-relaxed text-[var(--dalet-text-muted)]">
                      {item.allowedSummary}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setSelectedEntry(item);
                      setEntrySheetOpen(true);
                    }}
                    className="w-full rounded border border-[var(--dalet-border)] bg-[var(--dalet-surface)] py-1.5 text-center text-[11px] font-medium text-[var(--dalet-olive)] hover:border-[var(--dalet-olive)] cursor-pointer"
                  >
                    Abrir Ficha Completa
                  </button>
                </article>
              ))}
            </div>
          )}
        </section>
      )}

      {isLoading && (
        <div className="flex flex-col items-center justify-center rounded-lg border border-[var(--dalet-border)] bg-[var(--dalet-surface)] py-12">
          <Loader2 className="h-6 w-6 animate-spin text-[var(--dalet-olive)]" />
          <p className="mt-3 text-sm text-[var(--dalet-text-muted)]">
            Consultando biblioteca de comentários...
          </p>
        </div>
      )}

      {/* Área principal em largura ampla: Acervo / Autores / Bibliografia (Ficha abre em Bottom Sheet) */}
      {!isLoading && result && (
        <div className="space-y-4">
          <div className="space-y-4">
            {/* Visão 1: Diretório de Autores e Pesquisadores */}
            {category === 'autor' ? (
              <section className="rounded-lg border border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-6 space-y-4">
                <div className="border-b border-[var(--dalet-border)] pb-3">
                  <h3 className="dalet-serif text-xl font-semibold text-[var(--dalet-text)]">
                    Diretório de Autores & Pesquisadores
                  </h3>
                  <p className="mt-0.5 text-xs text-[var(--dalet-text-muted)]">
                    Selecione um autor para filtrar suas obras e fichas no acervo.
                  </p>
                </div>

                <ul className="divide-y divide-[var(--dalet-border)]">
                  {result.authors.map((author) => (
                    <li
                      key={author.id}
                      className="flex flex-col gap-3 py-4 first:pt-0 last:pb-0 sm:flex-row sm:items-start sm:justify-between"
                    >
                      <div className="space-y-1 text-xs">
                        <div className="flex flex-wrap items-baseline gap-2">
                          <h4 className="dalet-serif text-lg font-semibold text-[var(--dalet-text)]">
                            {author.name}
                          </h4>
                          <span className="font-mono text-[11px] tabular-nums text-[var(--dalet-gold)]">
                            {author.lifespan}
                          </span>
                        </div>
                        <p className="font-medium text-[var(--dalet-olive)]">
                          {author.traditionOrSchool} · {author.primaryLanguages}
                        </p>
                        <p className="leading-relaxed text-[var(--dalet-text-muted)]">
                          {author.academicProfile}
                        </p>
                        <p className="text-[11px] text-[var(--dalet-text-subtle)]">
                          {author.worksCountLabel}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          setAuthorQuery(author.name.split(' ')[0] ?? author.name);
                          setCategory('todos');
                          void executeSearch({
                            authorQuery: author.name.split(' ')[0] ?? author.name,
                            category: 'todos',
                          });
                        }}
                        className="inline-flex shrink-0 items-center gap-1.5 rounded-md border border-[var(--dalet-olive)] px-3 py-1.5 text-xs font-medium text-[var(--dalet-olive)] hover:bg-[var(--dalet-olive)] hover:text-[var(--dalet-on-olive)]"
                      >
                        <BookMarked className="h-3.5 w-3.5" />
                        <span>Ver obras</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </section>
            ) : category === 'bibliografia' ? (
              /* Visão 2: Bibliografia Acadêmica Consolidada */
              <section className="rounded-lg border border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--dalet-border)] pb-3">
                  <div>
                    <h3 className="dalet-serif text-xl font-semibold text-[var(--dalet-text)]">
                      Bibliografia Catalogada (Padrão Acadêmico)
                    </h3>
                    <p className="mt-0.5 text-xs text-[var(--dalet-text-muted)]">
                      Referências bibliográficas completas com indicação de estatuto autoral.
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => void handleCopyAllBibliography()}
                      className="inline-flex items-center gap-1.5 rounded border border-[var(--dalet-border)] bg-[var(--dalet-surface-subtle)] px-3 py-1.5 text-xs font-medium text-[var(--dalet-text)] hover:border-[var(--dalet-olive)]"
                    >
                      {copiedBib ? (
                        <Check className="h-3.5 w-3.5 text-[var(--dalet-olive)]" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                      <span>{copiedBib ? 'Copiada' : 'Copiar lista'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleDownloadBibliography}
                      className="inline-flex items-center gap-1.5 rounded border border-[var(--dalet-olive)] bg-[var(--dalet-olive)] px-3 py-1.5 text-xs font-medium text-[var(--dalet-on-olive)] hover:bg-[var(--dalet-olive-deep)]"
                    >
                      <Download className="h-3.5 w-3.5" />
                      <span>Exportar (.md)</span>
                    </button>
                  </div>
                </div>

                <ol className="divide-y divide-[var(--dalet-border)] text-xs">
                  {result.items.map((item, idx) => (
                    <li
                      key={item.id}
                      className="flex flex-col gap-2 py-3 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div>
                        <p className="font-mono leading-relaxed text-[var(--dalet-text)]">
                          <span className="mr-2 text-[var(--dalet-gold)] tabular-nums">
                            {String(idx + 1).padStart(2, '0')}.
                          </span>
                          {item.bibliographicCitation}
                        </p>
                        <p className="mt-0.5 text-[11px] text-[var(--dalet-text-subtle)]">
                          {RIGHTS_SHORT_LABEL[item.rightsStatus]} · Escopo:{' '}
                          {item.passageScopeLabel}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedEntry(item);
                          setEntrySheetOpen(true);
                        }}
                        className="shrink-0 text-xs font-medium text-[var(--dalet-olive)] hover:underline cursor-pointer"
                      >
                        Abrir ficha
                      </button>
                    </li>
                  ))}
                </ol>
              </section>
            ) : (
              /* Visão 3: Catálogo de Comentários e Obras de Referência */
              <section className="rounded-lg border border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-6 space-y-4">
                <div className="border-b border-[var(--dalet-border)] pb-3">
                  <h3 className="dalet-serif text-xl font-semibold text-[var(--dalet-text)]">
                    Catálogo de Comentários & Referências
                  </h3>
                  <p className="mt-0.5 text-xs text-[var(--dalet-text-muted)]">
                    {result.notice}
                  </p>
                </div>

                {result.items.length === 0 ? (
                  <div className="rounded-md border border-[var(--dalet-border)] bg-[var(--dalet-surface-subtle)] p-6 text-center text-xs text-[var(--dalet-text-muted)]">
                    Nenhuma obra corresponde aos filtros atuais.
                  </div>
                ) : (
                  <ul className="divide-y divide-[var(--dalet-border)]">
                    {result.items.map((item) => {
                      const isSelected = selectedEntry?.id === item.id;
                      const isFav = favoriteIds.includes(item.id);
                      const isInCompare = compareList.some((c) => c.id === item.id);

                      return (
                        <li key={item.id} className="py-4 first:pt-0 last:pb-0">
                          <div
                            className={`rounded-md border p-4 transition-colors ${
                              isSelected
                                ? 'border-[var(--dalet-olive)] bg-[var(--dalet-surface-subtle)]'
                                : 'border-[var(--dalet-border)] bg-[var(--dalet-surface)] hover:border-[var(--dalet-border-strong)]'
                            }`}
                          >
                            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                              <div className="space-y-1">
                                <div className="flex flex-wrap items-center gap-2 text-[11px]">
                                  <span className="font-semibold text-[var(--dalet-gold)]">
                                    {item.authorName}
                                  </span>
                                  <span aria-hidden="true" className="text-[var(--dalet-text-subtle)]">
                                    ·
                                  </span>
                                  <span className="font-mono tabular-nums text-[var(--dalet-text-subtle)]">
                                    {item.publicationYear}
                                  </span>
                                  <span aria-hidden="true" className="text-[var(--dalet-text-subtle)]">
                                    ·
                                  </span>
                                  <span className="text-[var(--dalet-olive)] font-medium">
                                    {RIGHTS_SHORT_LABEL[item.rightsStatus]}
                                  </span>
                                </div>

                                <button
                                  type="button"
                                  onClick={() => {
                                    setSelectedEntry(item);
                                    setEntrySheetOpen(true);
                                  }}
                                  className="dalet-serif text-left text-lg font-semibold text-[var(--dalet-text)] hover:text-[var(--dalet-olive)] cursor-pointer"
                                >
                                  {item.workTitle}
                                </button>

                                <p className="font-mono text-[11px] tabular-nums text-[var(--dalet-text-muted)]">
                                  {item.passageScopeLabel} · Referência: {item.pageReference}
                                </p>
                              </div>

                              <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                                <button
                                  type="button"
                                  onClick={() => handleToggleFavorite(item.id)}
                                  aria-label={
                                    isFav ? 'Remover dos favoritos' : 'Favoritar obra'
                                  }
                                  className="inline-flex h-8 w-8 items-center justify-center rounded border border-[var(--dalet-border)] bg-[var(--dalet-surface)] text-[var(--dalet-gold)] hover:border-[var(--dalet-olive)]"
                                >
                                  <Star
                                    className="h-3.5 w-3.5"
                                    fill={isFav ? 'currentColor' : 'none'}
                                  />
                                </button>

                                <button
                                  type="button"
                                  onClick={() => handleToggleCompare(item)}
                                  className={`inline-flex h-8 items-center gap-1 rounded border px-2.5 text-[11px] font-medium ${
                                    isInCompare
                                      ? 'border-[var(--dalet-olive)] bg-[var(--dalet-olive)] text-[var(--dalet-on-olive)]'
                                      : 'border-[var(--dalet-border)] bg-[var(--dalet-surface)] text-[var(--dalet-text)] hover:border-[var(--dalet-olive)]'
                                  }`}
                                >
                                  <Columns2 className="h-3 w-3" />
                                  <span>{isInCompare ? 'No comparador' : 'Comparar'}</span>
                                </button>

                                <button
                                  type="button"
                                  onClick={() => {
                                    setSelectedEntry(item);
                                    setEntrySheetOpen(true);
                                  }}
                                  className="inline-flex h-8 items-center rounded border border-[var(--dalet-olive)] px-2.5 text-[11px] font-medium text-[var(--dalet-olive)] hover:bg-[var(--dalet-olive)] hover:text-[var(--dalet-on-olive)] cursor-pointer"
                                >
                                  Ficha & Notas
                                </button>
                              </div>
                            </div>

                            <p className="mt-2.5 text-xs leading-relaxed text-[var(--dalet-text-muted)]">
                              {item.allowedSummary}
                            </p>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </section>
            )}
          </div>

          <DaletBottomSheet
            isOpen={entrySheetOpen && Boolean(selectedEntry)}
            onClose={() => setEntrySheetOpen(false)}
            size="lg"
            subtitle={
              selectedEntry
                ? `${selectedEntry.authorName} · ${selectedEntry.passageScopeLabel}`
                : undefined
            }
            title={selectedEntry?.workTitle}
            ariaLabel="Ficha bibliográfica e anotações do comentário"
            contentClassName="p-4 sm:p-5"
          >
            <CommentaryFichaInspector
              entry={selectedEntry}
              isFavorite={
                selectedEntry ? favoriteIds.includes(selectedEntry.id) : false
              }
              onToggleFavorite={handleToggleFavorite}
              annotation={activeAnnotation}
              onUpdateAnnotation={handleUpdateAnnotation}
              hostBridge={hostBridge}
            />
          </DaletBottomSheet>
        </div>
      )}
    </div>
  );
}
