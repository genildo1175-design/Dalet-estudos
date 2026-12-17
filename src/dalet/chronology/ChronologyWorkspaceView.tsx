import { useEffect, useRef, useState } from 'react';
import type { DaletDestino } from '../core/destinos';
import { oneOf, usePersistedState } from '../core/usePersistedState';
import {
  AlertTriangle,
  ArrowLeftRight,
  Clock,
  Columns,
  GitCompare,
  Rows,
  Search,
  User,
} from 'lucide-react';
import { DaletBottomSheet } from '../ui/DaletBottomSheet';
import { CHRONOLOGY_EVENTS } from './chronologyData';
import { ChronologyComparisonPanel } from './ChronologyComparisonPanel';
import type {
  ChronologyDataProvider,
  ChronologyDatasetSlice,
  ChronologyEraId,
  ChronologyEventRecord,
  ChronologyHostBridge,
  ChronologyTestamentScope,
} from './contracts';

interface ChronologyWorkspaceViewProps {
  provider: ChronologyDataProvider;
  hostBridge: ChronologyHostBridge;
  /** Pedido da busca universal: abrir o item exato (ver buscaTipos.ts). */
  initialDestino?: DaletDestino | null;
  destinoRequestNonce?: number;
}

const TESTAMENT_TABS: Array<{ id: ChronologyTestamentScope; label: string }> = [
  { id: 'todos', label: 'Toda a Linha Histórica' },
  { id: 'AT', label: 'Antigo Testamento' },
  { id: 'INTER', label: 'Intertestamentário' },
  { id: 'NT', label: 'Novo Testamento' },
];

const ERA_OPTIONS: Array<{ id: ChronologyEraId; label: string }> = [
  { id: 'todas', label: 'Todos os períodos' },
  { id: 'criacao_patriarcal', label: 'Criação' },
  { id: 'diluvio', label: 'Dilúvio' },
  { id: 'patriarcas', label: 'Patriarcas' },
  { id: 'exodo', label: 'Êxodo' },
  { id: 'juizes', label: 'Juízes' },
  { id: 'monarquia_unida', label: 'Monarquia Unida' },
  { id: 'divisao_reinos', label: 'Divisão dos Reinos' },
  { id: 'exilio_babilonico', label: 'Exílio Babilônico' },
  { id: 'retorno_exilio', label: 'Retorno do Exílio' },
  { id: 'intertestamentario', label: 'Intertestamentário' },
  { id: 'nascimento_jesus', label: 'Nascimento de Jesus' },
  { id: 'ministerio_jesus', label: 'Ministério de Jesus' },
  { id: 'igreja_primitiva', label: 'Igreja Primitiva' },
  { id: 'viagens_paulo', label: 'Viagens de Paulo' },
];

export function ChronologyWorkspaceView({
  provider,
  hostBridge,
  initialDestino,
  destinoRequestNonce,
}: ChronologyWorkspaceViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [testament, setTestament] = useState<ChronologyTestamentScope>('todos');
  const [eraId, setEraId] = useState<ChronologyEraId>('todas');
  const [characterFilter, setCharacterFilter] = useState<string>('todos');
  const [onlyDivergent, setOnlyDivergent] = useState(false);
  const [layoutMode, setLayoutMode] = usePersistedState<
    'vertical' | 'horizontal' | 'comparacao'
  >(
    'dalet-cronologia-vista-v1',
    'vertical',
    oneOf(['vertical', 'horizontal', 'comparacao']),
  );

  const [dataset, setDataset] = useState<ChronologyDatasetSlice>({
    events: CHRONOLOGY_EVENTS,
    availableCharacters: [],
    supabaseConnected: false,
    notice: '',
  });
  const [isLoading, setIsLoading] = useState(true);
  const [selectedEvent, setSelectedEvent] = useState<ChronologyEventRecord | null>(
    () => CHRONOLOGY_EVENTS.find((e) => e.id === 'cro-divided-kingdom') ?? CHRONOLOGY_EVENTS[0] ?? null,
  );
  const [eventSheetOpen, setEventSheetOpen] = useState(false);
  // Alvo da busca universal: a recarga não pode substituí-lo.
  const buscaAlvoRef = useRef<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setIsLoading(true);

    provider
      .loadChronology({
        searchQuery,
        testament,
        eraId,
        characterFilter,
        onlyDivergent,
      })
      .then((slice) => {
        if (cancelled) return;
        setDataset(slice);
        setIsLoading(false);
        setSelectedEvent((prev) => {
          if (prev && prev.id === buscaAlvoRef.current) return prev;
          if (slice.events.length === 0) return prev;
          if (prev && slice.events.some((ev) => ev.id === prev.id)) return prev;
          return slice.events[0];
        });
      });

    return () => {
      cancelled = true;
    };
  }, [characterFilter, eraId, onlyDivergent, provider, searchQuery, testament]);

  // Busca universal: `evento:<id>` seleciona o marco e abre a ficha.
  useEffect(() => {
    if (initialDestino?.tipo !== 'evento') return;
    const id = initialDestino.id;
    const alvo = CHRONOLOGY_EVENTS.find((event) => event.id === id);
    if (!alvo) return;
    buscaAlvoRef.current = id;
    setSearchQuery('');
    setTestament('todos');
    setEraId('todas');
    setCharacterFilter('todos');
    setOnlyDivergent(false);
    setSelectedEvent(alvo);
    setEventSheetOpen(true);
  }, [initialDestino, destinoRequestNonce]);

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {/* Cabeçalho */}
      <header className="bg-white dark:bg-[#1D2320] border border-[#E6E4DC] dark:border-[#323B36] rounded-xl p-5 sm:p-6 shadow-sm space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-[0.16em] text-[#A6843E] dark:text-[#DFB85C]">
              <Clock className="w-3.5 h-3.5" />
              <span>INS-08 · História & Sincronismos Bíblicos</span>
            </div>
            <h1 className="font-serif text-3xl sm:text-4xl text-[#1D2618] dark:text-[#F0EDE4] tracking-tight text-balance">
              Cronologia Bíblica
            </h1>
            <p className="text-sm text-[#5C6458] dark:text-[#B5BDB6] max-w-3xl leading-relaxed">
              Explore os períodos do Antigo e Novo Testamento em linha do tempo horizontal
              ou vertical, compare propostas cronológicas divergentes e examine sincronismos
              com fontes extrabíblicas sem tratar datas debatidas como certezas absolutas.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
            <div className="relative w-full sm:w-72">
              <Search className="w-4 h-4 text-[#6B7267] dark:text-[#9AA39C] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar acontecimento, rei ou era..."
                aria-label="Pesquisar acontecimento ou personagem na cronologia"
                className="w-full pl-9 pr-3 py-2 text-sm bg-[#FAFAF7] dark:bg-[#161B18] border border-[#D8D4C8] dark:border-[#424E47] rounded-lg text-[#1D2618] dark:text-[#F0EDE4] placeholder:text-[#7B8276] dark:placeholder:text-[#8A948D] focus:outline-none focus:border-[#2C3B24] dark:focus:border-[#6BC2B2] focus:bg-white dark:focus:bg-[#1D2320]"
              />
            </div>

            <div className="inline-flex rounded-lg border border-[#D8D4C8] dark:border-[#3B453F] bg-[#FAFAF7] dark:bg-[#242B27] p-1 shrink-0">
              <button
                type="button"
                onClick={() => setLayoutMode('vertical')}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors ${
                  layoutMode === 'vertical'
                    ? 'bg-[#2C3B24] dark:bg-[#6BC2B2] text-[#F5F5F0] dark:text-[#131715]'
                    : 'text-[#5C6458] dark:text-[#B5BDB6] hover:text-[#1D2618] dark:hover:text-[#F0EDE4]'
                }`}
              >
                <Rows className="w-3.5 h-3.5" />
                Vertical
              </button>
              <button
                type="button"
                onClick={() => setLayoutMode('horizontal')}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors ${
                  layoutMode === 'horizontal'
                    ? 'bg-[#2C3B24] dark:bg-[#6BC2B2] text-[#F5F5F0] dark:text-[#131715]'
                    : 'text-[#5C6458] dark:text-[#B5BDB6] hover:text-[#1D2618] dark:hover:text-[#F0EDE4]'
                }`}
              >
                <Columns className="w-3.5 h-3.5" />
                Horizontal
              </button>
              <button
                type="button"
                onClick={() => setLayoutMode('comparacao')}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors ${
                  layoutMode === 'comparacao'
                    ? 'bg-[#2C3B24] dark:bg-[#6BC2B2] text-[#F5F5F0] dark:text-[#131715]'
                    : 'text-[#5C6458] dark:text-[#B5BDB6] hover:text-[#1D2618] dark:hover:text-[#F0EDE4]'
                }`}
              >
                <GitCompare className="w-3.5 h-3.5" />
                Comparar
              </button>
            </div>
          </div>
        </div>

        {/* Filtros de testamento, personagem e divergências */}
        <div className="pt-3 border-t border-[#E6E4DC] dark:border-[#323B36] flex flex-col xl:flex-row xl:items-center xl:justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {TESTAMENT_TABS.map((tab) => {
              const active = testament === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setTestament(tab.id)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-[#2C3B24] dark:bg-[#6BC2B2] text-[#F5F5F0] dark:text-[#131715] border-[#2C3B24] dark:border-[#6BC2B2]'
                      : 'bg-[#FAFAF7] dark:bg-[#242B27] text-[#5C6458] dark:text-[#B5BDB6] border-[#E0DDD3] dark:border-[#3B453F] hover:border-[#2C3B24]/40 dark:hover:border-[#6BC2B2]/60'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="inline-flex items-center gap-1.5 text-xs">
              <User className="w-3.5 h-3.5 text-[#A6843E] dark:text-[#DFB85C]" />
              <select
                value={characterFilter}
                onChange={(e) => setCharacterFilter(e.target.value)}
                aria-label="Filtrar por personagem"
                className="px-2.5 py-1.5 text-xs bg-[#FAFAF7] dark:bg-[#161B18] border border-[#D8D4C8] dark:border-[#424E47] rounded-md text-[#1D2618] dark:text-[#F0EDE4] focus:outline-none focus:border-[#2C3B24] dark:focus:border-[#6BC2B2]"
              >
                <option value="todos">Todos os personagens</option>
                {dataset.availableCharacters.map((char) => (
                  <option key={char} value={char}>
                    {char}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={() => setOnlyDivergent((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border transition-colors ${
                onlyDivergent
                  ? 'bg-[#A6843E]/15 dark:bg-[#282215] text-[#7A5D20] dark:text-[#DFB85C] border-[#A6843E] dark:border-[#DFB85C]'
                  : 'bg-white dark:bg-[#1D2320] text-[#5C6458] dark:text-[#B5BDB6] border-[#D8D4C8] dark:border-[#3B453F] hover:border-[#A6843E] dark:hover:border-[#DFB85C]'
              }`}
            >
              <GitCompare className="w-3.5 h-3.5" />
              Divergências cronológicas
            </button>
          </div>
        </div>

        {/* Faixa de seleção rápida por período */}
        <div className="pt-2 border-t border-[#F0EEE6] dark:border-[#2C342F] flex flex-wrap items-center gap-1.5">
          {ERA_OPTIONS.map((era) => {
            const active = eraId === era.id;
            return (
              <button
                key={era.id}
                type="button"
                onClick={() => setEraId(era.id)}
                className={`px-2.5 py-1 text-xs rounded-md border transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-[#2C3B24] dark:bg-[#6BC2B2] text-[#F5F5F0] dark:text-[#131715] border-[#2C3B24] dark:border-[#6BC2B2]'
                    : 'bg-white dark:bg-[#1D2320] text-[#5C6458] dark:text-[#B5BDB6] border-[#E0DDD3] dark:border-[#3B453F] hover:border-[#A6843E] dark:hover:border-[#DFB85C]'
                }`}
              >
                {era.label}
              </button>
            );
          })}
        </div>
      </header>

      {/* Grade principal em largura ampla (detalhes abrem em Bottom Sheet) */}
      <div className="space-y-4">
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#5C6458] dark:text-[#B5BDB6]">
            <span className="tabular-nums">
              {isLoading
                ? 'Carregando linha histórica...'
                : `${dataset.events.length} marcos cronológicos exibidos`}
            </span>
            <span className="inline-flex items-center gap-1.5 text-[11px] text-[#6B7267] dark:text-[#9AA39C]">
              <ArrowLeftRight className="w-3.5 h-3.5 text-[#A6843E] dark:text-[#DFB85C]" />
              Modo{' '}
              {layoutMode === 'horizontal'
                ? 'horizontal'
                : layoutMode === 'comparacao'
                  ? 'comparativo'
                  : 'vertical'}
            </span>
          </div>

          {dataset.events.length === 0 ? (
            <div className="bg-white dark:bg-[#1D2320] border border-[#E6E4DC] dark:border-[#323B36] rounded-xl p-8 text-center space-y-2">
              <p className="font-serif text-xl text-[#1D2618] dark:text-[#F0EDE4]">
                Nenhum marco cronológico encontrado
              </p>
              <p className="text-sm text-[#5C6458] dark:text-[#B5BDB6]">
                Limpe o filtro de personagem ou selecione todos os períodos.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setTestament('todos');
                  setEraId('todas');
                  setCharacterFilter('todos');
                  setOnlyDivergent(false);
                }}
                className="mt-2 px-4 py-2 text-xs font-medium rounded-md bg-[#2C3B24] dark:bg-[#6BC2B2] text-[#F5F5F0] dark:text-[#131715]"
              >
                Restaurar cronologia completa
              </button>
            </div>
          ) : layoutMode === 'comparacao' ? (
            <div className="space-y-3">
              {dataset.events.map((event) => {
                const isSelected = selectedEvent?.id === event.id;
                return (
                  <div
                    key={`cmp-${event.id}`}
                    onClick={() => {
                      setSelectedEvent(event);
                      setEventSheetOpen(true);
                    }}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setSelectedEvent(event);
                        setEventSheetOpen(true);
                      }
                    }}
                    className={`p-4 rounded-xl border transition-colors cursor-pointer space-y-3 ${
                      isSelected
                        ? 'bg-white dark:bg-[#1D2320] border-[#2C3B24] dark:border-[#6BC2B2] ring-1 ring-[#2C3B24] dark:ring-[#6BC2B2] shadow-sm'
                        : 'bg-white dark:bg-[#1D2320] border-[#E6E4DC] dark:border-[#323B36] hover:border-[#A6843E] dark:hover:border-[#DFB85C]'
                    }`}
                  >
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h3 className="font-serif text-xl text-[#1D2618] dark:text-[#F0EDE4]">{event.title}</h3>
                      <span className="text-xs font-mono text-[#A6843E] dark:text-[#DFB85C] tabular-nums">
                        {event.estimatedDateDisplay}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                      {event.proposals.map((prop, idx) => (
                        <div
                          key={`cmp-p-${event.id}-${idx}`}
                          className="p-2.5 rounded-lg bg-[#FAFAF7] dark:bg-[#242B27] border border-[#E6E4DC] dark:border-[#323B36] space-y-1"
                        >
                          <div className="flex items-baseline justify-between gap-2">
                            <span className="text-xs font-semibold text-[#2C3B24] dark:text-[#82D0C2]">
                              {prop.systemName}
                            </span>
                            <span className="text-[11px] font-mono text-[#1D2618] dark:text-[#F0EDE4] tabular-nums shrink-0">
                              {prop.dateEstimate}
                            </span>
                          </div>
                          <p className="text-[11px] text-[#5C6458] dark:text-[#B5BDB6] leading-relaxed">
                            {prop.basisNote}
                          </p>
                        </div>
                      ))}
                    </div>

                    {event.hasDivergence && (
                      <p className="text-xs text-[#7A5D20] dark:text-[#EFE4CA] bg-[#FAF6EC] dark:bg-[#282215] px-3 py-2 rounded-lg border border-[#E6D9B8] dark:border-[#594722]">
                        Divergência identificada: {event.divergenceSummary}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          ) : layoutMode === 'horizontal' ? (
            <div className="bg-white dark:bg-[#1D2320] border border-[#E6E4DC] dark:border-[#323B36] rounded-xl p-4 sm:p-5 shadow-sm">
              <div className="overflow-x-auto pb-3">
                <div className="flex items-stretch gap-3 min-w-max">
                  {dataset.events.map((event) => {
                    const isSelected = selectedEvent?.id === event.id;
                    return (
                      <button
                        key={event.id}
                        type="button"
                        onClick={() => {
                          setSelectedEvent(event);
                          setEventSheetOpen(true);
                        }}
                        className={`text-left w-72 shrink-0 p-4 rounded-xl border transition-colors flex flex-col justify-between space-y-3 ${
                          isSelected
                            ? 'bg-[#2C3B24]/5 dark:bg-[#24322D] border-[#2C3B24] dark:border-[#6BC2B2] ring-1 ring-[#2C3B24] dark:ring-[#6BC2B2]'
                            : 'bg-[#FAFAF7] dark:bg-[#242B27] border-[#E6E4DC] dark:border-[#323B36] hover:border-[#A6843E] dark:hover:border-[#DFB85C]'
                        }`}
                      >
                        <div className="space-y-2">
                          <div className="flex items-center justify-between gap-2 text-[11px] font-mono">
                            <span className="text-[#A6843E] dark:text-[#DFB85C]">{event.code}</span>
                            <span className="text-[#5C6458] dark:text-[#A4ADA6] tabular-nums">
                              {event.estimatedDateDisplay}
                            </span>
                          </div>
                          <h3 className="font-serif text-xl text-[#1D2618] dark:text-[#F0EDE4] leading-snug">
                            {event.title}
                          </h3>
                          <p className="text-xs text-[#5C6458] dark:text-[#B5BDB6] line-clamp-3 leading-relaxed">
                            {event.summary}
                          </p>
                        </div>

                        <div className="pt-2 border-t border-[#E6E4DC] dark:border-[#323B36] flex items-center justify-between gap-2 text-[11px]">
                          <span className="text-[#5C6458] dark:text-[#A4ADA6] truncate">
                            {event.proposals.length} proposta(s)
                          </span>
                          {event.hasDivergence && (
                            <span className="text-[#8B6B2B] dark:text-[#DFB85C] font-medium inline-flex items-center gap-1 shrink-0">
                              <AlertTriangle className="w-3 h-3" />
                              Divergência
                            </span>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          ) : (
            <div className="relative pl-6 space-y-3 before:content-[''] before:absolute before:left-2.5 before:top-3 before:bottom-3 before:w-px before:bg-[#D8D4C8] dark:before:bg-[#3A443E]">
              {dataset.events.map((event) => {
                const isSelected = selectedEvent?.id === event.id;
                return (
                  <div key={event.id} className="relative">
                    <span
                      aria-hidden="true"
                      className={`absolute -left-[19px] top-5 w-3 h-3 rounded-full border-2 ${
                        isSelected
                          ? 'bg-[#A6843E] dark:bg-[#DFB85C] border-[#2C3B24] dark:border-[#6BC2B2]'
                          : 'bg-white dark:bg-[#1D2320] border-[#A6843E] dark:border-[#DFB85C]'
                      }`}
                    />
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedEvent(event);
                        setEventSheetOpen(true);
                      }}
                      className={`w-full text-left p-4 rounded-xl border transition-colors ${
                        isSelected
                          ? 'bg-white dark:bg-[#1D2320] border-[#2C3B24] dark:border-[#6BC2B2] ring-1 ring-[#2C3B24] dark:ring-[#6BC2B2] shadow-sm'
                          : 'bg-white dark:bg-[#1D2320] border-[#E6E4DC] dark:border-[#323B36] hover:border-[#A6843E] dark:hover:border-[#DFB85C]'
                      }`}
                    >
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <div className="flex items-center gap-2 text-xs text-[#5C6458] dark:text-[#A4ADA6]">
                          <span className="font-mono text-[#A6843E] dark:text-[#DFB85C]">{event.code}</span>
                          <span aria-hidden="true">·</span>
                          <span>{event.eraLabel}</span>
                        </div>
                        <span className="text-xs font-mono font-semibold text-[#2C3B24] dark:text-[#82D0C2] tabular-nums">
                          {event.estimatedDateDisplay}
                        </span>
                      </div>

                      <h3 className="font-serif text-xl text-[#1D2618] dark:text-[#F0EDE4] mt-1 leading-snug">
                        {event.title}
                      </h3>
                      <p className="text-xs text-[#5C6458] dark:text-[#B5BDB6] mt-1 leading-relaxed">
                        {event.summary}
                      </p>

                      <div className="mt-3 pt-2.5 border-t border-[#F0EEE6] dark:border-[#2C342F] flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#5C6458] dark:text-[#A4ADA6]">
                        <span>Personagens: {event.keyCharacters.join(', ')}</span>
                        <span className="font-mono tabular-nums text-[#2C3B24] dark:text-[#82D0C2]">
                          {event.proposals.length} proposta(s) comparadas
                        </span>
                      </div>
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {/* Tabela resumida comparativa de eras */}
          <section className="bg-white dark:bg-[#1D2320] border border-[#E6E4DC] dark:border-[#323B36] rounded-xl overflow-hidden shadow-sm">
            <div className="px-5 py-3.5 border-b border-[#E6E4DC] dark:border-[#323B36] bg-[#FAFAF7] dark:bg-[#242B27]">
              <h2 className="font-serif text-xl text-[#1D2618] dark:text-[#F0EDE4]">
                Quadro Resumo de Intervalos e Divergências
              </h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-[#E6E4DC] dark:border-[#323B36] text-[#5C6458] dark:text-[#A4ADA6]">
                    <th className="py-2.5 px-4 font-medium">Período</th>
                    <th className="py-2.5 px-4 font-medium">Data Estimada</th>
                    <th className="py-2.5 px-4 font-medium">Propostas</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F0EEE6] dark:divide-[#2C342F]">
                  {dataset.events.map((ev) => (
                    <tr
                      key={`tbl-${ev.id}`}
                      onClick={() => {
                        setSelectedEvent(ev);
                        setEventSheetOpen(true);
                      }}
                      className={`cursor-pointer transition-colors ${
                        selectedEvent?.id === ev.id
                          ? 'bg-[#2C3B24]/5 dark:bg-[#24322D]'
                          : 'hover:bg-[#FAFAF7] dark:hover:bg-[#242B27]'
                      }`}
                    >
                      <td className="py-2.5 px-4 font-medium text-[#1D2618] dark:text-[#F0EDE4]">
                        {ev.eraLabel}
                      </td>
                      <td className="py-2.5 px-4 font-mono tabular-nums text-[#2C3B24] dark:text-[#82D0C2]">
                        {ev.estimatedDateDisplay}
                      </td>
                      <td className="py-2.5 px-4 text-[#5C6458] dark:text-[#B5BDB6] tabular-nums">
                        {ev.proposals.length} sistema(s)
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>

        <DaletBottomSheet
          isOpen={eventSheetOpen && Boolean(selectedEvent)}
          onClose={() => setEventSheetOpen(false)}
          size="lg"
          subtitle={
            selectedEvent
              ? `${selectedEvent.eraLabel} · ${selectedEvent.estimatedDateDisplay}`
              : undefined
          }
          title={selectedEvent?.title}
          ariaLabel="Detalhes e comparação cronológica do evento"
          contentClassName="p-4 sm:p-5"
        >
          <ChronologyComparisonPanel event={selectedEvent} hostBridge={hostBridge} />
        </DaletBottomSheet>
      </div>
    </div>
  );
}
