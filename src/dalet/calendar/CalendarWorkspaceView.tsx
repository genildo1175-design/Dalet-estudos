import { useEffect, useRef, useState } from 'react';
import type { DaletDestino } from '../core/destinos';
import {
  loadPersistedValue,
  oneOf,
  persistValue,
} from '../core/usePersistedState';
import { DaletBottomSheet } from '../ui/DaletBottomSheet';
import { CalendarAnnualTimeline } from './CalendarAnnualTimeline';
import { CalendarSystemComparisonView } from './CalendarSystemComparisonView';
import { CalendarVisualGrid } from './CalendarVisualGrid';
import { FeastDossierPanel } from './FeastDossierPanel';
import { getFeastsByIds } from './calendarProvider';
import type {
  BiblicalFeastEntry,
  CalendarDataProvider,
  CalendarDatasetSlice,
  CalendarHostBridge,
  FeastCategory,
} from './contracts';

interface CalendarWorkspaceViewProps {
  provider: CalendarDataProvider;
  hostBridge: CalendarHostBridge;
  /** Pedido da busca universal: abrir o item exato (ver buscaTipos.ts). */
  initialDestino?: DaletDestino | null;
  destinoRequestNonce?: number;
}

type CalendarViewMode = 'calendario' | 'linha_tempo' | 'sistemas';

const CATEGORY_FILTERS: { id: FeastCategory; label: string }[] = [
  { id: 'todas', label: 'Todas as Solenidades' },
  { id: 'levitico_primavera', label: 'Levítico 23 · Primavera' },
  { id: 'levitico_outono', label: 'Levítico 23 · Outono' },
  { id: 'ciclo_semanal_anual', label: 'Sábados, Shemitá e Jubileu' },
];

export function CalendarWorkspaceView({
  provider,
  hostBridge,
  initialDestino,
  destinoRequestNonce,
}: CalendarWorkspaceViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [category, setCategory] = useState<FeastCategory>('todas');
  // Vista lembrada; destino da busca universal troca a vista na
  // hora sem apagar a escolha salva.
  const [viewMode, setViewMode] = useState<CalendarViewMode>(() =>
    loadPersistedValue(
      'dalet-calendario-vista-v1',
      'calendario',
      oneOf(['calendario', 'linha_tempo', 'sistemas']),
    ),
  );
  const handleViewMode = (next: CalendarViewMode) => {
    setViewMode(next);
    persistValue('dalet-calendario-vista-v1', next);
  };
  const [dataset, setDataset] = useState<CalendarDatasetSlice | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedFeast, setSelectedFeast] = useState<BiblicalFeastEntry | null>(
    null,
  );
  const [feastSheetOpen, setFeastSheetOpen] = useState(false);
  // Pedido da busca já aplicado (nonce+seção), para a recarga do
  // conjunto de dados não reabrir a ficha nem refiltrar o mês.
  const buscaAplicadaRef = useRef('');

  const handleOpenFeast = (feast: BiblicalFeastEntry) => {
    setSelectedFeast(feast);
    setFeastSheetOpen(true);
  };

  useEffect(() => {
    let active = true;
    setLoading(true);

    provider
      .loadCalendarData({ searchQuery, category })
      .then((slice) => {
        if (!active) return;
        setDataset(slice);
        setSelectedFeast((prev) => {
          if (prev && buscaAplicadaRef.current.includes(`"tipo":"festa"`) && buscaAplicadaRef.current.includes(JSON.stringify(prev.id))) {
            return prev;
          }
          if (prev && slice.feasts.some((f) => f.id === prev.id)) {
            return slice.feasts.find((f) => f.id === prev.id) ?? prev;
          }
          return slice.feasts[0] ?? null;
        });
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [provider, searchQuery, category]);

  // Busca universal: `festa:<id>` abre a ficha da solenidade;
  // `mes:<sacredOrder>` (ex.: mes:1 = Nisã; o mês não tem id
  // próprio — nome também é aceito) filtra a grade por esse mês.
  // Se os dados ainda não
  // chegaram, o pedido fica guardado e aplica quando chegarem.
  useEffect(() => {
    if (!initialDestino) return;
    const chave = `${destinoRequestNonce ?? 0}:${JSON.stringify(initialDestino)}`;
    if (buscaAplicadaRef.current === chave) return;
    if (initialDestino.tipo === 'festa') {
      const id = initialDestino.id;
      const alvo = getFeastsByIds([id])[0];
      if (!alvo) return;
      buscaAplicadaRef.current = chave;
      setSearchQuery('');
      setCategory('todas');
      setViewMode('calendario');
      handleOpenFeast(alvo);
      return;
    }
    if (initialDestino.tipo === 'mes') {
      if (!dataset) return; // espera os meses carregarem
      const valor = initialDestino.valor;
      const normalizar = (texto: string) =>
        texto
          .normalize('NFD')
          .replace(/[\u0300-\u036f]/g, '')
          .toLowerCase()
          .replace(/[-_]+/g, ' ')
          .trim();
      const procurado = normalizar(valor);
      const mes = dataset.months.find(
        (item) =>
          String(item.sacredOrder) === valor.trim() ||
          normalizar(item.postExilicName) === procurado ||
          (item.preExilicName
            ? normalizar(item.preExilicName) === procurado
            : false),
      );
      if (!mes) return;
      buscaAplicadaRef.current = chave;
      setCategory('todas');
      setViewMode('calendario');
      setFeastSheetOpen(false);
      setSearchQuery(mes.postExilicName);
    }
  }, [initialDestino, destinoRequestNonce, dataset]);

  const months = dataset?.months ?? [];
  const feasts = dataset?.feasts ?? [];
  const systemComparisons = dataset?.systemComparisons ?? [];

  return (
    <div className="mx-auto max-w-[1440px] space-y-5 px-4 py-6 sm:px-6 lg:px-8">
      {/* Cabeçalho do micronúcleo */}
      <header className="rounded-xl border border-[#E5E3DC] dark:border-[#323B36] bg-white dark:bg-[#1D2320] p-5 sm:p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#A6843E] dark:text-[#DFB85C]">
              Cronologia litúrgica e agrícola
            </p>
            <h1 className="mt-1 font-serif text-3xl font-semibold tracking-tight text-[#1E241C] dark:text-[#F0EDE4]">
              Calendário e Festas Bíblicas
            </h1>
            <p className="mt-1.5 max-w-3xl text-sm leading-relaxed text-[#52564E] dark:text-[#B5BDB6]">
              Investigação dos doze meses lunissolares, estações naturais da Terra de Israel,
              ciclo agrícola, festas de Levítico 23 e ciclos sabáticos de Levítico 25 —
              diferenciando o texto bíblico, a sistematização rabínica e o calendário gregoriano.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => handleViewMode('calendario')}
              className={`rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors ${
                viewMode === 'calendario'
                  ? 'border-[#2C3B24] dark:border-[#6BC2B2] bg-[#2C3B24] dark:bg-[#6BC2B2] text-white dark:text-[#131715]'
                  : 'border-[#DCD8CD] dark:border-[#3B453F] bg-[#FAF9F5] dark:bg-[#242B27] text-[#2C3B24] dark:text-[#82D0C2] hover:border-[#A6843E] dark:hover:border-[#DFB85C]'
              }`}
            >
              Calendário Visual (12 Meses)
            </button>
            <button
              type="button"
              onClick={() => handleViewMode('linha_tempo')}
              className={`rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors ${
                viewMode === 'linha_tempo'
                  ? 'border-[#2C3B24] dark:border-[#6BC2B2] bg-[#2C3B24] dark:bg-[#6BC2B2] text-white dark:text-[#131715]'
                  : 'border-[#DCD8CD] dark:border-[#3B453F] bg-[#FAF9F5] dark:bg-[#242B27] text-[#2C3B24] dark:text-[#82D0C2] hover:border-[#A6843E] dark:hover:border-[#DFB85C]'
              }`}
            >
              Linha do Tempo Anual
            </button>
            <button
              type="button"
              onClick={() => handleViewMode('sistemas')}
              className={`rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors ${
                viewMode === 'sistemas'
                  ? 'border-[#1A524F] dark:border-[#6BC2B2] bg-[#1A524F] dark:bg-[#6BC2B2] text-white dark:text-[#131715]'
                  : 'border-[#DCD8CD] dark:border-[#3B453F] bg-[#FAF9F5] dark:bg-[#242B27] text-[#1A524F] dark:text-[#6BC2B2] hover:border-[#1A524F] dark:hover:border-[#6BC2B2]'
              }`}
            >
              Bíblico vs. Rabínico vs. Gregoriano
            </button>
          </div>
        </div>

        {/* Barra de pesquisa e filtros */}
        <div className="mt-5 flex flex-col gap-3 border-t border-[#EFECE4] dark:border-[#323B36] pt-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative w-full lg:max-w-md">
            <label htmlFor="calendar-search-input" className="sr-only">
              Pesquisar festas, meses, termos em hebraico ou culturas agrícolas
            </label>
            <input
              id="calendar-search-input"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar festa, mês (Abibe, Tisri), cevada, shofar, Lv 23..."
              className="w-full rounded-lg border border-[#D9D5C9] dark:border-[#424E47] bg-[#FAF9F5] dark:bg-[#161B18] px-3.5 py-2 text-sm text-[#1E241C] dark:text-[#F0EDE4] placeholder:text-[#8A8D84] dark:placeholder:text-[#8A948D] focus:border-[#1A524F] dark:focus:border-[#6BC2B2] focus:bg-white dark:focus:bg-[#1D2320] focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filtros por categoria de solenidade">
            {CATEGORY_FILTERS.map((item) => {
              const active = category === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setCategory(item.id)}
                  className={`rounded-md border px-3 py-1.5 text-xs font-medium transition-colors ${
                    active
                      ? 'border-[#1A524F] dark:border-[#6BC2B2] bg-[#1A524F] dark:bg-[#6BC2B2] text-white dark:text-[#131715]'
                      : 'border-[#E2DFD6] dark:border-[#3B453F] bg-white dark:bg-[#1D2320] text-[#4A4E46] dark:text-[#B5BDB6] hover:border-[#A6843E] dark:hover:border-[#DFB85C] hover:text-[#1E241C] dark:hover:text-[#F0EDE4]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Índice rápido das 10 festas/ciclos */}
        {feasts.length > 0 && viewMode !== 'sistemas' && (
          <div className="mt-3.5 flex flex-wrap items-center gap-1.5 border-t border-[#F2EFE8] dark:border-[#2C342F] pt-3">
            <span className="mr-1 text-[11px] font-semibold uppercase tracking-[0.1em] text-[#787B72] dark:text-[#9AA39C]">
              Fichas ({feasts.length}):
            </span>
            {feasts.map((feast) => {
              const active = selectedFeast?.id === feast.id;
              return (
                <button
                  key={`chip-${feast.id}`}
                  type="button"
                  onClick={() => handleOpenFeast(feast)}
                  className={`rounded-md border px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                    active
                      ? 'border-[#A6843E] dark:border-[#DFB85C] bg-[#FBF6E8] dark:bg-[#282215] font-semibold text-[#6F5114] dark:text-[#DFB85C]'
                      : 'border-[#E5E3DC] dark:border-[#3B453F] bg-[#FCFAF6] dark:bg-[#242B27] text-[#4A4E46] dark:text-[#B5BDB6] hover:border-[#C69B3A] dark:hover:border-[#DFB85C] hover:text-[#1E241C] dark:hover:text-[#F0EDE4]'
                  }`}
                >
                  {feast.name}
                </button>
              );
            })}
          </div>
        )}
      </header>

      {/* Área principal */}
      {loading && !dataset ? (
        <div className="rounded-xl border border-[#E5E3DC] dark:border-[#323B36] bg-white dark:bg-[#1D2320] p-10 text-center text-sm text-[#6B6F66] dark:text-[#A4ADA6]">
          Carregando calendário bíblico e fichas de solenidades...
        </div>
      ) : viewMode === 'sistemas' ? (
        <CalendarSystemComparisonView systems={systemComparisons} />
      ) : (
        <div className="min-w-0">
          {viewMode === 'calendario' ? (
            <CalendarVisualGrid
              months={months}
              allFeasts={feasts}
              selectedFeastId={selectedFeast?.id ?? ''}
              onSelectFeast={handleOpenFeast}
              hostBridge={hostBridge}
            />
          ) : (
            <CalendarAnnualTimeline
              months={months}
              allFeasts={feasts}
              selectedFeastId={selectedFeast?.id ?? ''}
              onSelectFeast={handleOpenFeast}
            />
          )}
        </div>
      )}

      <DaletBottomSheet
        isOpen={feastSheetOpen && Boolean(selectedFeast)}
        onClose={() => setFeastSheetOpen(false)}
        size="xl"
        subtitle={
          selectedFeast
            ? `${selectedFeast.categoryLabel} · ${selectedFeast.transliteration}`
            : undefined
        }
        title={selectedFeast?.name}
        ariaLabel="Ficha da solenidade bíblica"
        contentClassName="p-4 sm:p-5"
      >
        <FeastDossierPanel feast={selectedFeast} hostBridge={hostBridge} />
      </DaletBottomSheet>
    </div>
  );
}
