import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type FormEvent,
} from 'react';
import {
  BookOpen,
  ChevronRight,
  Database,
  History,
  Loader2,
  RotateCcw,
  Search,
  Trash2,
} from 'lucide-react';
import { DaletBottomSheet } from '../ui/DaletBottomSheet';
import { SumarioRevista } from '../ui/SumarioRevista';
import { HebrewLexicalSheet } from './HebrewLexicalSheet';
import type {
  HebrewLexiconEntry,
  HebrewLexiconHistoryItem,
  HebrewLexiconHostBridge,
  HebrewLexiconProvider,
  HebrewLexiconQuery,
  HebrewLexiconSearchMode,
  HebrewLexiconSearchResponse,
  HebrewPartOfSpeechFilter,
} from './contracts';

export interface HebrewLexiconViewProps {
  provider: HebrewLexiconProvider;
  hostBridge: HebrewLexiconHostBridge;
  initialStrongOrTerm?: string;
  pageSize?: number;
  /**
   * Página cheia no padrão revista Genealogias (22 dez 2026):
   * barra de sumário escura e manchete DALET | LÉXICO HEBRAICO.
   * No painel do Workspace a prop não vem e a view fica enxuta,
   * sem manchete nem sumário, como sempre foi.
   */
  revista?: boolean;
}

const SEARCH_MODES: {
  id: HebrewLexiconSearchMode;
  label: string;
  placeholder: string;
  helper: string;
}[] = [
  {
    id: 'all',
    label: 'Todos os campos',
    placeholder: 'Busque por palavra hebraica, transliteração, português ou Strong...',
    helper: 'Pesquisa integrada no verbete hebraico, transliteração, sentidos e código Strong.',
  },
  {
    id: 'hebrew',
    label: 'Palavra hebraica',
    placeholder: 'Digite caracteres hebraicos (ex.: ברא, דבר, חסד, שלום, רוח)...',
    helper: 'Aceita texto com sinais massoréticos (niqqud) ou apenas consoantes hebraicas.',
  },
  {
    id: 'transliteration',
    label: 'Transliteração',
    placeholder: 'Ex.: bara, dabar, hesed, shalom, ruah, berit, tora...',
    helper: 'Correspondência flexível ignorando diacríticos acadêmicos.',
  },
  {
    id: 'portuguese',
    label: 'Significado em português',
    placeholder: 'Ex.: criar, palavra, aliança, paz, espírito, instrução...',
    helper: 'Consulta definições lexicais e acepções contextuais em português.',
  },
  {
    id: 'strong',
    label: 'Número Strong',
    placeholder: 'Ex.: H1254, H1697, H2617, H7965, H7307...',
    helper: 'Localiza diretamente pelo identificador numérico Strong do Antigo Testamento.',
  },
];

const POS_FILTERS: { id: HebrewPartOfSpeechFilter; label: string }[] = [
  { id: 'ALL', label: 'Todas as classes' },
  { id: 'Verbo', label: 'Verbos' },
  { id: 'Substantivo', label: 'Substantivos' },
  { id: 'Adjetivo', label: 'Adjetivos' },
  { id: 'Partícula', label: 'Partículas' },
];

const HEBREW_QUICK_CONSONANTS = [
  'א',
  'ב',
  'ג',
  'ד',
  'ה',
  'ו',
  'ח',
  'י',
  'ל',
  'מ',
  'ר',
  'ש',
  'ת',
];

function containsHebrewChars(value: string): boolean {
  return /[\u0590-\u05FF]/.test(value);
}

export function HebrewLexiconView({
  provider,
  hostBridge,
  initialStrongOrTerm,
  pageSize = 12,
  revista = false,
}: HebrewLexiconViewProps) {
  const [term, setTerm] = useState(initialStrongOrTerm ?? '');
  const [mode, setMode] = useState<HebrewLexiconSearchMode>('all');
  const [partOfSpeech, setPartOfSpeech] =
    useState<HebrewPartOfSpeechFilter>('ALL');
  const [page, setPage] = useState(1);

  const [isLoading, setIsLoading] = useState(false);
  const [response, setResponse] = useState<HebrewLexiconSearchResponse | null>(
    null,
  );
  const [selectedEntry, setSelectedEntry] = useState<HebrewLexiconEntry | null>(
    null,
  );
  const [history, setHistory] = useState<HebrewLexiconHistoryItem[]>([]);

  const supabaseConnected = useMemo(
    () => provider.isSupabaseConfigured(),
    [provider],
  );

  const activeModeMeta = useMemo(
    () => SEARCH_MODES.find((item) => item.id === mode) ?? SEARCH_MODES[0],
    [mode],
  );

  const isRtl = mode === 'hebrew' || containsHebrewChars(term);

  const executeQuery = useCallback(
    async (queryToRun: HebrewLexiconQuery, recordHistory: boolean) => {
      setIsLoading(true);
      setPage(queryToRun.page);

      try {
        const result = await provider.searchEntries(queryToRun);
        setResponse(result);

        if (recordHistory && queryToRun.term.trim()) {
          const entry: HebrewLexiconHistoryItem = {
            id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
            query: queryToRun,
            summary: `${queryToRun.term.trim()} (${SEARCH_MODES.find((m) => m.id === queryToRun.mode)?.label ?? queryToRun.mode})`,
            timestamp: new Date().toLocaleTimeString('pt-BR', {
              hour: '2-digit',
              minute: '2-digit',
            }),
            resultCount: result.totalCount,
          };
          setHistory((prev) => [entry, ...prev].slice(0, 12));
        }
      } finally {
        setIsLoading(false);
      }
    },
    [provider],
  );

  // Carrega a lista inicial paginada sob demanda ao abrir o módulo
  useEffect(() => {
    const nextTerm = initialStrongOrTerm?.trim() ?? '';
    setTerm(nextTerm);
    const initialQuery: HebrewLexiconQuery = {
      term: nextTerm,
      mode: 'all',
      partOfSpeech: 'ALL',
      page: 1,
      pageSize,
    };
    void executeQuery(initialQuery, false);
  }, [executeQuery, initialStrongOrTerm, pageSize]);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    setSelectedEntry(null);
    void executeQuery(
      {
        term: term.trim(),
        mode,
        partOfSpeech,
        page: 1,
        pageSize,
      },
      true,
    );
  };

  const handlePosChange = (nextPos: HebrewPartOfSpeechFilter) => {
    setPartOfSpeech(nextPos);
    setSelectedEntry(null);
    void executeQuery(
      {
        term: term.trim(),
        mode,
        partOfSpeech: nextPos,
        page: 1,
        pageSize,
      },
      false,
    );
  };

  const handleReset = () => {
    setTerm('');
    setMode('all');
    setPartOfSpeech('ALL');
    setSelectedEntry(null);
    void executeQuery(
      {
        term: '',
        mode: 'all',
        partOfSpeech: 'ALL',
        page: 1,
        pageSize,
      },
      false,
    );
  };

  const handleSelectEntryByStrong = async (strongCode: string) => {
    const found = await provider.getEntryById(strongCode);
    if (found) {
      setSelectedEntry(found);
    } else {
      hostBridge.openStrongEntry(
        strongCode,
        selectedEntry?.hebrewWord ?? strongCode,
      );
    }
  };

  return (
    <div className={`@container w-full min-w-0 ${revista ? 'space-y-5' : 'space-y-6'}`}>
      {/* Padrão revista Genealogias (22 dez 2026): barra escura,
          linha, manchete, linha e então o assunto. */}
      {revista ? (
        <SumarioRevista
          rotulo="DALET | LÉXICO HEBRAICO"
          titulo="DALET | LÉXICO HEBRAICO"
          chamada="Investigação lexical do hebraico bíblico com distinção explícita entre significado lexical, uso contextual e interpretação teológica, rastreamento de raízes, morfologia e identificação da fonte utilizada."
          itens={[
            { id: 'lexico-hebraico-busca', rotulo: 'Busca de verbetes' },
            { id: 'lexico-hebraico-verbetes', rotulo: 'Verbetes' },
            { id: 'lexico-hebraico-historico', rotulo: 'Histórico e critério' },
          ]}
        />
      ) : null}
      {/* Painel de busca (na página cheia, a abertura é a manchete) */}
      <section
        id={revista ? 'lexico-hebraico-busca' : undefined}
        className={`min-w-0 rounded-lg border border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-4 sm:p-6 ${revista ? 'scroll-mt-24' : ''}`}
      >
        <div
          className={`flex min-w-0 flex-wrap items-start gap-4 border-b border-[var(--dalet-border)] pb-4 ${revista ? 'justify-end' : 'justify-between'}`}
        >
          {!revista ? (
            <div className="min-w-0 max-w-2xl">
              <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--dalet-gold)]">
                Idiomas Originais · Antigo Testamento
              </p>
              <h2 className="dalet-serif mt-1 text-2xl font-semibold text-[var(--dalet-text)]">
                Léxico Hebraico
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-[var(--dalet-text-muted)]">
                Investigação lexical do hebraico bíblico com distinção explícita
                entre significado lexical, uso contextual e interpretação teológica,
                rastreamento de raízes, morfologia e identificação da fonte utilizada.
              </p>
            </div>
          ) : null}

          <div className="flex flex-wrap items-center gap-2.5 text-xs text-[var(--dalet-text-muted)]">
            <Database
              className="h-3.5 w-3.5 text-[var(--dalet-olive)]"
              strokeWidth={1.75}
            />
            <span>
              {supabaseConnected
                ? 'Léxico completo'
                : 'Verbetes de exemplo (OSHB / BDB)'}
            </span>
          </div>
        </div>

        {/* Modos de busca */}
        <div
          className="mt-4 flex flex-wrap gap-2"
          role="tablist"
          aria-label="Modo de busca no léxico hebraico"
        >
          {SEARCH_MODES.map((item) => {
            const active = mode === item.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setMode(item.id)}
                className={[
                  'rounded-md border px-3 py-1.5 text-xs font-medium transition-colors',
                  active
                    ? 'border-[var(--dalet-olive)] bg-[var(--dalet-olive)] text-[var(--dalet-on-olive)]'
                    : 'border-[var(--dalet-border)] bg-[var(--dalet-surface-subtle)] text-[var(--dalet-text)] hover:border-[var(--dalet-border-strong)]',
                ].join(' ')}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        {/* Campo de pesquisa */}
        <form onSubmit={handleSubmit} className="mt-4 space-y-3">
          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative min-w-0 flex-1">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--dalet-text-subtle)]"
                strokeWidth={1.75}
              />
              <input
                type="search"
                value={term}
                dir={isRtl ? 'rtl' : 'ltr'}
                lang={isRtl ? 'he' : 'pt-BR'}
                onChange={(e) => setTerm(e.target.value)}
                placeholder={activeModeMeta.placeholder}
                aria-label="Pesquisar no Léxico Hebraico"
                className={[
                  'h-11 w-full rounded-md border border-[var(--dalet-border-strong)] bg-[var(--dalet-surface)] pl-10 pr-4 text-sm text-[var(--dalet-text)] placeholder:text-[var(--dalet-text-subtle)] focus:border-[var(--dalet-olive)] focus:outline-none',
                  isRtl ? 'dalet-serif text-lg' : '',
                ].join(' ')}
              />
            </div>

            <div className="flex items-center gap-2">
              <button
                type="submit"
                disabled={isLoading}
                className="inline-flex h-11 items-center justify-center gap-2 rounded-md border border-[var(--dalet-olive)] bg-[var(--dalet-olive)] px-5 text-sm font-medium text-[var(--dalet-on-olive)] transition-colors hover:bg-[var(--dalet-olive-deep)] disabled:opacity-50"
              >
                {isLoading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Search className="h-4 w-4" strokeWidth={1.75} />
                )}
                <span>Investigar</span>
              </button>

              <button
                type="button"
                onClick={handleReset}
                title="Restaurar visualização inicial"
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

          {/* Auxiliar consonantal quando no modo de busca em hebraico */}
          {mode === 'hebrew' && (
            <div className="flex flex-wrap items-center gap-1.5 rounded-md border border-[var(--dalet-border)] bg-[var(--dalet-surface-subtle)] p-2.5">
              <span className="mr-1 text-[11px] font-medium text-[var(--dalet-text-muted)]">
                Inserir consoante:
              </span>
              {HEBREW_QUICK_CONSONANTS.map((char) => (
                <button
                  key={char}
                  type="button"
                  onClick={() => setTerm((prev) => `${prev}${char}`)}
                  className="dalet-serif flex h-7 w-7 items-center justify-center rounded border border-[var(--dalet-border)] bg-[var(--dalet-surface)] text-base text-[var(--dalet-text)] hover:border-[var(--dalet-olive)]"
                >
                  {char}
                </button>
              ))}
            </div>
          )}

          {/* Filtro por classe gramatical */}
          <div className="flex flex-wrap items-center gap-2 border-t border-[var(--dalet-border)] pt-3.5">
            <span className="mr-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--dalet-text-subtle)]">
              Classe gramatical:
            </span>
            {POS_FILTERS.map((pos) => {
              const selected = partOfSpeech === pos.id;
              return (
                <button
                  key={pos.id}
                  type="button"
                  onClick={() => handlePosChange(pos.id)}
                  className={[
                    'rounded border px-2.5 py-1 text-xs font-medium transition-colors',
                    selected
                      ? 'border-[var(--dalet-olive)] bg-[var(--dalet-olive)] text-[var(--dalet-on-olive)]'
                      : 'border-[var(--dalet-border)] bg-[var(--dalet-surface)] text-[var(--dalet-text-muted)] hover:border-[var(--dalet-border-strong)] hover:text-[var(--dalet-text)]',
                  ].join(' ')}
                >
                  {pos.label}
                </button>
              );
            })}
          </div>
        </form>
      </section>

      {/* Aviso explícito da fonte lexical */}
      {response && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[var(--dalet-border)] bg-[var(--dalet-surface)] px-4 py-3 text-xs">
          <p className="text-[var(--dalet-text-muted)]">{response.notice}</p>
          <div className="flex items-center gap-2 font-mono tabular-nums text-[var(--dalet-text-subtle)]">
            <span>{response.totalCount} verbete(s)</span>
            {response.fromCache && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-[var(--dalet-gold)]">Cache local</span>
              </>
            )}
          </div>
        </div>
      )}

      {/* Grade de resultados + histórico */}
      <div className="grid min-w-0 grid-cols-1 gap-6 @[900px]:grid-cols-12">
        <div
          id={revista ? 'lexico-hebraico-verbetes' : undefined}
          className={`min-w-0 space-y-4 @[900px]:col-span-8 ${revista ? 'scroll-mt-24' : ''}`}
        >
          {isLoading && (
            <div className="flex flex-col items-center justify-center rounded-lg border border-[var(--dalet-border)] bg-[var(--dalet-surface)] px-6 py-12 text-center">
              <Loader2 className="h-6 w-6 animate-spin text-[var(--dalet-olive)]" />
              <p className="mt-3 text-sm font-medium text-[var(--dalet-text)]">
                Carregando entradas lexicais do hebraico...
              </p>
            </div>
          )}

          {!isLoading && response && response.items.length === 0 && (
            <div className="rounded-lg border border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-6">
              <h3 className="dalet-serif text-lg font-semibold text-[var(--dalet-text)]">
                Nenhum verbete encontrado neste recorte
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-[var(--dalet-text-muted)]">
                {supabaseConnected
                  ? 'Não foram encontradas entradas para os critérios informados. Ajuste o termo ou o modo de busca.'
                  : 'O termo pesquisado não está entre os verbetes de exemplo (OSHB / BDB). Nenhuma definição foi inventada fora das fontes.'}
              </p>
              <button
                type="button"
                onClick={handleReset}
                className="mt-4 inline-flex items-center gap-1.5 rounded-md border border-[var(--dalet-olive)] px-3.5 py-1.5 text-xs font-medium text-[var(--dalet-olive)] hover:bg-[var(--dalet-olive)] hover:text-[var(--dalet-on-olive)]"
              >
                <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.75} />
                <span>Ver todos os verbetes de exemplo</span>
              </button>
            </div>
          )}

          {!isLoading && response && response.items.length > 0 && (
            <div className="grid grid-cols-1 gap-4 @[720px]:grid-cols-2">
              {response.items.map((entry) => (
                <article
                  key={entry.id}
                  className="flex min-w-0 flex-col justify-between rounded-lg border border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-5 transition-colors hover:border-[var(--dalet-border-strong)]"
                >
                  <div>
                    <div className="flex min-w-0 flex-wrap items-start justify-between gap-3 border-b border-[var(--dalet-border)] pb-3">
                      <div>
                        <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--dalet-gold)]">
                          {entry.partOfSpeech}
                        </span>
                        <div className="mt-1 flex min-w-0 flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
                          <h3
                            dir="rtl"
                            lang="he"
                            className="dalet-serif min-w-0 text-2xl font-semibold break-words text-[var(--dalet-text)]"
                          >
                            {entry.hebrewWord}
                          </h3>
                          <span className="min-w-0 text-sm italic break-words text-[var(--dalet-text-muted)]">
                            {entry.transliteration}
                          </span>
                        </div>
                      </div>

                      <span className="font-mono text-xs text-[var(--dalet-olive)]">
                        {entry.strongNumbers[0]}
                      </span>
                    </div>

                    <div className="mt-3 space-y-2 text-xs">
                      <p className="text-[var(--dalet-text-subtle)]">
                        Pronúncia: {entry.pronunciation}
                      </p>
                      <p className="text-sm leading-relaxed break-words text-[var(--dalet-text)]">
                        {entry.lexicalDefinitions[0]}
                      </p>
                      <p className="break-words text-[var(--dalet-text-muted)]">
                        Raiz: <span dir="rtl" lang="he">{entry.root.consonants}</span> ({entry.root.transliteration})
                        {' · '}
                        <span className="font-mono tabular-nums">
                          {entry.otOccurrencesCount.toLocaleString('pt-BR')} ocorrências no AT
                        </span>
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 flex min-w-0 flex-wrap items-center justify-between gap-2 border-t border-[var(--dalet-border)] pt-3">
                    <span className="truncate text-[11px] text-[var(--dalet-text-subtle)]">
                      {entry.lexicalSource.isDemonstrativeSpecimen
                        ? 'Exemplo OSHB/BDB'
                        : entry.lexicalSource.sourceName}
                    </span>

                    <button
                      type="button"
                      onClick={() => setSelectedEntry(entry)}
                      className="inline-flex shrink-0 items-center gap-1 rounded-md border border-[var(--dalet-olive)] px-3 py-1.5 text-xs font-medium text-[var(--dalet-olive)] transition-colors hover:bg-[var(--dalet-olive)] hover:text-[var(--dalet-on-olive)]"
                    >
                      <BookOpen className="h-3.5 w-3.5" strokeWidth={1.75} />
                      <span>Ficha Lexical</span>
                      <ChevronRight className="h-3.5 w-3.5" strokeWidth={1.75} />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}

          {/* Paginação */}
          {!isLoading && response && response.totalPages > 1 && (
            <div className="flex items-center justify-between rounded-lg border border-[var(--dalet-border)] bg-[var(--dalet-surface)] px-4 py-3 text-xs">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() =>
                  void executeQuery(
                    {
                      term: term.trim(),
                      mode,
                      partOfSpeech,
                      page: page - 1,
                      pageSize,
                    },
                    false,
                  )
                }
                className="rounded-md border border-[var(--dalet-border)] px-3 py-1.5 font-medium text-[var(--dalet-text)] disabled:opacity-40"
              >
                Anterior
              </button>
              <span className="font-mono tabular-nums text-[var(--dalet-text-muted)]">
                Página {response.page} de {response.totalPages}
              </span>
              <button
                type="button"
                disabled={page >= response.totalPages}
                onClick={() =>
                  void executeQuery(
                    {
                      term: term.trim(),
                      mode,
                      partOfSpeech,
                      page: page + 1,
                      pageSize,
                    },
                    false,
                  )
                }
                className="rounded-md border border-[var(--dalet-border)] px-3 py-1.5 font-medium text-[var(--dalet-text)] disabled:opacity-40"
              >
                Próxima
              </button>
            </div>
          )}
        </div>

        {/* Painel lateral: Histórico de investigações + Rigor metodológico */}
        <aside
          id={revista ? 'lexico-hebraico-historico' : undefined}
          className={`min-w-0 space-y-4 @[900px]:col-span-4 ${revista ? 'scroll-mt-24' : ''}`}
        >
          <div className="rounded-lg border border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-5">
            <div className="flex items-center justify-between gap-2 border-b border-[var(--dalet-border)] pb-3">
              <div className="flex items-center gap-2">
                <History
                  className="h-4 w-4 text-[var(--dalet-olive)]"
                  strokeWidth={1.75}
                />
                <h3 className="dalet-serif text-lg font-semibold text-[var(--dalet-text)]">
                  Histórico Lexical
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
              <p className="mt-3 text-xs leading-relaxed text-[var(--dalet-text-subtle)]">
                Pesquisas realizadas no Léxico Hebraico ficam registradas nesta
                sessão para consulta rápida.
              </p>
            ) : (
              <ul className="mt-3 divide-y divide-[var(--dalet-border)]">
                {history.map((item) => (
                  <li key={item.id} className="py-2.5 first:pt-0 last:pb-0">
                    <button
                      type="button"
                      onClick={() => {
                        setTerm(item.query.term);
                        setMode(item.query.mode);
                        setPartOfSpeech(item.query.partOfSpeech);
                        setSelectedEntry(null);
                        void executeQuery({ ...item.query, page: 1 }, false);
                      }}
                      className="group w-full text-left"
                    >
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="text-xs font-medium text-[var(--dalet-text)] group-hover:text-[var(--dalet-olive)]">
                          {item.summary}
                        </span>
                        <span className="shrink-0 font-mono text-[11px] tabular-nums text-[var(--dalet-text-subtle)]">
                          {item.timestamp}
                        </span>
                      </div>
                      <p className="mt-0.5 text-[11px] tabular-nums text-[var(--dalet-text-muted)]">
                        {item.resultCount} verbete(s)
                      </p>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="rounded-lg border border-[var(--dalet-border)] bg-[var(--dalet-surface-subtle)] p-5 text-xs">
            <h4 className="dalet-serif text-base font-semibold text-[var(--dalet-text)]">
              Critério Filológico Dalet
            </h4>
            <p className="mt-1.5 leading-relaxed text-[var(--dalet-text-muted)]">
              Cada ficha lexical separa explicitamente: (1) o sentido dicionarizado
              do termo, (2) a nuance determinada pelo tronco verbal e pelo contexto,
              e (3) desdobramentos teológicos posteriores. Etimologias debatidas são
              assinaladas sem especulação.
            </p>
          </div>
        </aside>
      </div>

      <DaletBottomSheet
        isOpen={Boolean(selectedEntry)}
        onClose={() => setSelectedEntry(null)}
        size="xl"
        subtitle={
          selectedEntry
            ? `Léxico Hebraico · ${selectedEntry.strongNumbers.join(', ')}`
            : undefined
        }
        title={
          selectedEntry
            ? `${selectedEntry.hebrewWord} (${selectedEntry.transliteration})`
            : 'Ficha Lexical Hebraica'
        }
        ariaLabel="Ficha lexical hebraica"
        contentClassName="p-4 sm:p-6"
      >
        {selectedEntry && (
          <HebrewLexicalSheet
            entry={selectedEntry}
            hostBridge={hostBridge}
            onBackToList={() => setSelectedEntry(null)}
            onSelectEntryByStrong={(code) => void handleSelectEntryByStrong(code)}
          />
        )}
      </DaletBottomSheet>
    </div>
  );
}
