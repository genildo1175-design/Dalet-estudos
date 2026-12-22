import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type FormEvent,
  type ReactNode,
} from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  GitFork,
  Loader2,
  Search,
} from 'lucide-react';
import { normalizeCanonicalBookId } from '../services/studyContextBridge';
import { DaletBottomSheet } from '../ui/DaletBottomSheet';
import { SumarioRevista } from '../ui/SumarioRevista';
import {
  CrossReferenceNetworkGraph,
  NATURE_META,
} from './CrossReferenceNetworkGraph';
import type {
  CrossRefBookOption,
  CrossRefDataProvider,
  CrossRefHostBridge,
  CrossRefQuery,
  CrossRefQueryResult,
  CrossRefRelationNature,
  CrossRefSearchMode,
  CrossReferenceConnection,
  TestamentBridgeFilter,
} from './contracts';

export interface CrossReferencesWorkspaceViewProps {
  books: CrossRefBookOption[];
  provider: CrossRefDataProvider;
  hostBridge: CrossRefHostBridge;
  initialBookId?: string;
  initialChapter?: number;
  initialVerse?: number | null;
  keywordRequest?: { term: string; nonce: number } | null;
  /**
   * Página cheia no padrão revista Genealogias (22 dez 2026):
   * barra de sumário escura + manchete DALET | página. No painel
   * estreito do Workspace fica desligado e a view mantém o
   * cabeçalho enxuto de sempre.
   */
  aberturaRevista?: boolean;
  /** Faixa de contexto do Leitor, logo depois da manchete. */
  faixaContexto?: ReactNode;
}

const SEARCH_MODES: Array<{ id: CrossRefSearchMode; label: string }> = [
  { id: 'versiculo', label: 'Por versículo / capítulo' },
  { id: 'palavra', label: 'Por palavra' },
  { id: 'tema', label: 'Por tema' },
  { id: 'personagem', label: 'Por personagem' },
  { id: 'acontecimento', label: 'Por acontecimento' },
  { id: 'profetica', label: 'Proféticas' },
  { id: 'at_nt', label: 'Antigo ↔ Novo Testamento' },
  { id: 'citacao_direta', label: 'Citações diretas' },
  { id: 'alusao_textual', label: 'Alusões textuais' },
  { id: 'paralelo_narrativo', label: 'Paralelos narrativos' },
  { id: 'tipologica', label: 'Tipológicas' },
];

interface HistoryJumpItem {
  label: string;
  query: CrossRefQuery;
}

export function CrossReferencesWorkspaceView({
  books,
  provider,
  hostBridge,
  initialBookId = 'gen',
  initialChapter = 3,
  initialVerse = null,
  keywordRequest = null,
  aberturaRevista = false,
  faixaContexto,
}: CrossReferencesWorkspaceViewProps) {
  const normalizedInitialBookId = normalizeCanonicalBookId(initialBookId);
  const [mode, setMode] = useState<CrossRefSearchMode>('versiculo');
  const [bookId, setBookId] = useState(normalizedInitialBookId);
  const [chapter, setChapter] = useState(initialChapter);
  const [verseInput, setVerseInput] = useState<string>(
    initialVerse !== null ? String(initialVerse) : '',
  );
  const [keywordQuery, setKeywordQuery] = useState('');
  const [natureFilter, setNatureFilter] = useState<
    CrossRefRelationNature | 'all'
  >('all');
  const [testamentBridge, setTestamentBridge] =
    useState<TestamentBridgeFilter>('all');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(6);

  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<CrossRefQueryResult | null>(null);
  const [selectedConnection, setSelectedConnection] =
    useState<CrossReferenceConnection | null>(null);
  const [connectionSheetOpen, setConnectionSheetOpen] = useState(false);
  const [history, setHistory] = useState<HistoryJumpItem[]>([]);

  const currentBook = useMemo(
    () => books.find((b) => b.id === bookId) ?? books[0],
    [books, bookId],
  );

  const runQuery = useCallback(
    async (nextQuery: CrossRefQuery, recordHistory = true) => {
      setIsLoading(true);
      try {
        const res = await provider.queryConnections(nextQuery);
        setResult(res);
        setSelectedConnection((prev) => {
          if (prev && res.items.some((item) => item.id === prev.id)) {
            return prev;
          }
          return res.items[0] ?? null;
        });

        if (recordHistory) {
          setHistory((prev) => {
            const entry: HistoryJumpItem = {
              label: res.anchorLabel,
              query: nextQuery,
            };
            const filtered = prev.filter(
              (item) =>
                JSON.stringify(item.query) !== JSON.stringify(nextQuery),
            );
            return [entry, ...filtered].slice(0, 8);
          });
        }
      } finally {
        setIsLoading(false);
      }
    },
    [provider],
  );

  useEffect(() => {
    const nextBookId = normalizeCanonicalBookId(initialBookId);
    setMode('versiculo');
    setBookId(nextBookId);
    setChapter(initialChapter);
    setVerseInput(initialVerse !== null ? String(initialVerse) : '');
    setPage(1);

    const initialQuery: CrossRefQuery = {
      mode: 'versiculo',
      bookId: nextBookId,
      chapter: initialChapter,
      verse: initialVerse,
      keywordQuery: '',
      natureFilter: 'all',
      testamentBridge: 'all',
      page: 1,
      pageSize: 6,
    };
    void runQuery(initialQuery, true);
  }, [initialBookId, initialChapter, initialVerse, runQuery]);

  useEffect(() => {
    if (!keywordRequest || !keywordRequest.term.trim()) return;
    const term = keywordRequest.term.trim();
    setMode('palavra');
    setKeywordQuery(term);
    setPage(1);
    void runQuery(
      {
        mode: 'palavra',
        bookId,
        chapter,
        verse: null,
        keywordQuery: term,
        natureFilter: 'all',
        testamentBridge: 'all',
        page: 1,
        pageSize,
      },
      true,
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [keywordRequest?.nonce]);

  const buildCurrentQuery = (overrides: Partial<CrossRefQuery> = {}): CrossRefQuery => {
    const parsedVerse = verseInput.trim()
      ? Math.max(1, Number.parseInt(verseInput, 10) || 1)
      : null;

    return {
      mode,
      bookId,
      chapter: Math.min(Math.max(1, chapter), currentBook?.chapters ?? 150),
      verse: parsedVerse,
      keywordQuery,
      natureFilter,
      testamentBridge,
      page,
      pageSize,
      ...overrides,
    };
  };

  const handleSearchSubmit = (event: FormEvent) => {
    event.preventDefault();
    setPage(1);
    void runQuery(buildCurrentQuery({ page: 1 }), true);
  };

  const handleSelectMode = (nextMode: CrossRefSearchMode) => {
    setMode(nextMode);
    setPage(1);
    void runQuery(buildCurrentQuery({ mode: nextMode, page: 1 }), true);
  };

  const handleBookChange = (nextBookId: string) => {
    const target = books.find((b) => b.id === nextBookId) ?? books[0];
    setBookId(nextBookId);
    if (target && chapter > target.chapters) {
      setChapter(1);
    }
  };

  const handleLoadSample = (
    sampleBookId: string,
    sampleChapter: number,
    sampleMode: CrossRefSearchMode = 'versiculo',
  ) => {
    setMode(sampleMode);
    setBookId(sampleBookId);
    setChapter(sampleChapter);
    setVerseInput('');
    setKeywordQuery('');
    setNatureFilter('all');
    setTestamentBridge('all');
    setPage(1);
    void runQuery(
      {
        mode: sampleMode,
        bookId: sampleBookId,
        chapter: sampleChapter,
        verse: null,
        keywordQuery: '',
        natureFilter: 'all',
        testamentBridge: 'all',
        page: 1,
        pageSize,
      },
      true,
    );
  };

  const handlePivotToPassage = (conn: CrossReferenceConnection) => {
    setConnectionSheetOpen(false);
    const targetId = normalizeCanonicalBookId(conn.targetBookId);
    setMode('versiculo');
    setBookId(targetId);
    setChapter(conn.targetChapter);
    setVerseInput('');
    setKeywordQuery('');
    setNatureFilter('all');
    setTestamentBridge('all');
    setPage(1);
    void runQuery(
      {
        mode: 'versiculo',
        bookId: targetId,
        chapter: conn.targetChapter,
        verse: null,
        keywordQuery: '',
        natureFilter: 'all',
        testamentBridge: 'all',
        page: 1,
        pageSize,
      },
      true,
    );
  };

  const handlePageChange = (nextPage: number) => {
    setPage(nextPage);
    void runQuery(buildCurrentQuery({ page: nextPage }), false);
  };

  const handlePageSizeChange = (nextSize: number) => {
    setPageSize(nextSize);
    setPage(1);
    void runQuery(buildCurrentQuery({ page: 1, pageSize: nextSize }), false);
  };

  return (
    <div
      className={
        aberturaRevista
          ? 'mx-auto w-full max-w-[1440px] space-y-5 px-4 py-3 sm:px-5 sm:py-4 lg:px-6 min-w-0 overflow-x-hidden pb-8'
          : 'space-y-6'
      }
    >
      {aberturaRevista && (
        <SumarioRevista
          rotulo="DALET | REFERÊNCIAS CRUZADAS"
          titulo="DALET | REFERÊNCIAS CRUZADAS"
          chamada="Mapeamento paginado de conexões bíblicas por versículo, palavra, tema, personagem, acontecimento, profecia, citação direta, alusão, paralelo narrativo e tipologia — distinguindo sempre a natureza documentada de cada vínculo."
          itens={[
            { id: 'referencias-busca', rotulo: 'Busca na rede' },
            { id: 'referencias-rede', rotulo: 'Rede de conexões' },
            { id: 'referencias-passagens', rotulo: 'Passagens relacionadas' },
          ]}
        />
      )}

      {faixaContexto}

      {/* Controles de busca (no painel, com o cabeçalho enxuto) */}
      <section id="referencias-busca" className="scroll-mt-24 rounded-lg border border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-4 sm:p-6 space-y-5">
        {!aberturaRevista && (
          <div className="border-b border-[var(--dalet-border)] pb-4">
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--dalet-gold)]">
              Pesquisa
            </p>
            <h2 className="dalet-serif mt-1 text-2xl font-semibold text-[var(--dalet-text)]">
              Referências Cruzadas & Rede Intertextual
            </h2>
            <p className="mt-1.5 max-w-3xl text-sm leading-relaxed text-[var(--dalet-text-muted)]">
              Mapeamento paginado de conexões bíblicas por versículo, palavra, tema,
              personagem, acontecimento, profecia, citação direta, alusão, paralelo
              narrativo e tipologia — distinguindo sempre a natureza documentada de cada
              vínculo.
            </p>
          </div>
        )}

        {/* Modos de investigação (11 eixos) */}
        <div className="flex flex-wrap gap-1.5">
          {SEARCH_MODES.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelectMode(item.id)}
              className={`rounded-md border px-2.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                mode === item.id
                  ? 'border-[var(--dalet-olive)] bg-[var(--dalet-olive)] text-[var(--dalet-on-olive)]'
                  : 'border-[var(--dalet-border)] bg-[var(--dalet-surface-subtle)] text-[var(--dalet-text-muted)] hover:border-[var(--dalet-olive)] hover:text-[var(--dalet-text)]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* Formulário de passagem + termo + filtros */}
        <form
          onSubmit={handleSearchSubmit}
          className="grid grid-cols-1 gap-3 sm:grid-cols-12 sm:items-end"
        >
          <div className="sm:col-span-3">
            <label
              htmlFor="xref-book-select"
              className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--dalet-text-subtle)]"
            >
              Livro (66 livros)
            </label>
            <select
              id="xref-book-select"
              value={bookId}
              onChange={(e) => handleBookChange(e.target.value)}
              disabled={mode !== 'versiculo'}
              className="h-10 w-full rounded-md border border-[var(--dalet-border-strong)] bg-[var(--dalet-surface)] px-3 text-xs text-[var(--dalet-text)] disabled:opacity-50 focus:border-[var(--dalet-olive)] focus:outline-none"
            >
              {books.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.order}. {b.name} ({b.testament})
                </option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-1">
            <label
              htmlFor="xref-chapter-input"
              className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--dalet-text-subtle)]"
            >
              Cap.
            </label>
            <input
              id="xref-chapter-input"
              type="number"
              min={1}
              max={currentBook?.chapters ?? 150}
              value={chapter}
              disabled={mode !== 'versiculo'}
              onChange={(e) =>
                setChapter(
                  Math.max(1, Number.parseInt(e.target.value, 10) || 1),
                )
              }
              className="h-10 w-full rounded-md border border-[var(--dalet-border-strong)] bg-[var(--dalet-surface)] px-2.5 text-xs tabular-nums text-[var(--dalet-text)] disabled:opacity-50 focus:border-[var(--dalet-olive)] focus:outline-none"
            />
          </div>

          <div className="sm:col-span-1">
            <label
              htmlFor="xref-verse-input"
              className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--dalet-text-subtle)]"
            >
              Vers.
            </label>
            <input
              id="xref-verse-input"
              type="text"
              inputMode="numeric"
              value={verseInput}
              disabled={mode !== 'versiculo'}
              placeholder="Todo"
              onChange={(e) => setVerseInput(e.target.value.replace(/[^0-9]/g, ''))}
              className="h-10 w-full rounded-md border border-[var(--dalet-border-strong)] bg-[var(--dalet-surface)] px-2.5 text-xs tabular-nums text-[var(--dalet-text)] placeholder:text-[var(--dalet-text-subtle)] disabled:opacity-50 focus:border-[var(--dalet-olive)] focus:outline-none"
            />
          </div>

          <div className="sm:col-span-3">
            <label
              htmlFor="xref-keyword-input"
              className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--dalet-text-subtle)]"
            >
              Palavra, tema, personagem ou evento
            </label>
            <input
              id="xref-keyword-input"
              type="text"
              value={keywordQuery}
              onChange={(e) => setKeywordQuery(e.target.value)}
              placeholder="Ex.: Adão, serpente, Páscoa, espinhos..."
              className="h-10 w-full rounded-md border border-[var(--dalet-border-strong)] bg-[var(--dalet-surface)] px-3 text-xs text-[var(--dalet-text)] placeholder:text-[var(--dalet-text-subtle)] focus:border-[var(--dalet-olive)] focus:outline-none"
            />
          </div>

          <div className="sm:col-span-2">
            <label
              htmlFor="xref-bridge-select"
              className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--dalet-text-subtle)]"
            >
              Ponte Testamental
            </label>
            <select
              id="xref-bridge-select"
              value={testamentBridge}
              onChange={(e) => {
                const next = e.target.value as TestamentBridgeFilter;
                setTestamentBridge(next);
                setPage(1);
                void runQuery(
                  buildCurrentQuery({ testamentBridge: next, page: 1 }),
                  false,
                );
              }}
              className="h-10 w-full rounded-md border border-[var(--dalet-border-strong)] bg-[var(--dalet-surface)] px-2.5 text-xs text-[var(--dalet-text)] focus:border-[var(--dalet-olive)] focus:outline-none"
            >
              <option value="all">Todos os testamentos</option>
              <option value="at_nt">Antigo ↔ Novo Testamento</option>
              <option value="at_at">Interno ao Antigo Testamento</option>
              <option value="nt_nt">Interno ao Novo Testamento</option>
            </select>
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
              <span>Buscar Rede</span>
            </button>
          </div>
        </form>

        {/* Filtro adicional por natureza + Exemplos rápidos + Histórico */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--dalet-border)] pt-3.5 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--dalet-text-subtle)]">
              Exemplos:
            </span>
            <button
              type="button"
              onClick={() => handleLoadSample('gen', 3, 'versiculo')}
              className="rounded border border-[var(--dalet-border)] bg-[var(--dalet-surface-subtle)] px-2.5 py-1 text-xs font-medium text-[var(--dalet-olive)] hover:border-[var(--dalet-olive)]"
            >
              Gênesis 3 → Rm · Hb · Ap
            </button>
            <button
              type="button"
              onClick={() => handleLoadSample('isa', 53, 'versiculo')}
              className="rounded border border-[var(--dalet-border)] bg-[var(--dalet-surface-subtle)] px-2.5 py-1 text-xs font-medium text-[var(--dalet-olive)] hover:border-[var(--dalet-olive)]"
            >
              Isaías 53 (Citações NT)
            </button>
            <button
              type="button"
              onClick={() => handleLoadSample('exo', 12, 'versiculo')}
              className="rounded border border-[var(--dalet-border)] bg-[var(--dalet-surface-subtle)] px-2.5 py-1 text-xs font-medium text-[var(--dalet-olive)] hover:border-[var(--dalet-olive)]"
            >
              Êxodo 12 (Tipologia)
            </button>
            <button
              type="button"
              onClick={() => handleLoadSample('psa', 110, 'versiculo')}
              className="rounded border border-[var(--dalet-border)] bg-[var(--dalet-surface-subtle)] px-2.5 py-1 text-xs font-medium text-[var(--dalet-olive)] hover:border-[var(--dalet-olive)]"
            >
              Salmos 110 (Citação literal)
            </button>
          </div>

          <div className="flex items-center gap-2">
            <label
              htmlFor="xref-nature-filter"
              className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--dalet-text-subtle)]"
            >
              Natureza:
            </label>
            <select
              id="xref-nature-filter"
              value={natureFilter}
              onChange={(e) => {
                const next = e.target.value as CrossRefRelationNature | 'all';
                setNatureFilter(next);
                setPage(1);
                void runQuery(
                  buildCurrentQuery({ natureFilter: next, page: 1 }),
                  false,
                );
              }}
              className="h-8 rounded border border-[var(--dalet-border)] bg-[var(--dalet-surface-subtle)] px-2 text-xs text-[var(--dalet-text)] focus:border-[var(--dalet-olive)] focus:outline-none"
            >
              <option value="all">Todas as naturezas</option>
              {(Object.keys(NATURE_META) as CrossRefRelationNature[]).map(
                (key) => (
                  <option key={key} value={key}>
                    {NATURE_META[key].label}
                  </option>
                ),
              )}
            </select>
          </div>
        </div>

        {/* Histórico de navegação na rede */}
        {history.length > 1 && (
          <div className="flex flex-wrap items-center gap-2 border-t border-[var(--dalet-border)] pt-3 text-xs">
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--dalet-text-subtle)]">
              <ArrowLeft className="h-3 w-3" />
              <span>Trilha de navegação:</span>
            </span>
            {history.map((item, idx) => (
              <button
                key={`${item.label}-${idx}`}
                type="button"
                onClick={() => {
                  setMode(item.query.mode);
                  setBookId(item.query.bookId);
                  setChapter(item.query.chapter);
                  setVerseInput(
                    item.query.verse !== null ? String(item.query.verse) : '',
                  );
                  setKeywordQuery(item.query.keywordQuery);
                  setNatureFilter(item.query.natureFilter);
                  setTestamentBridge(item.query.testamentBridge);
                  setPage(item.query.page);
                  void runQuery(item.query, false);
                }}
                className="rounded border border-[var(--dalet-border)] bg-[var(--dalet-surface)] px-2 py-0.5 text-[11px] text-[var(--dalet-text-muted)] hover:border-[var(--dalet-olive)] hover:text-[var(--dalet-olive)]"
              >
                {item.label}
              </button>
            ))}
          </div>
        )}
      </section>

      {isLoading && (
        <div className="flex flex-col items-center justify-center rounded-lg border border-[var(--dalet-border)] bg-[var(--dalet-surface)] py-12">
          <Loader2 className="h-6 w-6 animate-spin text-[var(--dalet-olive)]" />
          <p className="mt-3 text-sm text-[var(--dalet-text-muted)]">
            Consultando rede de referências cruzadas...
          </p>
        </div>
      )}

      {!isLoading && result && (
        <div className="space-y-6">
          {/* Coluna principal em largura total: Rede visual + Lista paginada */}
          <div className="space-y-6">
            <div id="referencias-rede" className="scroll-mt-24">
            <CrossReferenceNetworkGraph
              anchorLabel={result.anchorLabel}
              anchorTestament={result.anchorTestament}
              connections={result.items}
              selectedConnectionId={selectedConnection?.id ?? null}
              onSelectConnection={(conn) => {
                setSelectedConnection(conn);
                setConnectionSheetOpen(true);
              }}
            />
            </div>

            {/* Lista estruturada e paginada das conexões */}
            <section id="referencias-passagens" className="scroll-mt-24 rounded-lg border border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-4 sm:p-6 space-y-4">
              <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[var(--dalet-border)] pb-3">
                <div>
                  <h3 className="dalet-serif text-xl font-semibold text-[var(--dalet-text)]">
                    Passagens Relacionadas
                  </h3>
                  <p className="mt-0.5 text-xs text-[var(--dalet-text-muted)]">
                    {result.notice}
                  </p>
                </div>

                <div className="flex items-center gap-2 text-xs tabular-nums text-[var(--dalet-text-subtle)]">
                  <span>{result.totalItems} conexão(ões)</span>
                  <span aria-hidden="true">·</span>
                  <span>
                    Página {result.page} de {result.totalPages}
                  </span>
                  {result.fromCache && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>Cache local</span>
                    </>
                  )}
                </div>
              </div>

              {result.items.length === 0 ? (
                <div className="rounded-md border border-[var(--dalet-border)] bg-[var(--dalet-surface-subtle)] p-6 text-center text-xs leading-relaxed text-[var(--dalet-text-muted)]">
                  Nenhuma referência encontrada para os filtros selecionados.
                </div>
              ) : (
                <ul className="divide-y divide-[var(--dalet-border)]">
                  {result.items.map((conn) => {
                    const isSelected = conn.id === selectedConnection?.id;
                    const meta = NATURE_META[conn.nature];
                    return (
                      <li key={conn.id} className="py-4 first:pt-0 last:pb-0">
                        <div
                          className={`rounded-md border p-4 transition-colors ${
                            isSelected
                              ? 'border-[var(--dalet-olive)] bg-[var(--dalet-surface-subtle)]'
                              : 'border-[var(--dalet-border)] bg-[var(--dalet-surface)] hover:border-[var(--dalet-border-strong)]'
                          }`}
                        >
                          <div className="flex flex-wrap items-baseline justify-between gap-2">
                            <div className="flex flex-wrap items-baseline gap-2 text-xs">
                              <span className="font-semibold text-[var(--dalet-text)]">
                                {conn.sourceVerseLabel}
                              </span>
                              <ArrowRight className="inline h-3 w-3 text-[var(--dalet-text-subtle)]" />
                              <button
                                type="button"
                                onClick={() => {
                                  setSelectedConnection(conn);
                                  setConnectionSheetOpen(true);
                                }}
                                className="text-sm font-semibold text-[var(--dalet-olive)] hover:underline cursor-pointer"
                              >
                                {conn.targetVerseLabel}
                              </button>
                              <span
                                aria-hidden="true"
                                className="text-[var(--dalet-text-subtle)]"
                              >
                                ·
                              </span>
                              <span className="font-medium text-[var(--dalet-gold)]">
                                {meta.label}
                              </span>
                              <span
                                aria-hidden="true"
                                className="text-[var(--dalet-text-subtle)]"
                              >
                                ·
                              </span>
                              <span className="text-[var(--dalet-text-subtle)]">
                                {conn.sourceTestament} → {conn.targetTestament}
                              </span>
                            </div>

                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => handlePivotToPassage(conn)}
                                className="inline-flex items-center gap-1 rounded border border-[var(--dalet-border)] bg-[var(--dalet-surface)] px-2.5 py-1 text-[11px] font-medium text-[var(--dalet-text)] hover:border-[var(--dalet-olive)] hover:text-[var(--dalet-olive)]"
                              >
                                <GitFork className="h-3 w-3" />
                                <span>Navegar nó</span>
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  hostBridge.openVerseInReader({
                                    bookId: conn.targetBookId,
                                    bookName: conn.targetBookName,
                                    chapter: conn.targetChapter,
                                    verse: conn.targetVerse,
                                    relationLabel: meta.label,
                                  })
                                }
                                className="inline-flex items-center gap-1 rounded border border-[var(--dalet-olive)] px-2.5 py-1 text-[11px] font-medium text-[var(--dalet-olive)] hover:bg-[var(--dalet-olive)] hover:text-[var(--dalet-on-olive)]"
                              >
                                <BookOpen className="h-3 w-3" />
                                <span>Ler</span>
                              </button>
                            </div>
                          </div>

                          <p className="mt-2 text-xs leading-relaxed text-[var(--dalet-text)]">
                            {conn.summary}
                          </p>
                          <p className="mt-1.5 text-[11px] leading-relaxed text-[var(--dalet-text-muted)]">
                            <strong>Justificativa textual:</strong>{' '}
                            {conn.textualJustification}
                          </p>
                          <p className="mt-1 text-[11px] text-[var(--dalet-text-subtle)]">
                            <strong>Fonte:</strong> {conn.sourceCitation}
                          </p>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}

              {/* Controles de paginação */}
              {result.totalItems > 0 && (
                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--dalet-border)] pt-4 text-xs">
                  <div className="flex items-center gap-2">
                    <label
                      htmlFor="xref-page-size"
                      className="text-[var(--dalet-text-muted)]"
                    >
                      Itens por página:
                    </label>
                    <select
                      id="xref-page-size"
                      value={pageSize}
                      onChange={(e) =>
                        handlePageSizeChange(Number.parseInt(e.target.value, 10))
                      }
                      className="h-8 rounded border border-[var(--dalet-border)] bg-[var(--dalet-surface-subtle)] px-2 text-xs tabular-nums text-[var(--dalet-text)]"
                    >
                      <option value={6}>6</option>
                      <option value={12}>12</option>
                    </select>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={result.page <= 1}
                      onClick={() => handlePageChange(result.page - 1)}
                      className="inline-flex items-center gap-1 rounded border border-[var(--dalet-border)] bg-[var(--dalet-surface-subtle)] px-3 py-1.5 text-xs font-medium text-[var(--dalet-text)] hover:border-[var(--dalet-olive)] disabled:opacity-45"
                    >
                      <ChevronLeft className="h-3.5 w-3.5" />
                      <span>Anterior</span>
                    </button>
                    <span className="px-2 font-mono text-xs tabular-nums text-[var(--dalet-text-muted)]">
                      {result.page} / {result.totalPages}
                    </span>
                    <button
                      type="button"
                      disabled={result.page >= result.totalPages}
                      onClick={() => handlePageChange(result.page + 1)}
                      className="inline-flex items-center gap-1 rounded border border-[var(--dalet-border)] bg-[var(--dalet-surface-subtle)] px-3 py-1.5 text-xs font-medium text-[var(--dalet-text)] hover:border-[var(--dalet-olive)] disabled:opacity-45"
                    >
                      <span>Próxima</span>
                      <ChevronRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              )}
            </section>
          </div>

          {/* Bottom Sheet de inspeção detalhada da conexão selecionada */}
          <DaletBottomSheet
            isOpen={connectionSheetOpen && Boolean(selectedConnection)}
            onClose={() => setConnectionSheetOpen(false)}
            size="lg"
            subtitle={
              selectedConnection
                ? `Conexão Intertextual · ${NATURE_META[selectedConnection.nature].label}`
                : undefined
            }
            title={
              selectedConnection
                ? selectedConnection.targetVerseLabel
                : 'Inspetor de Conexão'
            }
            ariaLabel="Detalhes da conexão intertextual"
            contentClassName="p-4 sm:p-5"
          >
            {selectedConnection && (
              <div className="space-y-4 text-xs">
                <div className="rounded-md border border-[var(--dalet-border)] bg-[var(--dalet-surface-subtle)] p-3 space-y-1">
                  <p className="font-semibold text-[var(--dalet-olive)]">
                    Natureza: {NATURE_META[selectedConnection.nature].label}
                  </p>
                  <p className="text-[var(--dalet-text-muted)]">
                    {selectedConnection.sourceVerseLabel} →{' '}
                    {selectedConnection.targetVerseLabel} (
                    {selectedConnection.sourceTestament} →{' '}
                    {selectedConnection.targetTestament})
                  </p>
                </div>

                <div>
                  <h4 className="font-semibold uppercase tracking-[0.06em] text-[var(--dalet-olive)]">
                    Justificativa Textual
                  </h4>
                  <p className="mt-1 leading-relaxed text-[var(--dalet-text)]">
                    {selectedConnection.textualJustification}
                  </p>
                </div>

                <div className="rounded-md border border-[var(--dalet-border)] bg-[var(--dalet-surface-subtle)] p-3">
                  <h4 className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--dalet-gold)]">
                    Distinção Metodológica
                  </h4>
                  <p className="mt-1 leading-relaxed text-[var(--dalet-text-muted)]">
                    {selectedConnection.methodologicalNote}
                  </p>
                </div>

                <dl className="divide-y divide-[var(--dalet-border)]">
                  {selectedConnection.sharedKeywords.length > 0 && (
                    <div className="py-2.5 first:pt-0">
                      <dt className="font-semibold text-[var(--dalet-text)]">
                        Palavras compartilhadas
                      </dt>
                      <dd className="mt-0.5 text-[var(--dalet-text-muted)]">
                        {selectedConnection.sharedKeywords.join(' · ')}
                      </dd>
                    </div>
                  )}
                  {selectedConnection.themes.length > 0 && (
                    <div className="py-2.5">
                      <dt className="font-semibold text-[var(--dalet-text)]">
                        Temas relacionados
                      </dt>
                      <dd className="mt-0.5 text-[var(--dalet-text-muted)]">
                        {selectedConnection.themes.join(' · ')}
                      </dd>
                    </div>
                  )}
                  {selectedConnection.characters.length > 0 && (
                    <div className="py-2.5">
                      <dt className="font-semibold text-[var(--dalet-text)]">
                        Personagens
                      </dt>
                      <dd className="mt-0.5 text-[var(--dalet-text-muted)]">
                        {selectedConnection.characters.join(' · ')}
                      </dd>
                    </div>
                  )}
                  {selectedConnection.events.length > 0 && (
                    <div className="py-2.5">
                      <dt className="font-semibold text-[var(--dalet-text)]">
                        Acontecimentos
                      </dt>
                      <dd className="mt-0.5 text-[var(--dalet-text-muted)]">
                        {selectedConnection.events.join(' · ')}
                      </dd>
                    </div>
                  )}
                  <div className="pt-2.5">
                    <dt className="font-semibold text-[var(--dalet-text)]">
                      Fonte / Aparato
                    </dt>
                    <dd className="mt-0.5 text-[var(--dalet-text-muted)]">
                      {selectedConnection.sourceCitation}
                    </dd>
                  </div>
                </dl>

                <div className="flex flex-col sm:flex-row gap-2 border-t border-[var(--dalet-border)] pt-3">
                  <button
                    type="button"
                    onClick={() => handlePivotToPassage(selectedConnection)}
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-md border border-[var(--dalet-olive)] bg-[var(--dalet-olive)] px-3 py-2 text-xs font-medium text-[var(--dalet-on-olive)] hover:bg-[var(--dalet-olive-deep)] cursor-pointer"
                  >
                    <GitFork className="h-3.5 w-3.5" />
                    <span>
                      Explorar conexões de {selectedConnection.targetBookName}{' '}
                      {selectedConnection.targetChapter}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setConnectionSheetOpen(false);
                      hostBridge.openVerseInReader({
                        bookId: selectedConnection.targetBookId,
                        bookName: selectedConnection.targetBookName,
                        chapter: selectedConnection.targetChapter,
                        verse: selectedConnection.targetVerse,
                        relationLabel:
                          NATURE_META[selectedConnection.nature].label,
                      });
                    }}
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-md border border-[var(--dalet-border-strong)] bg-[var(--dalet-surface-subtle)] px-3 py-2 text-xs font-medium text-[var(--dalet-text)] hover:border-[var(--dalet-olive)] hover:text-[var(--dalet-olive)] cursor-pointer"
                  >
                    <BookOpen className="h-3.5 w-3.5" />
                    <span>
                      Abrir {selectedConnection.targetVerseLabel} no Leitor
                    </span>
                  </button>
                </div>
              </div>
            )}
          </DaletBottomSheet>
        </div>
      )}
    </div>
  );
}
