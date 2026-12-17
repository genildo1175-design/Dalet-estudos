import { abrirVersiculo } from '../core/destinos';
import {
  booleanValue,
  loadPersistedValue,
  persistValue,
} from '../core/usePersistedState';
import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { AdvancedSearchResultsPreview } from '../components/AdvancedSearchResultsPreview';
import { SearchHistoryPanel } from '../components/SearchHistoryPanel';
import { BIBLICAL_BOOKS } from '../data/biblicalBooks';
import {
  DEFAULT_SEARCH_FILTERS,
  SEARCH_TOOLS,
  SEARCH_TRANSLATION_SLOTS,
  executeAdvancedSearch,
  getLayoutSpecimenResults,
  isSupabaseSearchConfigured,
  parseBibleReference,
  type AdvancedSearchFilters,
  type AdvancedSearchResponse,
  type AdvancedSearchResultItem,
  type OriginalLanguageFilter,
  type SearchHistoryEntry,
  type SearchToolId,
} from '../services/advancedSearchService';
import { readStudyHandoffForModule } from '../services/studyContextBridge';
import type { DaletModuleProps } from '../types/navigation';
import { DaletBottomSheet, DaletButton, DaletIcon, DaletSearchInput, EmptyState } from '../ui';

const PAGE_SIZE = 10;

function summarizeFilters(filters: AdvancedSearchFilters): string {
  const parts: string[] = [];
  if (filters.testament === 'AT') parts.push('Antigo Testamento');
  else if (filters.testament === 'NT') parts.push('Novo Testamento');
  else parts.push('Todos os testamentos');

  if (filters.bookId !== 'ALL') {
    const book = BIBLICAL_BOOKS.find((b) => b.id === filters.bookId);
    if (book) parts.push(book.name);
  }
  if (filters.originalLanguage !== 'ALL') {
    parts.push(`Idioma: ${filters.originalLanguage}`);
  }
  if (filters.exactMatch) parts.push('Correspondência exata');
  if (filters.includeRelated) parts.push('Ocorrências relacionadas');
  return parts.join(' · ');
}

export default function PesquisaAvancadaModule({
  selectedTool,
  onSelectTool,
  onNavigateModule,
  initialDestino,
  destinoRequestNonce,
}: DaletModuleProps) {
  const [selectedToolId, setSelectedToolId] = useState<SearchToolId>('palavra');
  const [query, setQuery] = useState('');
  // Só os dois interruptores são lembrados; livro/testamento e os
  // demais filtros continuam só da sessão. Destino da busca e
  // histórico trocam os filtros na hora sem apagar a escolha.
  const [filters, setFilters] = useState<AdvancedSearchFilters>(() => ({
    ...DEFAULT_SEARCH_FILTERS,
    exactMatch: loadPersistedValue(
      'dalet-pesquisa-exata-v1',
      DEFAULT_SEARCH_FILTERS.exactMatch,
      booleanValue,
    ),
    includeRelated: loadPersistedValue(
      'dalet-pesquisa-relacionadas-v1',
      DEFAULT_SEARCH_FILTERS.includeRelated,
      booleanValue,
    ),
  }));
  const [lastResponse, setLastResponse] = useState<AdvancedSearchResponse | null>(null);
  const [showLayoutSpecimen, setShowLayoutSpecimen] = useState<boolean>(true);
  const [specimenPage, setSpecimenPage] = useState<number>(1);
  const [history, setHistory] = useState<SearchHistoryEntry[]>([]);
  const [inspectedItem, setInspectedItem] =
    useState<AdvancedSearchResultItem | null>(null);

  useEffect(() => {
    const handoff = readStudyHandoffForModule('pesquisa-avancada', selectedTool);
    if (handoff?.selectedTerm) {
      setQuery(handoff.selectedTerm);
    }
  }, [selectedTool]);

  const activeTool =
    SEARCH_TOOLS.find((item) => item.id === selectedToolId) ?? SEARCH_TOOLS[0];

  const availableBooks = useMemo(() => {
    if (filters.testament === 'ALL') return BIBLICAL_BOOKS;
    return BIBLICAL_BOOKS.filter((b) => b.testament === filters.testament);
  }, [filters.testament]);

  const specimenData = useMemo(
    () => getLayoutSpecimenResults(query, selectedToolId, specimenPage),
    [query, selectedToolId, specimenPage],
  );

  const supabaseConnected = isSupabaseSearchConfigured();

  const handleTestamentFilter = (testament: 'ALL' | 'AT' | 'NT') => {
    setFilters((prev) => {
      const currentBook = BIBLICAL_BOOKS.find((b) => b.id === prev.bookId);
      const keepBook =
        testament === 'ALL' ||
        prev.bookId === 'ALL' ||
        currentBook?.testament === testament;
      return {
        ...prev,
        testament,
        bookId: keepBook ? prev.bookId : 'ALL',
      };
    });
  };

  const executarBusca = async (
    termoBruto: string,
    ferramenta: SearchToolId,
    filtros: AdvancedSearchFilters,
  ) => {
    const trimmed = termoBruto.trim();
    if (!trimmed) return;

    const response = await executeAdvancedSearch({
      query: trimmed,
      tool: ferramenta,
      filters: filtros,
      page: 1,
      pageSize: PAGE_SIZE,
    });

    setLastResponse(response);
    setSpecimenPage(1);

    const now = new Date();
    const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(
      now.getMinutes(),
    ).padStart(2, '0')}`;

    const rotuloFerramenta =
      SEARCH_TOOLS.find((item) => item.id === ferramenta)?.label ??
      activeTool.label;
    const entry: SearchHistoryEntry = {
      id: `hist-${Date.now()}`,
      query: trimmed,
      tool: ferramenta,
      toolLabel: rotuloFerramenta,
      filters: { ...filtros },
      filterSummary: summarizeFilters(filtros),
      timestampLabel: timeStr,
    };

    setHistory((prev) => [entry, ...prev].slice(0, 8));
  };

  const handleSubmitSearch = async (event: FormEvent) => {
    event.preventDefault();
    await executarBusca(query, selectedToolId, filters);
  };

  // Busca universal: `q:<termo>` preenche a consulta e já executa,
  // sem redigitar. Código Strong e referência são reconhecidos como
  // no Descobrir; o resto vai por palavra (sem espaço) ou expressão.
  useEffect(() => {
    if (initialDestino?.tipo !== 'busca') return;
    const termo = initialDestino.termo.trim();
    if (!termo) return;
    let ferramenta: SearchToolId;
    if (/^[HG]\d+$/i.test(termo)) {
      ferramenta = 'numero-strong';
    } else {
      const referencia = parseBibleReference(termo);
      if (referencia && referencia.chapter !== null && referencia.verse !== null && !referencia.rest) {
        ferramenta = 'versiculo';
      } else if (referencia && referencia.chapter !== null && !referencia.rest) {
        ferramenta = 'capitulo';
      } else {
        ferramenta = /\s/.test(termo) ? 'expressao' : 'palavra';
      }
    }
    setSelectedToolId(ferramenta);
    setQuery(termo);
    setFilters(DEFAULT_SEARCH_FILTERS);
    void executarBusca(termo, ferramenta, DEFAULT_SEARCH_FILTERS);
    // executarBusca só usa setters e o serviço de busca.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialDestino, destinoRequestNonce]);

  // "Abrir no Leitor" direto no cartão abre o versículo clicado
  // (defeito conhecido: antes abria o Leitor sem o versículo).
  const abrirItemNoLeitor = (item: AdvancedSearchResultItem) => {
    const parsed = parseBibleReference(item.reference);
    if (parsed && parsed.chapter !== null) {
      onNavigateModule(
        'leitura-biblica',
        abrirVersiculo(parsed.bookId, parsed.chapter, parsed.verse ?? item.verse ?? undefined),
      );
    } else {
      onNavigateModule('leitura-biblica');
    }
  };

  const handleApplyHistoryEntry = (entry: SearchHistoryEntry) => {
    setSelectedToolId(entry.tool);
    setQuery(entry.query);
    setFilters(entry.filters);
  };

  const handleRealPageChange = async (page: number) => {
    if (!lastResponse || lastResponse.status !== 'ready') return;
    const response = await executeAdvancedSearch({
      ...lastResponse.payload,
      page,
    });
    setLastResponse(response);
  };

  const showingRealResults = lastResponse?.status === 'ready';

  const handleInspectResultContext = (item: AdvancedSearchResultItem) => {
    setInspectedItem(item);
    onSelectTool({
      id: item.id,
      code: item.strongCode ?? 'PESQUISA',
      title: item.reference,
      category: `${activeTool.label} · ${item.originalLanguage}`,
      summary: item.text,
      availabilityLabel: 'Acesso ao contexto',
      iconName: activeTool.iconName,
      targetModuleId: 'leitura-biblica',
      contextNotes: [
        `Ferramenta ativa: ${activeTool.label}.`,
        `Palavra destacada: "${item.highlightedTerm}".`,
        `Filtros preparados: ${summarizeFilters(filters)}.`,
        'Este contexto será alimentado diretamente pelo registro retornado do Supabase.',
      ],
    });
  };

  const handleResetFilters = () => {
    setFilters(DEFAULT_SEARCH_FILTERS);
    persistValue('dalet-pesquisa-exata-v1', DEFAULT_SEARCH_FILTERS.exactMatch);
    persistValue(
      'dalet-pesquisa-relacionadas-v1',
      DEFAULT_SEARCH_FILTERS.includeRelated,
    );
  };

  return (
    <div className="@container min-w-0 space-y-7">
      {/* Cabeçalho da Pesquisa Avançada */}
      <header className="rounded-lg bg-[var(--dalet-surface)] border border-[var(--dalet-border)] p-4 @[640px]:p-8 space-y-5">
        <div className="flex min-w-0 flex-col gap-3 @[760px]:flex-row @[760px]:items-end @[760px]:justify-between">
          <div className="max-w-2xl space-y-2">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs font-medium text-[var(--dalet-gold-700)]">
              <span>PESQUISA AVANÇADA</span>
              <span aria-hidden="true">·</span>
              <span>
                {supabaseConnected
                  ? 'Supabase configurado'
                  : 'Integração Supabase preparada (sem banco conectado)'}
              </span>
            </div>

            <h2 className="font-dalet-display text-3xl @[640px]:text-4xl font-semibold text-[var(--dalet-olive-950)]">
              Instrumento de investigação textual
            </h2>

            <p className="text-sm sm:text-[15px] leading-relaxed text-[var(--dalet-ink-muted)]">
              Combine dez modos de pesquisa e filtros estruturais. Com o Supabase conectado, os resultados vêm da base bíblica real; sem base para um modo (tema), o sistema informa e não simula resultados. Referências cruzadas vêm da base OpenBible.info (CC BY 4.0).
            </p>
          </div>
        </div>

        {/* 10 Ferramentas de Pesquisa */}
        <div className="space-y-2.5 pt-2 border-t border-[var(--dalet-border)]">
          <p className="text-xs font-medium text-[var(--dalet-olive-900)]">
            Modo de pesquisa
          </p>

          <div
            role="tablist"
            aria-label="Ferramentas de pesquisa avançada"
            className="grid grid-cols-2 @[560px]:grid-cols-3 @[900px]:grid-cols-5 gap-2"
          >
            {SEARCH_TOOLS.map((tool) => {
              const active = tool.id === selectedToolId;
              return (
                <button
                  key={tool.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedToolId(tool.id)}
                  className={`min-h-[40px] flex items-center gap-2 rounded-md border px-3 py-2 text-left text-xs font-medium transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)] ${
                    active
                      ? 'bg-[var(--dalet-olive-900)] border-[var(--dalet-olive-900)] text-[var(--dalet-ivory)]'
                      : 'bg-[var(--dalet-ivory)]/70 border-[var(--dalet-border)] text-[var(--dalet-ink)] hover:border-[var(--dalet-olive-700)]'
                  }`}
                >
                  <DaletIcon
                    name={tool.iconName}
                    size={15}
                    className={
                      active ? 'text-[var(--dalet-gold-300)]' : 'text-[var(--dalet-olive-700)]'
                    }
                  />
                  <span className="truncate">{tool.label}</span>
                </button>
              );
            })}
          </div>

          <p className="text-xs text-[var(--dalet-ink-muted)]">
            {activeTool.description}
          </p>
        </div>

        {/* Formulário de busca + Filtros */}
        <form onSubmit={handleSubmitSearch} className="space-y-5 pt-2">
          <div className="flex flex-col gap-3 @[560px]:flex-row @[560px]:items-center">
            <DaletSearchInput
              value={query}
              onChange={setQuery}
              placeholder={activeTool.placeholder}
              aria-label={`Campo de pesquisa: ${activeTool.label}`}
              containerClassName="flex-1"
            />
            <DaletButton
              type="submit"
              variant="primary"
              size="lg"
              disabled={!query.trim()}
              leadingIcon={<DaletIcon name="search" size={16} />}
            >
              Pesquisar
            </DaletButton>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--dalet-ink-subtle)]">
            <span>Exemplo para testar estrutura:</span>
            <button
              type="button"
              onClick={() => setQuery(activeTool.exampleHint)}
              className="font-medium text-[var(--dalet-olive-800)] hover:text-[var(--dalet-gold-700)] hover:underline cursor-pointer"
            >
              {activeTool.exampleHint}
            </button>
          </div>

          {/* 7 Filtros combinados */}
          <div className="pt-4 border-t border-[var(--dalet-border)] space-y-4">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-semibold tracking-[0.04em] text-[var(--dalet-olive-900)]">
                Filtros de pesquisa
              </p>
              <button
                type="button"
                onClick={handleResetFilters}
                className="text-xs text-[var(--dalet-ink-subtle)] hover:text-[var(--dalet-ink)] cursor-pointer"
              >
                Restaurar padrões
              </button>
            </div>

            <div className="grid grid-cols-1 @[640px]:grid-cols-2 @[1100px]:grid-cols-4 gap-3.5">
              {/* Filtro Antigo / Novo Testamento */}
              <div className="space-y-1.5">
                <span className="block text-xs text-[var(--dalet-ink-muted)]">
                  Testamento
                </span>
                <div
                  role="group"
                  aria-label="Filtrar por testamento"
                  className="grid grid-cols-3 gap-1 rounded-md bg-[var(--dalet-ivory)] border border-[var(--dalet-border)] p-1"
                >
                  {[
                    { id: 'ALL' as const, label: 'Todos' },
                    { id: 'AT' as const, label: 'AT' },
                    { id: 'NT' as const, label: 'NT' },
                  ].map((tab) => {
                    const active = filters.testament === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => handleTestamentFilter(tab.id)}
                        aria-pressed={active}
                        className={`py-1.5 rounded text-xs font-medium transition-colors cursor-pointer ${
                          active
                            ? 'bg-[var(--dalet-olive-900)] text-[var(--dalet-ivory)]'
                            : 'text-[var(--dalet-ink-muted)] hover:text-[var(--dalet-ink)]'
                        }`}
                      >
                        {tab.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Filtro Livro específico */}
              <label className="space-y-1.5 block">
                <span className="block text-xs text-[var(--dalet-ink-muted)]">
                  Livro específico
                </span>
                <select
                  value={filters.bookId}
                  onChange={(e) =>
                    setFilters((prev) => ({ ...prev, bookId: e.target.value }))
                  }
                  className="w-full min-h-[38px] rounded-md bg-[var(--dalet-surface)] border border-[var(--dalet-border-strong)] px-3 text-xs font-medium text-[var(--dalet-ink)] focus:outline-none focus:border-[var(--dalet-olive-700)]"
                >
                  <option value="ALL">
                    Todos os livros ({availableBooks.length})
                  </option>
                  {availableBooks.map((book) => (
                    <option key={book.id} value={book.id}>
                      {book.name}
                    </option>
                  ))}
                </select>
              </label>

              {/* Filtro Idioma original */}
              <label className="space-y-1.5 block">
                <span className="block text-xs text-[var(--dalet-ink-muted)]">
                  Idioma original
                </span>
                <select
                  value={filters.originalLanguage}
                  onChange={(e) =>
                    setFilters((prev) => ({
                      ...prev,
                      originalLanguage: e.target.value as OriginalLanguageFilter,
                    }))
                  }
                  className="w-full min-h-[38px] rounded-md bg-[var(--dalet-surface)] border border-[var(--dalet-border-strong)] px-3 text-xs font-medium text-[var(--dalet-ink)] focus:outline-none focus:border-[var(--dalet-olive-700)]"
                >
                  <option value="ALL">Todos os idiomas</option>
                  <option value="hebraico">Hebraico</option>
                  <option value="grego">Grego</option>
                  <option value="aramaico">Aramaico</option>
                </select>
              </label>

              {/* Filtro Tradução */}
              <label className="space-y-1.5 block">
                <span className="block text-xs text-[var(--dalet-ink-muted)]">
                  Tradução / Edição
                </span>
                <select
                  value={filters.translationId}
                  onChange={(e) =>
                    setFilters((prev) => ({ ...prev, translationId: e.target.value }))
                  }
                  className="w-full min-h-[38px] rounded-md bg-[var(--dalet-surface)] border border-[var(--dalet-border-strong)] px-3 text-xs font-medium text-[var(--dalet-ink)] focus:outline-none focus:border-[var(--dalet-olive-700)]"
                >
                  {SEARCH_TRANSLATION_SLOTS.map((slot) => (
                    <option key={slot.id} value={slot.id}>
                      {slot.label}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            {/* Opções booleanas: Correspondência exata e Ocorrências relacionadas */}
            <div className="flex flex-wrap items-center gap-5 pt-1">
              <label className="inline-flex items-center gap-2 text-xs font-medium text-[var(--dalet-ink)] cursor-pointer">
                <input
                  type="checkbox"
                  checked={filters.exactMatch}
                  onChange={(e) => {
                    persistValue('dalet-pesquisa-exata-v1', e.target.checked);
                    setFilters((prev) => ({
                      ...prev,
                      exactMatch: e.target.checked,
                    }));
                  }}
                  className="h-4 w-4 rounded border-[var(--dalet-border-strong)] accent-[var(--dalet-olive-900)]"
                />
                <span>Correspondência exata</span>
              </label>

              <label className="inline-flex items-center gap-2 text-xs font-medium text-[var(--dalet-ink)] cursor-pointer">
                <input
                  type="checkbox"
                  checked={filters.includeRelated}
                  onChange={(e) => {
                    persistValue(
                      'dalet-pesquisa-relacionadas-v1',
                      e.target.checked,
                    );
                    setFilters((prev) => ({
                      ...prev,
                      includeRelated: e.target.checked,
                    }));
                  }}
                  className="h-4 w-4 rounded border-[var(--dalet-border-strong)] accent-[var(--dalet-olive-900)]"
                />
                <span>Ocorrências relacionadas</span>
              </label>
            </div>
          </div>
        </form>
      </header>

      {/* Estado transparente da execução preparada para Supabase */}
      {lastResponse && (
        <section
          aria-live="polite"
          className="rounded-lg bg-[var(--dalet-surface)] border border-[var(--dalet-gold-300)] p-5 sm:p-6 space-y-3"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-semibold text-[var(--dalet-gold-700)]">
              {lastResponse.status === 'ready'
                ? 'Consulta real · Supabase'
                : lastResponse.status === 'error'
                  ? 'Consulta com erro · Supabase'
                  : 'Adaptador Supabase · Consulta real não executada'}
            </span>
            <span className="font-dalet-mono text-xs text-[var(--dalet-ink-subtle)]">
              Modo: {activeTool.label}
            </span>
          </div>

          <p className="text-sm leading-relaxed text-[var(--dalet-ink)]">
            {lastResponse.message}
          </p>

          <div className="rounded-md bg-[var(--dalet-ivory)] border border-[var(--dalet-border)] px-3.5 py-2.5 text-xs text-[var(--dalet-ink-muted)] font-dalet-mono break-words">
            termo=&quot;{lastResponse.payload.query}&quot; · ferramenta={lastResponse.payload.tool} · filtros=({summarizeFilters(lastResponse.payload.filters)})
          </div>
        </section>
      )}

      {/* Resultados (modelo visual estrutural) + Histórico de pesquisas */}
      <div className="grid grid-cols-1 @[900px]:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] gap-6 items-start">
        <section aria-labelledby="results-section-heading" className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3
                id="results-section-heading"
                className="font-dalet-display text-2xl font-semibold text-[var(--dalet-olive-950)]"
              >
                {showingRealResults ? 'Resultados' : 'Estrutura dos resultados'}
              </h3>
              <p className="text-xs text-[var(--dalet-ink-muted)]">
                {showingRealResults
                  ? 'Cartões com referência bíblica, texto real do Supabase, destaque da palavra, acesso ao contexto e paginação.'
                  : 'Cartões com referência bíblica, texto, destaque da palavra, acesso ao contexto e paginação.'}
              </p>
            </div>

            <DaletButton
              variant="subtle"
              size="sm"
              onClick={() => setShowLayoutSpecimen((prev) => !prev)}
            >
              {showLayoutSpecimen ? 'Ocultar modelo visual' : 'Exibir modelo visual'}
            </DaletButton>
          </div>

          {showingRealResults && lastResponse ? (
            <AdvancedSearchResultsPreview
              items={lastResponse.items}
              page={lastResponse.payload.page}
              totalPages={lastResponse.totalPages}
              totalCount={lastResponse.totalCount}
              isSpecimen={false}
              onPageChange={handleRealPageChange}
              onInspectContext={handleInspectResultContext}
              onOpenReader={abrirItemNoLeitor}
            />
          ) : showLayoutSpecimen ? (
            <AdvancedSearchResultsPreview
              items={specimenData.items}
              page={specimenPage}
              totalPages={specimenData.totalPages}
              totalCount={specimenData.totalCount}
              onPageChange={setSpecimenPage}
              onInspectContext={handleInspectResultContext}
              onOpenReader={abrirItemNoLeitor}
            />
          ) : (
            <EmptyState
              title="Aguardando conexão com Supabase"
              description="Nenhuma consulta simulada está sendo exibida. Conecte a base bíblica no Supabase ou reative o modelo visual para inspecionar o layout dos resultados."
              actionLabel="Exibir modelo visual"
              onAction={() => setShowLayoutSpecimen(true)}
            />
          )}
        </section>

        <SearchHistoryPanel
          history={history}
          onApplyHistoryEntry={handleApplyHistoryEntry}
          onClearHistory={() => setHistory([])}
        />
      </div>

      {/* Bottom Sheet de contexto completo do resultado */}
      <DaletBottomSheet
        isOpen={Boolean(inspectedItem)}
        onClose={() => setInspectedItem(null)}
        size="md"
        subtitle={
          inspectedItem
            ? `${activeTool.label} · ${inspectedItem.originalLanguage}${inspectedItem.strongCode ? ` · ${inspectedItem.strongCode}` : ''}`
            : undefined
        }
        title={inspectedItem?.reference ?? 'Contexto da Passagem'}
        ariaLabel="Contexto completo da ocorrência bíblica"
        contentClassName="p-4 sm:p-5 space-y-4"
        footer={
          inspectedItem && (
            <div className="flex flex-wrap items-center justify-end gap-2">
              {inspectedItem.strongCode && (
                <DaletButton
                  variant="secondary"
                  size="sm"
                  leadingIcon={<DaletIcon name="book-marked" size={14} />}
                  onClick={() => {
                    onSelectTool({
                      id: `search-strong-${inspectedItem.id}`,
                      code: inspectedItem.strongCode ?? 'STRONG',
                      title: `${inspectedItem.strongCode} · ${inspectedItem.highlightedTerm}`,
                      category: 'Dicionário Strong',
                      summary: `Consulta aberta a partir de ${inspectedItem.reference}.`,
                      availabilityLabel: 'Pesquisa Avançada',
                      iconName: 'book-marked',
                      targetModuleId: 'dicionario-strong',
                      contextNotes: [`Passagem: ${inspectedItem.reference}`],
                    });
                    setInspectedItem(null);
                    onNavigateModule('dicionario-strong');
                  }}
                >
                  Abrir {inspectedItem.strongCode}
                </DaletButton>
              )}
              <DaletButton
                variant="primary"
                size="sm"
                leadingIcon={<DaletIcon name="book" size={14} />}
                onClick={() => {
                  const item = inspectedItem;
                  setInspectedItem(null);
                  abrirItemNoLeitor(item);
                }}
              >
                Abrir no Leitor Bíblico
              </DaletButton>
            </div>
          )
        }
      >
        {inspectedItem && (
          <div className="space-y-4">
            <blockquote className="rounded-lg border border-[var(--dalet-border)] bg-[var(--dalet-ivory)]/75 p-4 font-serif text-base leading-relaxed text-[var(--dalet-ink)]">
              {inspectedItem.text}
            </blockquote>

            <div className="grid grid-cols-1 @[560px]:grid-cols-2 gap-3 text-xs">
              <div className="rounded-md border border-[var(--dalet-border)] bg-[var(--dalet-surface-subtle)] p-3 space-y-1">
                <p className="font-semibold text-[var(--dalet-gold-700)]">
                  Termo destacado
                </p>
                <p className="font-medium text-[var(--dalet-olive-950)]">
                  &ldquo;{inspectedItem.highlightedTerm}&rdquo;
                </p>
              </div>

              <div className="rounded-md border border-[var(--dalet-border)] bg-[var(--dalet-surface-subtle)] p-3 space-y-1">
                <p className="font-semibold text-[var(--dalet-olive-900)]">
                  Filtros ativos
                </p>
                <p className="text-[var(--dalet-ink-muted)]">
                  {summarizeFilters(filters)}
                </p>
              </div>
            </div>
          </div>
        )}
      </DaletBottomSheet>
    </div>
  );
}
