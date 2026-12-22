import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from 'react';
import {
  ArrowDownWideNarrow,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Database,
  History,
  Languages,
  Loader2,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Trash2,
} from 'lucide-react';
import {
  loadPersistedValue,
  oneOf,
  persistValue,
} from '../core/usePersistedState';
import type {
  ConcordanceBookOption,
  ConcordanceDataProvider,
  ConcordanceHistoryItem,
  ConcordanceHostBridge,
  ConcordanceMatchMode,
  ConcordanceOccurrence,
  ConcordanceQuery,
  ConcordanceQueryResponse,
  ConcordanceSortBy,
  ConcordanceTestamentFilter,
} from './contracts';
import { SumarioRevista } from '../ui/SumarioRevista';

export interface ConcordanceViewProps {
  books: ConcordanceBookOption[];
  provider: ConcordanceDataProvider;
  hostBridge: ConcordanceHostBridge;
  pageSize?: number;
  /**
   * Entrada inicial opcional (Workspace Lote 2): termo/código pedidos
   * por outra ferramenta e referência do contexto do painel. Sem
   * estas props, a tela abre vazia como sempre.
   */
  initialTerm?: string;
  initialStrongFilter?: string;
  initialBookId?: string;
  initialChapter?: number;
  initialVerse?: number | null;
  /**
   * Página cheia no padrão revista Genealogias (22 dez 2026):
   * barra de sumário escura + manchete DALET | página. No painel
   * estreito do Workspace fica desligado e a view mantém o
   * cabeçalho enxuto de sempre.
   */
  aberturaRevista?: boolean;
}

const MATCH_MODES: {
  id: ConcordanceMatchMode;
  label: string;
  placeholder: string;
  helper: string;
}[] = [
  {
    id: 'exact_word',
    label: 'Palavra exata',
    placeholder: 'Digite uma palavra exata (ex.: aliança, logos, graça)...',
    helper: 'Busca ocorrências exatas do termo respeitando limites lexicais.',
  },
  {
    id: 'phrase',
    label: 'Expressão',
    placeholder: 'Digite uma expressão exata (ex.: no princípio, paz convosco)...',
    helper: 'Localiza sequência contígua de palavras via índice textual.',
  },
  {
    id: 'reference',
    label: 'Livro / Cap. / Vers.',
    placeholder: 'Filtro opcional de palavra dentro da referência selecionada...',
    helper: 'Restringe a concordância ao livro, capítulo e versículo escolhidos.',
  },
  {
    id: 'original_language',
    label: 'Hebraico / Grego',
    placeholder: 'Palavra em hebraico (שָׁלוֹם) ou grego (λόγος), ou código Strong...',
    helper: 'Consulta pelo lema original hebraico/grego ou código Strong vinculado.',
  },
];

function containsHebrewChars(value: string): boolean {
  return /[\u0590-\u05FF]/.test(value);
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function HighlightedText({
  text,
  term,
}: {
  text: string;
  term: string;
}): ReactNode {
  const trimmed = term.trim();
  if (!trimmed) return text;

  const regex = new RegExp(`(${escapeRegExp(trimmed)})`, 'gi');
  const parts = text.split(regex);
  if (parts.length <= 1) return text;

  return parts.map((part, idx) =>
    part.toLowerCase() === trimmed.toLowerCase() ? (
      <mark
        key={`${part}-${idx}`}
        className="rounded-[2px] bg-[var(--dalet-gold-100)] px-1 py-0.5 font-medium text-[var(--dalet-text)]"
      >
        {part}
      </mark>
    ) : (
      <span key={`${part}-${idx}`}>{part}</span>
    ),
  );
}

function buildQuerySummary(
  query: ConcordanceQuery,
  books: ConcordanceBookOption[],
): string {
  const parts: string[] = [];
  if (query.term.trim()) {
    parts.push(`"${query.term.trim()}"`);
  }
  if (query.strongFilter.trim()) {
    parts.push(`Strong ${query.strongFilter.trim().toUpperCase()}`);
  }
  if (query.testament !== 'ALL') {
    parts.push(query.testament);
  }
  if (query.bookId !== 'ALL') {
    const book = books.find((b) => b.id === query.bookId);
    if (book) {
      let ref = book.name;
      if (query.chapter) ref += ` ${query.chapter}`;
      if (query.verse) ref += `:${query.verse}`;
      parts.push(ref);
    }
  }
  if (query.originalScript !== 'ALL') {
    parts.push(query.originalScript === 'hebraico' ? 'Hebraico' : 'Grego');
  }
  return parts.join(' · ') || 'Consulta de concordância';
}

export function ConcordanceView({
  books,
  provider,
  hostBridge,
  pageSize = 20,
  initialTerm,
  initialStrongFilter,
  initialBookId,
  initialChapter,
  initialVerse,
  aberturaRevista = false,
}: ConcordanceViewProps) {
  const [term, setTerm] = useState(initialTerm ?? '');
  // Casamento e ordenação lembrados; termo/código semeado por outra
  // ferramenta e restauração de histórico não apagam a escolha.
  const [matchMode, setMatchMode] = useState<ConcordanceMatchMode>(() =>
    initialTerm || initialStrongFilter
      ? 'exact_word'
      : loadPersistedValue(
          'dalet-concordancia-casamento-v1',
          'reference',
          oneOf(MATCH_MODES.map((item) => item.id)),
        ),
  );
  const [testament, setTestament] = useState<ConcordanceTestamentFilter>('ALL');
  const [bookId, setBookId] = useState<string>(
    initialTerm || initialStrongFilter ? 'ALL' : (initialBookId ?? 'ALL'),
  );
  const [chapterInput, setChapterInput] = useState<string>(
    initialTerm || initialStrongFilter
      ? ''
      : initialChapter
        ? String(initialChapter)
        : '',
  );
  const [verseInput, setVerseInput] = useState<string>(
    initialTerm || initialStrongFilter
      ? ''
      : initialVerse
        ? String(initialVerse)
        : '',
  );
  const [originalScript, setOriginalScript] = useState<'ALL' | 'hebraico' | 'grego'>('ALL');
  const [strongFilter, setStrongFilter] = useState<string>(
    initialStrongFilter ?? '',
  );
  const [sortBy, setSortBy] = useState<ConcordanceSortBy>(() =>
    loadPersistedValue(
      'dalet-concordancia-ordenacao-v1',
      'book_order',
      oneOf(['book_order', 'occurrence_frequency']),
    ),
  );
  const [page, setPage] = useState<number>(1);

  const [isLoading, setIsLoading] = useState(false);
  const [response, setResponse] = useState<ConcordanceQueryResponse | null>(null);
  const [lastExecutedQuery, setLastExecutedQuery] = useState<ConcordanceQuery | null>(null);
  const [history, setHistory] = useState<ConcordanceHistoryItem[]>([]);
  const [showAnatomySpecimen, setShowAnatomySpecimen] = useState(false);

  const isConfigured = useMemo(() => provider.isConfigured(), [provider]);

  const filteredBooks = useMemo(() => {
    if (testament === 'ALL') return books;
    return books.filter((item) => item.testament === testament);
  }, [books, testament]);

  const selectedBook = useMemo(
    () => books.find((item) => item.id === bookId) ?? null,
    [books, bookId],
  );

  const activeModeMeta = useMemo(
    () => MATCH_MODES.find((item) => item.id === matchMode) ?? MATCH_MODES[0],
    [matchMode],
  );

  const isRtlInput =
    originalScript === 'hebraico' || containsHebrewChars(term);

  const buildCurrentQuery = useCallback(
    (targetPage: number): ConcordanceQuery => {
      const parsedChapter = chapterInput.trim()
        ? Math.max(1, Number.parseInt(chapterInput, 10) || 1)
        : null;
      const parsedVerse = verseInput.trim()
        ? Math.max(1, Number.parseInt(verseInput, 10) || 1)
        : null;

      return {
        term: term.trim(),
        matchMode,
        testament,
        bookId,
        chapter: parsedChapter,
        verse: parsedVerse,
        originalScript,
        strongFilter: strongFilter.trim().toUpperCase(),
        sortBy,
        page: targetPage,
        pageSize,
      };
    },
    [
      term,
      matchMode,
      testament,
      bookId,
      chapterInput,
      verseInput,
      originalScript,
      strongFilter,
      sortBy,
      pageSize,
    ],
  );

  const runSearch = useCallback(
    async (queryToRun: ConcordanceQuery, recordHistory: boolean) => {
      setIsLoading(true);
      setPage(queryToRun.page);
      setLastExecutedQuery(queryToRun);

      try {
        const result = await provider.searchOccurrences(queryToRun);
        setResponse(result);

        if (recordHistory) {
          const summary = buildQuerySummary(queryToRun, books);
          const statusLabel =
            result.status === 'ready'
              ? `${result.totalOccurrences} ocorrências`
              : result.status === 'not_connected'
                ? 'Aguardando conexão'
                : 'Erro na consulta';

          const entry: ConcordanceHistoryItem = {
            id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
            query: queryToRun,
            summary,
            timestamp: new Date().toLocaleTimeString('pt-BR', {
              hour: '2-digit',
              minute: '2-digit',
            }),
            statusLabel,
          };

          setHistory((prev) => [entry, ...prev].slice(0, 12));
        }
      } finally {
        setIsLoading(false);
      }
    },
    [books, provider],
  );

  // Termo/código semeado por outra ferramenta já busca ao abrir.
  const seededSearchRef = useRef(false);
  useEffect(() => {
    if (seededSearchRef.current) return;
    if (!initialTerm?.trim() && !initialStrongFilter?.trim()) return;
    seededSearchRef.current = true;
    void runSearch(buildCurrentQuery(1), false);
    // Só na abertura do painel.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Ligação com o texto (21 dez 2026): palavra/Strong clicados
  // depois da abertura viram a consulta e já buscam; versículo
  // clicado sem palavra move os filtros para ele e limpa o
  // resultado velho, sem ficar estagnado. Histórico e escolhas
  // de casamento/ordenação do usuário ficam.
  const contextoRef = useRef<string | null>(null);
  useEffect(() => {
    const assinatura = [
      initialTerm ?? '',
      initialStrongFilter ?? '',
      initialBookId ?? '',
      initialChapter ?? '',
      initialVerse ?? '',
    ].join(':');
    if (contextoRef.current === null) {
      contextoRef.current = assinatura;
      return;
    }
    if (contextoRef.current === assinatura) return;
    contextoRef.current = assinatura;
    const termo = initialTerm?.trim() ?? '';
    const codigo = initialStrongFilter?.trim().toUpperCase() ?? '';
    if (termo || codigo) {
      setTerm(termo);
      setStrongFilter(codigo);
      setMatchMode('exact_word');
      setTestament('ALL');
      setBookId('ALL');
      setChapterInput('');
      setVerseInput('');
      void runSearch(
        {
          term: termo,
          matchMode: 'exact_word',
          testament: 'ALL',
          bookId: 'ALL',
          chapter: null,
          verse: null,
          originalScript: 'ALL',
          strongFilter: codigo,
          sortBy,
          page: 1,
          pageSize,
        },
        false,
      );
      return;
    }
    if (initialBookId) {
      setTerm('');
      setStrongFilter('');
      setBookId(initialBookId);
      setChapterInput(initialChapter ? String(initialChapter) : '');
      setVerseInput(initialVerse ? String(initialVerse) : '');
      setResponse(null);
      setLastExecutedQuery(null);
      setPage(1);
    }
    // sortBy/pageSize atuais bastam; a assinatura dispara.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialTerm, initialStrongFilter, initialBookId, initialChapter, initialVerse]);

  const canSubmit = Boolean(
    term.trim() || strongFilter.trim() || bookId !== 'ALL',
  );

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!canSubmit || isLoading) return;
    const query = buildCurrentQuery(1);
    void runSearch(query, true);
  };

  const handleTestamentChange = (nextTestament: ConcordanceTestamentFilter) => {
    setTestament(nextTestament);
    if (nextTestament !== 'ALL' && bookId !== 'ALL') {
      const current = books.find((b) => b.id === bookId);
      if (current && current.testament !== nextTestament) {
        setBookId('ALL');
        setChapterInput('');
        setVerseInput('');
      }
    }
  };

  const handleBookChange = (nextBookId: string) => {
    setBookId(nextBookId);
    setChapterInput('');
    setVerseInput('');
  };

  const handleSortChange = (nextSort: ConcordanceSortBy) => {
    setSortBy(nextSort);
    persistValue('dalet-concordancia-ordenacao-v1', nextSort);
    if (lastExecutedQuery) {
      const updated: ConcordanceQuery = {
        ...lastExecutedQuery,
        sortBy: nextSort,
        page: 1,
      };
      void runSearch(updated, false);
    }
  };

  const handlePageChange = (nextPage: number) => {
    if (!lastExecutedQuery || isLoading) return;
    const updated: ConcordanceQuery = {
      ...lastExecutedQuery,
      page: nextPage,
    };
    void runSearch(updated, false);
  };

  const handleRestoreHistory = (item: ConcordanceHistoryItem) => {
    setTerm(item.query.term);
    setMatchMode(item.query.matchMode);
    setTestament(item.query.testament);
    setBookId(item.query.bookId);
    setChapterInput(item.query.chapter ? String(item.query.chapter) : '');
    setVerseInput(item.query.verse ? String(item.query.verse) : '');
    setOriginalScript(item.query.originalScript);
    setStrongFilter(item.query.strongFilter);
    setSortBy(item.query.sortBy);
    void runSearch({ ...item.query, page: 1 }, false);
  };

  const handleResetFilters = () => {
    setTerm('');
    setMatchMode('exact_word');
    persistValue('dalet-concordancia-casamento-v1', 'exact_word');
    setTestament('ALL');
    setBookId('ALL');
    setChapterInput('');
    setVerseInput('');
    setOriginalScript('ALL');
    setStrongFilter('');
    setSortBy('book_order');
    persistValue('dalet-concordancia-ordenacao-v1', 'book_order');
    setPage(1);
    setResponse(null);
    setLastExecutedQuery(null);
  };

  return (
    <div
      className={
        aberturaRevista
          ? '@container mx-auto w-full max-w-[1440px] space-y-5 px-4 py-3 sm:px-5 sm:py-4 lg:px-6 min-w-0 overflow-x-hidden pb-8'
          : '@container min-w-0 space-y-6'
      }
    >
      {aberturaRevista && (
        <SumarioRevista
          rotulo="DALET | CONCORDÂNCIA BÍBLICA"
          titulo="DALET | CONCORDÂNCIA BÍBLICA"
          chamada="Localize ocorrências exatas, expressões, lemas em hebraico ou grego e referências por livro, capítulo e versículo, com consulta paginada e resultados salvos neste aparelho."
          itens={[
            { id: 'concordancia-busca', rotulo: 'Busca na concordância' },
            { id: 'concordancia-resultados', rotulo: 'Ocorrências' },
            { id: 'concordancia-historico', rotulo: 'Histórico de concordância' },
          ]}
        />
      )}

      {/* Controles de busca (no painel, com o cabeçalho enxuto) */}
      <section id="concordancia-busca" className="scroll-mt-24 rounded-lg border border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-4 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[var(--dalet-border)] pb-4">
          {!aberturaRevista && (
            <div className="max-w-2xl">
              <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--dalet-gold)]">
                Pesquisa Lexical & Textual
              </p>
              <h2 className="dalet-serif mt-1 text-2xl font-semibold text-[var(--dalet-text)]">
                Concordância Bíblica
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-[var(--dalet-text-muted)]">
                Localize ocorrências exatas, expressões, lemas em hebraico ou grego e
                referências por livro, capítulo e versículo com consulta paginada,
                resultados salvos neste aparelho.
              </p>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-3 text-xs text-[var(--dalet-text-muted)]">
            <span className="inline-flex items-center gap-1.5">
              <Database className="h-3.5 w-3.5 text-[var(--dalet-olive)]" strokeWidth={1.75} />
              {isConfigured
                ? 'Texto bíblico disponível'
                : 'Texto bíblico indisponível'}
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums text-[var(--dalet-text-subtle)]">
              {pageSize} por página
            </span>
          </div>
        </div>

        {/* Modos de pesquisa */}
        <div className="mt-4 flex flex-wrap gap-2" role="tablist" aria-label="Modo de concordância">
          {MATCH_MODES.map((mode) => {
            const active = matchMode === mode.id;
            return (
              <button
                key={mode.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setMatchMode(mode.id);
                  persistValue('dalet-concordancia-casamento-v1', mode.id);
                }}
                className={[
                  'rounded-md border px-3 py-1.5 text-xs font-medium transition-colors',
                  active
                    ? 'border-[var(--dalet-olive)] bg-[var(--dalet-olive)] text-[var(--dalet-on-olive)]'
                    : 'border-[var(--dalet-border)] bg-[var(--dalet-surface-subtle)] text-[var(--dalet-text)] hover:border-[var(--dalet-border-strong)]',
                ].join(' ')}
              >
                {mode.label}
              </button>
            );
          })}
        </div>

        {/* Formulário de busca */}
        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-stretch">
            <div className="relative flex-1">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--dalet-text-subtle)]"
                strokeWidth={1.75}
              />
              <input
                type="search"
                value={term}
                dir={isRtlInput ? 'rtl' : 'ltr'}
                onChange={(e) => setTerm(e.target.value)}
                placeholder={activeModeMeta.placeholder}
                aria-label="Termo da concordância bíblica"
                className={[
                  'h-11 w-full rounded-md border border-[var(--dalet-border-strong)] bg-[var(--dalet-surface)] pl-10 pr-4 text-sm text-[var(--dalet-text)] placeholder:text-[var(--dalet-text-subtle)] focus:border-[var(--dalet-olive)] focus:outline-none',
                  isRtlInput ? 'dalet-serif text-base' : '',
                ].join(' ')}
              />
            </div>

            <div className="flex items-center gap-2">
              <button
                type="submit"
                disabled={!canSubmit || isLoading}
                className="inline-flex h-11 items-center justify-center gap-2 rounded-md border border-[var(--dalet-olive)] bg-[var(--dalet-olive)] px-5 text-sm font-medium text-[var(--dalet-on-olive)] transition-colors hover:bg-[var(--dalet-olive-deep)] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isLoading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Search className="h-4 w-4" strokeWidth={1.75} />
                )}
                <span>Localizar</span>
              </button>

              <button
                type="button"
                onClick={handleResetFilters}
                title="Limpar filtros e resultados"
                className="inline-flex h-11 items-center justify-center gap-1.5 rounded-md border border-[var(--dalet-border)] bg-[var(--dalet-surface)] px-3 text-xs font-medium text-[var(--dalet-text-muted)] transition-colors hover:border-[var(--dalet-border-strong)] hover:text-[var(--dalet-text)]"
              >
                <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.75} />
                <span className="hidden sm:inline">Limpar</span>
              </button>
            </div>
          </div>

          <p className="text-xs text-[var(--dalet-text-subtle)]">
            {activeModeMeta.helper}
          </p>

          {/* Barra de filtros estruturais */}
          <div className="grid grid-cols-1 gap-3 border-t border-[var(--dalet-border)] pt-4 @[560px]:grid-cols-2 @[900px]:grid-cols-6">
            {/* Testamento */}
            <div className="lg:col-span-2">
              <span className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--dalet-text-subtle)]">
                Testamento
              </span>
              <div className="grid grid-cols-3 gap-1 rounded-md border border-[var(--dalet-border)] bg-[var(--dalet-surface-subtle)] p-1">
                {(
                  [
                    { id: 'ALL', label: 'Toda Bíblia' },
                    { id: 'AT', label: 'Antigo (AT)' },
                    { id: 'NT', label: 'Novo (NT)' },
                  ] as const
                ).map((item) => {
                  const selected = testament === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleTestamentChange(item.id)}
                      className={[
                        'rounded px-2 py-1.5 text-xs font-medium transition-colors',
                        selected
                          ? 'bg-[var(--dalet-olive)] text-[var(--dalet-on-olive)]'
                          : 'text-[var(--dalet-text-muted)] hover:text-[var(--dalet-text)]',
                      ].join(' ')}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Livro */}
            <div className="lg:col-span-2">
              <label
                htmlFor="concordance-book-select"
                className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--dalet-text-subtle)]"
              >
                Livro ({filteredBooks.length})
              </label>
              <select
                id="concordance-book-select"
                value={bookId}
                onChange={(e) => handleBookChange(e.target.value)}
                className="h-9 w-full rounded-md border border-[var(--dalet-border)] bg-[var(--dalet-surface)] px-3 text-xs text-[var(--dalet-text)] focus:border-[var(--dalet-olive)] focus:outline-none"
              >
                <option value="ALL">Todos os livros</option>
                {filteredBooks.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.order}. {b.name} ({b.testament})
                  </option>
                ))}
              </select>
            </div>

            {/* Capítulo */}
            <div>
              <label
                htmlFor="concordance-chapter-input"
                className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--dalet-text-subtle)]"
              >
                Capítulo{selectedBook ? ` (1–${selectedBook.chapters})` : ''}
              </label>
              <input
                id="concordance-chapter-input"
                type="number"
                min={1}
                max={selectedBook?.chapters ?? 150}
                value={chapterInput}
                onChange={(e) => setChapterInput(e.target.value)}
                placeholder="Todos"
                className="h-9 w-full rounded-md border border-[var(--dalet-border)] bg-[var(--dalet-surface)] px-3 text-xs tabular-nums text-[var(--dalet-text)] placeholder:text-[var(--dalet-text-subtle)] focus:border-[var(--dalet-olive)] focus:outline-none"
              />
            </div>

            {/* Versículo */}
            <div>
              <label
                htmlFor="concordance-verse-input"
                className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--dalet-text-subtle)]"
              >
                Versículo
              </label>
              <input
                id="concordance-verse-input"
                type="number"
                min={1}
                max={176}
                value={verseInput}
                onChange={(e) => setVerseInput(e.target.value)}
                placeholder="Todos"
                className="h-9 w-full rounded-md border border-[var(--dalet-border)] bg-[var(--dalet-surface)] px-3 text-xs tabular-nums text-[var(--dalet-text)] placeholder:text-[var(--dalet-text-subtle)] focus:border-[var(--dalet-olive)] focus:outline-none"
              />
            </div>
          </div>

          {/* Filtros de idioma original, Strong e ordenação */}
          <div className="grid grid-cols-1 gap-3 border-t border-[var(--dalet-border)] pt-4 sm:grid-cols-3">
            <div>
              <label
                htmlFor="concordance-script-select"
                className="mb-1.5 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--dalet-text-subtle)]"
              >
                <Languages className="h-3.5 w-3.5" strokeWidth={1.75} />
                <span>Idioma original</span>
              </label>
              <select
                id="concordance-script-select"
                value={originalScript}
                onChange={(e) =>
                  setOriginalScript(
                    e.target.value as 'ALL' | 'hebraico' | 'grego',
                  )
                }
                className="h-9 w-full rounded-md border border-[var(--dalet-border)] bg-[var(--dalet-surface)] px-3 text-xs text-[var(--dalet-text)] focus:border-[var(--dalet-olive)] focus:outline-none"
              >
                <option value="ALL">Português / Ambos os originais</option>
                <option value="hebraico">Hebraico Bíblico (AT)</option>
                <option value="grego">Grego Koiné (NT)</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="concordance-strong-input"
                className="mb-1.5 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--dalet-text-subtle)]"
              >
                <SlidersHorizontal className="h-3.5 w-3.5" strokeWidth={1.75} />
                <span>Número Strong (opcional)</span>
              </label>
              <input
                id="concordance-strong-input"
                type="text"
                value={strongFilter}
                onChange={(e) => setStrongFilter(e.target.value)}
                placeholder="Ex.: H1697, G3056"
                className="h-9 w-full rounded-md border border-[var(--dalet-border)] bg-[var(--dalet-surface)] px-3 font-mono text-xs uppercase text-[var(--dalet-text)] placeholder:normal-case placeholder:text-[var(--dalet-text-subtle)] focus:border-[var(--dalet-olive)] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="concordance-sort-select"
                className="mb-1.5 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--dalet-text-subtle)]"
              >
                <ArrowDownWideNarrow className="h-3.5 w-3.5" strokeWidth={1.75} />
                <span>Ordenação dos resultados</span>
              </label>
              <select
                id="concordance-sort-select"
                value={sortBy}
                onChange={(e) =>
                  handleSortChange(e.target.value as ConcordanceSortBy)
                }
                className="h-9 w-full rounded-md border border-[var(--dalet-border)] bg-[var(--dalet-surface)] px-3 text-xs text-[var(--dalet-text)] focus:border-[var(--dalet-olive)] focus:outline-none"
              >
                <option value="book_order">Ordem canônica dos livros</option>
                <option value="occurrence_frequency">
                  Maior quantidade de ocorrências por livro
                </option>
              </select>
            </div>
          </div>
        </form>
      </section>

      {/* Área principal de resultados + histórico lateral */}
      <div className="grid min-w-0 grid-cols-1 gap-6 @[900px]:grid-cols-12">
        <div id="concordancia-resultados" className="scroll-mt-24 min-w-0 space-y-4 @[900px]:col-span-8">
          {/* Barra de sumário e contagem */}
          {response && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[var(--dalet-border)] bg-[var(--dalet-surface)] px-4 py-3 text-xs">
              <div className="flex flex-wrap items-center gap-2 text-[var(--dalet-text)]">
                <span className="font-semibold tabular-nums">
                  {response.totalOccurrences} ocorrências
                </span>
                <span aria-hidden="true" className="text-[var(--dalet-text-subtle)]">
                  ·
                </span>
                <span className="text-[var(--dalet-text-muted)]">
                  {response.bookBreakdownCount} livro(s) nesta página
                </span>
                {response.fromCache && (
                  <>
                    <span aria-hidden="true" className="text-[var(--dalet-text-subtle)]">
                      ·
                    </span>
                    <span className="font-mono text-[var(--dalet-gold)]">
                      Cache local
                    </span>
                  </>
                )}
              </div>

              {response.status === 'ready' && response.totalPages > 0 && (
                <span className="font-mono tabular-nums text-[var(--dalet-text-subtle)]">
                  Página {response.page} de {response.totalPages}
                </span>
              )}
            </div>
          )}

          {/* Estado de carregamento */}
          {isLoading && (
            <div className="flex flex-col items-center justify-center rounded-lg border border-[var(--dalet-border)] bg-[var(--dalet-surface)] px-6 py-12 text-center">
              <Loader2 className="h-6 w-6 animate-spin text-[var(--dalet-olive)]" />
              <p className="mt-3 text-sm font-medium text-[var(--dalet-text)]">
                Consultando o texto bíblico…
              </p>
              <p className="mt-1 text-xs text-[var(--dalet-text-muted)]">
                Carregando somente a página solicitada ({pageSize} registros).
              </p>
            </div>
          )}

          {/* Estado inicial antes da primeira busca */}
          {!isLoading && !response && (
            <div className="rounded-lg border border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-6">
              <h3 className="dalet-serif text-lg font-semibold text-[var(--dalet-text)]">
                Pronto para consulta de concordância
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-[var(--dalet-text-muted)]">
                Informe uma palavra, expressão, número Strong, termo em hebraico ou
                grego, ou selecione um livro/capítulo acima para consultar o índice.
              </p>
              <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-[var(--dalet-border)] pt-4 text-xs text-[var(--dalet-text-subtle)]">
                <span>Resultados por página, na ordem da Bíblia</span>
                <span aria-hidden="true">·</span>
                <span>Cache LRU em sessão</span>
                <span aria-hidden="true">·</span>
                <button
                  type="button"
                  onClick={() => setShowAnatomySpecimen((prev) => !prev)}
                  className="font-medium text-[var(--dalet-olive)] underline-offset-4 hover:underline"
                >
                  {showAnatomySpecimen
                    ? 'Ocultar modelo estrutural do resultado'
                    : 'Inspecionar modelo estrutural do resultado'}
                </button>
              </div>
            </div>
          )}

          {/* Estado Supabase não configurado ou erro */}
          {!isLoading && response && response.status !== 'ready' && (
            <div className="rounded-lg border border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-6">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[var(--dalet-gold)]">
                    {response.status === 'not_connected'
                      ? 'Conexão de Banco Pendente'
                      : 'Falha na Consulta'}
                  </p>
                  <h3 className="dalet-serif mt-1 text-xl font-semibold text-[var(--dalet-text)]">
                    {response.status === 'not_connected'
                      ? 'Texto bíblico indisponível no momento'
                      : 'Não foi possível concluir a consulta'}
                  </h3>
                </div>
              </div>

              <p className="mt-2 text-sm leading-relaxed text-[var(--dalet-text-muted)]">
                {response.message}
              </p>

              {lastExecutedQuery && (
                <div className="mt-4 rounded-md border border-[var(--dalet-border)] bg-[var(--dalet-surface-subtle)] p-3.5 text-xs">
                  <p className="font-semibold text-[var(--dalet-text)]">
                    Consulta preparada:
                  </p>
                  <p className="mt-1 font-mono text-[11px] text-[var(--dalet-text-muted)]">
                    termo=&quot;{lastExecutedQuery.term || '—'}&quot; · modo=
                    {lastExecutedQuery.matchMode} · testamento=
                    {lastExecutedQuery.testament} · livro=
                    {lastExecutedQuery.bookId} · ordenação=
                    {lastExecutedQuery.sortBy} · limit={lastExecutedQuery.pageSize} ·
                    offset={(lastExecutedQuery.page - 1) * lastExecutedQuery.pageSize}
                  </p>
                </div>
              )}

              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--dalet-border)] pt-4">
                <span className="text-xs text-[var(--dalet-text-subtle)]">
                  A consulta é registrada no histórico local para reexecução imediata assim que o banco estiver conectado.
                </span>
                <button
                  type="button"
                  onClick={() => setShowAnatomySpecimen((prev) => !prev)}
                  className="text-xs font-medium text-[var(--dalet-olive)] underline-offset-4 hover:underline"
                >
                  {showAnatomySpecimen
                    ? 'Ocultar anatomia estrutural'
                    : 'Visualizar anatomia estrutural do cartão'}
                </button>
              </div>
            </div>
          )}

          {/* Lista vazia quando conectado mas sem ocorrências */}
          {!isLoading &&
            response &&
            response.status === 'ready' &&
            response.items.length === 0 && (
              <div className="rounded-lg border border-[var(--dalet-border)] bg-[var(--dalet-surface)] px-6 py-10 text-center">
                <h3 className="dalet-serif text-lg font-semibold text-[var(--dalet-text)]">
                  Nenhuma ocorrência encontrada
                </h3>
                <p className="mt-1.5 text-sm text-[var(--dalet-text-muted)]">
                  Ajuste o termo, o testamento, o livro ou o código Strong para
                  ampliar a busca na concordância.
                </p>
              </div>
            )}

          {/* Resultados reais paginados do Supabase */}
          {!isLoading &&
            response &&
            response.status === 'ready' &&
            response.items.length > 0 && (
              <div className="space-y-3">
                {response.items.map((item) => (
                  <OccurrenceCard
                    key={item.id}
                    item={item}
                    highlightTerm={lastExecutedQuery?.term ?? ''}
                    onOpenReader={() =>
                      hostBridge.openVerseInReader({
                        bookId: item.bookId,
                        bookName: item.bookName,
                        chapter: item.chapter,
                        verse: item.verse,
                        strongCodes: item.strongCodes,
                      })
                    }
                    onOpenStrong={(code) =>
                      hostBridge.openStrongEntry(
                        code,
                        `${item.bookName} ${item.chapter}:${item.verse}`,
                      )
                    }
                  />
                ))}

                {/* Paginação */}
                {response.totalPages > 1 && (
                  <div className="flex items-center justify-between rounded-lg border border-[var(--dalet-border)] bg-[var(--dalet-surface)] px-4 py-3 text-xs">
                    <button
                      type="button"
                      disabled={page <= 1}
                      onClick={() => handlePageChange(page - 1)}
                      className="inline-flex items-center gap-1 rounded-md border border-[var(--dalet-border)] px-3 py-1.5 font-medium text-[var(--dalet-text)] transition-colors hover:border-[var(--dalet-border-strong)] disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <ChevronLeft className="h-3.5 w-3.5" />
                      <span>Anterior</span>
                    </button>

                    <span className="font-mono tabular-nums text-[var(--dalet-text-muted)]">
                      Página {response.page} de {response.totalPages}
                    </span>

                    <button
                      type="button"
                      disabled={page >= response.totalPages}
                      onClick={() => handlePageChange(page + 1)}
                      className="inline-flex items-center gap-1 rounded-md border border-[var(--dalet-border)] px-3 py-1.5 font-medium text-[var(--dalet-text)] transition-colors hover:border-[var(--dalet-border-strong)] disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <span>Próxima</span>
                      <ChevronRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                )}
              </div>
            )}

          {/* Espécime estrutural sem dados bíblicos inventados */}
          {showAnatomySpecimen && (
            <div className="rounded-lg border border-dashed border-[var(--dalet-border-strong)] bg-[var(--dalet-surface)] p-5">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--dalet-border)] pb-3">
                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[var(--dalet-gold)]">
                    Modelo Estrutural · Sem Dados Reais
                  </span>
                  <h4 className="dalet-serif text-lg font-semibold text-[var(--dalet-text)]">
                    [Livro] [Cap.]:[Vers.] — Layout da Ocorrência
                  </h4>
                </div>
                <span className="text-xs font-mono text-[var(--dalet-text-subtle)]">
                  [Testamento] · [N ocorrências no livro]
                </span>
              </div>

              <div className="mt-3 space-y-2.5 text-sm">
                <p className="text-xs leading-relaxed text-[var(--dalet-text-subtle)]">
                  <span className="mr-1.5 font-mono">v. anterior:</span>
                  [Contexto do versículo imediatamente anterior recuperado na consulta indexada]
                </p>

                <p className="rounded-md border border-[var(--dalet-border)] bg-[var(--dalet-surface-subtle)] px-3.5 py-2.5 leading-relaxed text-[var(--dalet-text)]">
                  <span className="mr-1.5 font-mono text-xs font-semibold text-[var(--dalet-olive)]">
                    v. alvo:
                  </span>
                  [Texto do versículo localizado com{' '}
                  <mark className="rounded-[2px] bg-[var(--dalet-gold-100)] px-1 py-0.5 font-medium text-[var(--dalet-text)]">
                    {term.trim() || 'termo destacado'}
                  </mark>{' '}
                  e vinculação morfológica]
                </p>

                <p className="text-xs leading-relaxed text-[var(--dalet-text-subtle)]">
                  <span className="mr-1.5 font-mono">v. posterior:</span>
                  [Contexto do versículo imediatamente posterior para continuidade de leitura]
                </p>
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--dalet-border)] pt-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[11px] text-[var(--dalet-text-subtle)]">
                    Strong vinculados:
                  </span>
                  {['H0000', 'G0000'].map((code) => (
                    <button
                      key={code}
                      type="button"
                      onClick={() =>
                        hostBridge.openStrongEntry(code, 'Modelo Estrutural')
                      }
                      className="rounded border border-[var(--dalet-border)] bg-[var(--dalet-surface-subtle)] px-2 py-0.5 font-mono text-xs text-[var(--dalet-olive)] hover:border-[var(--dalet-olive)]"
                    >
                      {code}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() =>
                    hostBridge.openVerseInReader({
                      bookId: selectedBook?.id ?? books[0]?.id ?? 'gen',
                      bookName: selectedBook?.name ?? books[0]?.name ?? 'Gênesis',
                      chapter: Number.parseInt(chapterInput, 10) || 1,
                      verse: Number.parseInt(verseInput, 10) || 1,
                      strongCodes: [],
                    })
                  }
                  className="inline-flex items-center gap-1.5 rounded-md border border-[var(--dalet-olive)] px-3 py-1.5 text-xs font-medium text-[var(--dalet-olive)] transition-colors hover:bg-[var(--dalet-olive)] hover:text-[var(--dalet-on-olive)]"
                >
                  <BookOpen className="h-3.5 w-3.5" strokeWidth={1.75} />
                  <span>Abrir no Leitor Bíblico</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Coluna lateral: Histórico de pesquisas */}
        <aside id="concordancia-historico" className="scroll-mt-24 @[900px]:col-span-4">
          <div className="rounded-lg border border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-5">
            <div className="flex items-center justify-between gap-2 border-b border-[var(--dalet-border)] pb-3">
              <div className="flex items-center gap-2">
                <History
                  className="h-4 w-4 text-[var(--dalet-olive)]"
                  strokeWidth={1.75}
                />
                <h3 className="dalet-serif text-lg font-semibold text-[var(--dalet-text)]">
                  Histórico de Concordância
                </h3>
              </div>

              {history.length > 0 && (
                <button
                  type="button"
                  onClick={() => setHistory([])}
                  className="inline-flex items-center gap-1 text-xs text-[var(--dalet-text-subtle)] hover:text-[var(--dalet-danger)]"
                >
                  <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} />
                  <span>Limpar</span>
                </button>
              )}
            </div>

            {history.length === 0 ? (
              <p className="mt-4 text-xs leading-relaxed text-[var(--dalet-text-subtle)]">
                Suas consultas de concordância realizadas nesta sessão aparecerão
                aqui para reexecução rápida e comparação de ocorrências.
              </p>
            ) : (
              <ul className="mt-3 divide-y divide-[var(--dalet-border)]">
                {history.map((entry) => (
                  <li key={entry.id} className="py-2.5 first:pt-0 last:pb-0">
                    <button
                      type="button"
                      onClick={() => handleRestoreHistory(entry)}
                      className="group w-full text-left"
                    >
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="text-xs font-medium text-[var(--dalet-text)] group-hover:text-[var(--dalet-olive)]">
                          {entry.summary}
                        </span>
                        <span className="shrink-0 font-mono text-[11px] tabular-nums text-[var(--dalet-text-subtle)]">
                          {entry.timestamp}
                        </span>
                      </div>
                      <p className="mt-0.5 text-[11px] text-[var(--dalet-text-muted)]">
                        {entry.statusLabel}
                      </p>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}

function OccurrenceCard({
  item,
  highlightTerm,
  onOpenReader,
  onOpenStrong,
}: {
  item: ConcordanceOccurrence;
  highlightTerm: string;
  onOpenReader: () => void;
  onOpenStrong: (code: string) => void;
}) {
  return (
    <article className="rounded-lg border border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-5 transition-colors hover:border-[var(--dalet-border-strong)]">
      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[var(--dalet-border)] pb-3">
        <div className="flex flex-wrap items-baseline gap-2">
          <h3 className="dalet-serif text-lg font-semibold text-[var(--dalet-text)]">
            {item.bookName} {item.chapter}:{item.verse}
          </h3>
          <span className="text-xs text-[var(--dalet-text-subtle)]">
            {item.testament}
            {item.bookOccurrenceCount !== undefined
              ? ` · ${item.bookOccurrenceCount} no livro`
              : ''}
          </span>
        </div>

        {item.originalWord && (
          <span
            dir={containsHebrewChars(item.originalWord) ? 'rtl' : 'ltr'}
            className="dalet-serif text-base font-medium text-[var(--dalet-olive)]"
          >
            {item.originalWord}
          </span>
        )}
      </div>

      <div className="mt-3 space-y-2">
        {item.previousContext && (
          <p className="text-xs leading-relaxed text-[var(--dalet-text-subtle)]">
            <span className="mr-1.5 font-mono tabular-nums">
              {item.previousContext.verse}
            </span>
            {item.previousContext.text}
          </p>
        )}

        <p className="rounded-md border border-[var(--dalet-border)] bg-[var(--dalet-surface-subtle)] px-3.5 py-2.5 text-[15px] leading-relaxed text-[var(--dalet-text)]">
          <span className="mr-2 font-mono text-xs font-semibold tabular-nums text-[var(--dalet-olive)]">
            {item.verse}
          </span>
          <HighlightedText text={item.verseText} term={highlightTerm} />
        </p>

        {item.nextContext && (
          <p className="text-xs leading-relaxed text-[var(--dalet-text-subtle)]">
            <span className="mr-1.5 font-mono tabular-nums">
              {item.nextContext.verse}
            </span>
            {item.nextContext.text}
          </p>
        )}
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--dalet-border)] pt-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {item.strongCodes.length > 0 ? (
            <>
              <span className="mr-1 text-[11px] text-[var(--dalet-text-subtle)]">
                Strong:
              </span>
              {item.strongCodes.map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => onOpenStrong(code)}
                  className="rounded border border-[var(--dalet-border)] bg-[var(--dalet-surface-subtle)] px-2 py-0.5 font-mono text-xs text-[var(--dalet-olive)] transition-colors hover:border-[var(--dalet-olive)]"
                >
                  {code}
                </button>
              ))}
            </>
          ) : (
            <span className="text-[11px] text-[var(--dalet-text-subtle)]">
              Sem vínculo Strong indexado neste registro
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={onOpenReader}
          className="inline-flex items-center gap-1.5 rounded-md border border-[var(--dalet-olive)] px-3 py-1.5 text-xs font-medium text-[var(--dalet-olive)] transition-colors hover:bg-[var(--dalet-olive)] hover:text-[var(--dalet-on-olive)]"
        >
          <BookOpen className="h-3.5 w-3.5" strokeWidth={1.75} />
          <span>Abrir no Leitor Bíblico</span>
        </button>
      </div>
    </article>
  );
}
