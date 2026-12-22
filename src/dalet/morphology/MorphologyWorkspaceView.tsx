import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
} from 'react';
import { oneOf, usePersistedState } from '../core/usePersistedState';
import {
  Database,
  Loader2,
  RotateCcw,
  Search,
} from 'lucide-react';
import { DaletBottomSheet } from '../ui/DaletBottomSheet';
import { SumarioRevista } from '../ui/SumarioRevista';
import { MorphologicalWordPanel } from './MorphologicalWordPanel';
import type {
  MorphologicalAnalysisRecord,
  MorphologyDataProvider,
  MorphologyHostBridge,
  MorphologyLanguage,
  MorphologyPassageSpecimen,
  MorphologyPosFilter,
  MorphologyQuery,
  MorphologySearchResponse,
} from './contracts';

export interface MorphologyWorkspaceViewProps {
  provider: MorphologyDataProvider;
  hostBridge: MorphologyHostBridge;
  initialQueryText?: string;
  pageSize?: number;
  /**
   * Página cheia no padrão revista Genealogias (22 dez 2026):
   * barra de sumário escura e manchete DALET | ANÁLISE
   * MORFOLÓGICA. No painel do Workspace a prop não vem e a view
   * fica enxuta, sem manchete nem sumário, como sempre foi.
   */
  revista?: boolean;
}

const POS_FILTERS_BY_LANGUAGE: Record<
  MorphologyLanguage | 'ALL',
  { id: MorphologyPosFilter; label: string }[]
> = {
  ALL: [
    { id: 'ALL', label: 'Todas as classes' },
    { id: 'Substantivo', label: 'Substantivos' },
    { id: 'Verbo', label: 'Verbos' },
    { id: 'Adjetivo', label: 'Adjetivos' },
    { id: 'Pronome', label: 'Pronomes' },
    { id: 'Artigo', label: 'Artigos' },
    { id: 'Preposição / Partícula', label: 'Preposições / Partículas' },
  ],
  hebraico: [
    { id: 'ALL', label: 'Todas as classes (AT)' },
    { id: 'Substantivo', label: 'Substantivos' },
    { id: 'Verbo', label: 'Verbos' },
    { id: 'Adjetivo', label: 'Adjetivos' },
    { id: 'Preposição / Partícula', label: 'Preposições / Partículas' },
  ],
  grego: [
    { id: 'ALL', label: 'Todas as classes (NT)' },
    { id: 'Substantivo', label: 'Substantivos' },
    { id: 'Verbo', label: 'Verbos' },
    { id: 'Adjetivo', label: 'Adjetivos' },
    { id: 'Pronome', label: 'Pronomes' },
    { id: 'Artigo', label: 'Artigos' },
    { id: 'Preposição / Partícula', label: 'Preposições / Partículas' },
  ],
};

export function MorphologyWorkspaceView({
  provider,
  hostBridge,
  initialQueryText,
  pageSize = 16,
  revista = false,
}: MorphologyWorkspaceViewProps) {
  const [language, setLanguage] = usePersistedState<
    MorphologyLanguage | 'ALL'
  >('dalet-morfologia-idioma-v1', 'ALL', oneOf(['ALL', 'hebraico', 'grego']));
  const idiomaInicialRef = useRef(language);
  const [posFilter, setPosFilter] = useState<MorphologyPosFilter>('ALL');
  const [term, setTerm] = useState(initialQueryText ?? '');
  const [page, setPage] = useState(1);

  const [passages, setPassages] = useState<MorphologyPassageSpecimen[]>([]);
  const [selectedRecord, setSelectedRecord] =
    useState<MorphologicalAnalysisRecord | null>(null);
  const [detailSheetOpen, setDetailSheetOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [response, setResponse] = useState<MorphologySearchResponse | null>(
    null,
  );

  const supabaseConnected = useMemo(
    () => provider.isSupabaseConfigured(),
    [provider],
  );

  const executeSearch = useCallback(
    async (queryToRun: MorphologyQuery) => {
      setIsLoading(true);
      setPage(queryToRun.page);
      try {
        const res = await provider.searchMorphology(queryToRun);
        setResponse(res);
      } finally {
        setIsLoading(false);
      }
    },
    [provider],
  );

  useEffect(() => {
    let active = true;
    // Palavra clicada depois da abertura: o campo acompanha.
    if (initialQueryText?.trim()) setTerm(initialQueryText.trim());
    void provider.getInterlinearPassages().then((items) => {
      if (!active) return;
      setPassages(items);
      if (items[0]?.tokens[0]) {
        setSelectedRecord((prev) => prev ?? items[0].tokens[0]);
      }
    });

    if (initialQueryText?.trim()) {
      void provider
        .findBySurfaceOrStrong(initialQueryText.trim())
        .then((match) => {
          if (active && match) {
            setSelectedRecord(match);
            setDetailSheetOpen(true);
          }
        });
    }

    void executeSearch({
      term: initialQueryText?.trim() ?? '',
      language: idiomaInicialRef.current,
      posFilter: 'ALL',
      page: 1,
      pageSize,
    });

    return () => {
      active = false;
    };
  }, [executeSearch, initialQueryText, pageSize, provider]);

  const visiblePassages = useMemo(() => {
    if (language === 'ALL') return passages;
    return passages.filter((p) => p.language === language);
  }, [language, passages]);

  const handleLanguageChange = (nextLang: MorphologyLanguage | 'ALL') => {
    setLanguage(nextLang);
    setPosFilter('ALL');
    void executeSearch({
      term: term.trim(),
      language: nextLang,
      posFilter: 'ALL',
      page: 1,
      pageSize,
    });
  };

  const handlePosChange = (nextPos: MorphologyPosFilter) => {
    setPosFilter(nextPos);
    void executeSearch({
      term: term.trim(),
      language,
      posFilter: nextPos,
      page: 1,
      pageSize,
    });
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    void executeSearch({
      term: term.trim(),
      language,
      posFilter,
      page: 1,
      pageSize,
    });
  };

  const handleReset = () => {
    setTerm('');
    setLanguage('ALL');
    setPosFilter('ALL');
    void executeSearch({
      term: '',
      language: 'ALL',
      posFilter: 'ALL',
      page: 1,
      pageSize,
    });
  };

  const availablePosFilters = POS_FILTERS_BY_LANGUAGE[language];

  return (
    <div className={`min-w-0 ${revista ? 'space-y-5' : 'space-y-6'}`}>
      {/* Padrão revista Genealogias (22 dez 2026): barra escura,
          linha, manchete, linha e então o assunto. */}
      {revista ? (
        <SumarioRevista
          rotulo="DALET | ANÁLISE MORFOLÓGICA"
          titulo="DALET | ANÁLISE MORFOLÓGICA"
          chamada="Inspeção gramatical de formas nominais, verbais, pronominais, artigos, prefixos e sufixos no hebraico bíblico e no grego koiné, sem inferência fora das bases morfológicas tagueadas."
          itens={[
            { id: 'morfologia-busca', rotulo: 'Busca e filtros' },
            { id: 'morfologia-selecao', rotulo: 'Seleção interlinear' },
            { id: 'morfologia-ocorrencias', rotulo: 'Ocorrências tagueadas' },
          ]}
        />
      ) : null}
      {/* Controle e filtros (na página cheia, a abertura é a manchete) */}
      <section
        id={revista ? 'morfologia-busca' : undefined}
        className={`rounded-lg border border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-4 sm:p-6 ${revista ? 'scroll-mt-24' : ''}`}
      >
        <div
          className={`flex flex-wrap items-start gap-4 border-b border-[var(--dalet-border)] pb-4 ${revista ? 'justify-end' : 'justify-between'}`}
        >
          {!revista ? (
            <div className="max-w-2xl">
              <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--dalet-gold)]">
                Idiomas Originais
              </p>
              <h2 className="dalet-serif mt-1 text-2xl font-semibold text-[var(--dalet-text)]">
                Análise Morfológica
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-[var(--dalet-text-muted)]">
                Inspeção gramatical de formas nominais, verbais, pronominais,
                artigos, prefixos e sufixos no hebraico bíblico e no grego koiné,
                sem inferência heurística fora das bases morfológicas tagueadas.
              </p>
            </div>
          ) : null}

          <div className="flex items-center gap-2 text-xs text-[var(--dalet-text-muted)]">
            <Database
              className="h-3.5 w-3.5 text-[var(--dalet-olive)]"
              strokeWidth={1.75}
            />
            <span>
              {supabaseConnected
                ? 'Análise morfológica disponível'
                : 'Exemplos anotados · OSHB / MorphGNT'}
            </span>
          </div>
        </div>

        {/* Seleção de idioma */}
        <div className="mt-4 flex flex-wrap items-center gap-2">
          {(
            [
              { id: 'ALL', label: 'Hebraico & Grego' },
              { id: 'hebraico', label: 'Hebraico Bíblico (AT)' },
              { id: 'grego', label: 'Grego Koiné (NT)' },
            ] as const
          ).map((item) => {
            const active = language === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleLanguageChange(item.id)}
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

        {/* Pesquisa por palavra, lema, código morfológico ou Strong */}
        <form onSubmit={handleSubmit} className="mt-4 space-y-3">
          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--dalet-text-subtle)]"
                strokeWidth={1.75}
              />
              <input
                type="search"
                value={term}
                onChange={(e) => setTerm(e.target.value)}
                placeholder="Buscar forma original, lema, código (Vqp3ms, V-AAI-3S) ou Strong..."
                aria-label="Pesquisar análise morfológica"
                className="h-11 w-full rounded-md border border-[var(--dalet-border-strong)] bg-[var(--dalet-surface)] pl-10 pr-4 text-sm text-[var(--dalet-text)] placeholder:text-[var(--dalet-text-subtle)] focus:border-[var(--dalet-olive)] focus:outline-none"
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
                <span>Filtrar</span>
              </button>

              <button
                type="button"
                onClick={handleReset}
                className="inline-flex h-11 items-center justify-center gap-1.5 rounded-md border border-[var(--dalet-border)] bg-[var(--dalet-surface)] px-3 text-xs font-medium text-[var(--dalet-text-muted)] hover:border-[var(--dalet-border-strong)] hover:text-[var(--dalet-text)]"
              >
                <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.75} />
                <span className="hidden sm:inline">Limpar</span>
              </button>
            </div>
          </div>

          {/* Filtros de classe gramatical */}
          <div className="flex flex-wrap items-center gap-2 border-t border-[var(--dalet-border)] pt-3.5">
            <span className="mr-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--dalet-text-subtle)]">
              Categoria gramatical:
            </span>
            {availablePosFilters.map((pos) => {
              const selected = posFilter === pos.id;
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

      {/* Aviso de fonte e não-inferência */}
      {response && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[var(--dalet-border)] bg-[var(--dalet-surface)] px-4 py-3 text-xs">
          <p className="text-[var(--dalet-text-muted)]">{response.notice}</p>
          <div className="flex items-center gap-2 font-mono tabular-nums text-[var(--dalet-text-subtle)]">
            <span>{response.totalCount} token(s)</span>
            {response.fromCache && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-[var(--dalet-gold)]">Cache local</span>
              </>
            )}
          </div>
        </div>
      )}

      {/* Área principal ampla com abertura de detalhes morfológicos em Bottom Sheet */}
      <div className="space-y-6">
        <div className="space-y-6">
          {/* Seleção interlinear direta */}
          <section
            id={revista ? 'morfologia-selecao' : undefined}
            className={`rounded-lg border border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-4 sm:p-6 ${revista ? 'scroll-mt-24' : ''}`}
          >
            <div className="border-b border-[var(--dalet-border)] pb-3">
              <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[var(--dalet-gold)]">
                Seleção Interlinear Sincronizada
              </p>
              <h3 className="dalet-serif mt-0.5 text-xl font-semibold text-[var(--dalet-text)]">
                Clique em uma palavra para abrir no painel morfológico
              </h3>
            </div>

            <div className="mt-4 space-y-5">
              {visiblePassages.map((passage) => {
                const isRtl = passage.language === 'hebraico';
                return (
                  <div
                    key={passage.id}
                    className="border-b border-[var(--dalet-border)] pb-5 last:border-b-0 last:pb-0"
                  >
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <span className="text-xs font-semibold text-[var(--dalet-olive)]">
                        {passage.reference}
                      </span>
                      <span className="text-[11px] text-[var(--dalet-text-subtle)]">
                        {passage.classificationSystem}
                      </span>
                    </div>

                    <div
                      dir={isRtl ? 'rtl' : 'ltr'}
                      className="mt-3 flex flex-wrap gap-2"
                    >
                      {passage.tokens.map((token) => {
                        const isSelected = selectedRecord?.id === token.id;
                        return (
                          <button
                            key={token.id}
                            type="button"
                            onClick={() => {
                              setSelectedRecord(token);
                              setDetailSheetOpen(true);
                            }}
                            className={[
                              'flex flex-col items-center rounded-md border px-3 py-2 text-center transition-colors',
                              isSelected
                                ? 'border-[var(--dalet-olive)] bg-[var(--dalet-olive)] text-[var(--dalet-on-olive)]'
                                : 'border-[var(--dalet-border)] bg-[var(--dalet-surface-subtle)] text-[var(--dalet-text)] hover:border-[var(--dalet-border-strong)]',
                            ].join(' ')}
                          >
                            <span
                              lang={isRtl ? 'he' : 'el'}
                              className="dalet-serif text-xl font-medium"
                            >
                              {token.surfaceForm}
                            </span>
                            <span
                              className={[
                                'mt-0.5 text-[11px]',
                                isSelected
                                  ? 'text-[var(--dalet-on-olive)]/85'
                                  : 'text-[var(--dalet-text-muted)]',
                              ].join(' ')}
                            >
                              {token.portugueseGloss}
                            </span>
                            <span
                              className={[
                                'mt-0.5 font-mono text-[10px]',
                                isSelected
                                  ? 'text-[var(--dalet-on-olive)]/75'
                                  : 'text-[var(--dalet-text-subtle)]',
                              ].join(' ')}
                            >
                              {token.grammaticalCode}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Índice filtrado de tokens morfológicos */}
          <section
            id={revista ? 'morfologia-ocorrencias' : undefined}
            className={`rounded-lg border border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-4 sm:p-6 ${revista ? 'scroll-mt-24' : ''}`}
          >
            <div className="flex items-baseline justify-between gap-2 border-b border-[var(--dalet-border)] pb-3">
              <h3 className="dalet-serif text-xl font-semibold text-[var(--dalet-text)]">
                Ocorrências Tagueadas
              </h3>
              <span className="font-mono text-xs tabular-nums text-[var(--dalet-text-subtle)]">
                {response?.totalCount ?? 0} registro(s)
              </span>
            </div>

            {isLoading && (
              <div className="flex items-center justify-center py-10">
                <Loader2 className="h-5 w-5 animate-spin text-[var(--dalet-olive)]" />
              </div>
            )}

            {!isLoading && response && response.items.length === 0 && (
              <div className="py-8 text-sm text-[var(--dalet-text-muted)]">
                <p className="font-medium text-[var(--dalet-text)]">
                  Nenhuma análise encontrada para esta busca.
                </p>
                <p className="mt-1 text-xs leading-relaxed">
                  {supabaseConnected
                    ? 'Nenhum registro morfológico corresponde ao filtro aplicado.'
                    : 'Sem a análise completa, nada é inferido automaticamente. Use os exemplos acima ou limpe o filtro.'}
                </p>
              </div>
            )}

            {!isLoading && response && response.items.length > 0 && (
              <ul className="divide-y divide-[var(--dalet-border)]">
                {response.items.map((item) => {
                  const active = selectedRecord?.id === item.id;
                  const isHeb = item.language === 'hebraico';
                  return (
                    <li key={item.id} className="py-3 first:pt-2 last:pb-0">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedRecord(item);
                          setDetailSheetOpen(true);
                        }}
                        className="group flex w-full items-center justify-between gap-3 text-left"
                      >
                        <div>
                          <div className="flex flex-wrap items-baseline gap-2.5">
                            <span
                              dir={isHeb ? 'rtl' : 'ltr'}
                              lang={isHeb ? 'he' : 'el'}
                              className={[
                                'dalet-serif text-xl font-semibold',
                                active
                                  ? 'text-[var(--dalet-olive)]'
                                  : 'text-[var(--dalet-text)] group-hover:text-[var(--dalet-olive)]',
                              ].join(' ')}
                            >
                              {item.surfaceForm}
                            </span>
                            <span className="text-xs italic text-[var(--dalet-text-muted)]">
                              ({item.transliteration})
                            </span>
                            <span className="font-mono text-[11px] text-[var(--dalet-text-subtle)]">
                              {item.reference}
                            </span>
                          </div>
                          <p className="mt-0.5 text-xs text-[var(--dalet-text-muted)]">
                            {item.grammaticalIdentification}
                          </p>
                        </div>

                        <span className="shrink-0 font-mono text-xs text-[var(--dalet-olive)]">
                          {item.grammaticalCode}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}

            {!isLoading && response && response.totalPages > 1 && (
              <div className="mt-4 flex items-center justify-between border-t border-[var(--dalet-border)] pt-3 text-xs">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() =>
                    void executeSearch({
                      term: term.trim(),
                      language,
                      posFilter,
                      page: page - 1,
                      pageSize,
                    })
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
                    void executeSearch({
                      term: term.trim(),
                      language,
                      posFilter,
                      page: page + 1,
                      pageSize,
                    })
                  }
                  className="rounded-md border border-[var(--dalet-border)] px-3 py-1.5 font-medium text-[var(--dalet-text)] disabled:opacity-40"
                >
                  Próxima
                </button>
              </div>
            )}
          </section>
        </div>

        <DaletBottomSheet
          isOpen={detailSheetOpen && Boolean(selectedRecord)}
          onClose={() => setDetailSheetOpen(false)}
          size="lg"
          subtitle={
            selectedRecord
              ? `${selectedRecord.reference} · ${selectedRecord.grammaticalCode}`
              : undefined
          }
          title={
            selectedRecord
              ? `${selectedRecord.surfaceForm} (${selectedRecord.transliteration})`
              : 'Análise Morfológica'
          }
          ariaLabel="Painel de análise morfológica"
          contentClassName="p-4 sm:p-5"
        >
          <MorphologicalWordPanel
            record={selectedRecord}
            hostBridge={hostBridge}
          />
        </DaletBottomSheet>
      </div>
    </div>
  );
}
