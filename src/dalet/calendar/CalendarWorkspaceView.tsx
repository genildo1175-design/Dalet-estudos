import { useEffect, useState } from 'react';
import { CalendarAnnualTimeline } from './CalendarAnnualTimeline';
import { CalendarSystemComparisonView } from './CalendarSystemComparisonView';
import { CalendarVisualGrid } from './CalendarVisualGrid';
import { FeastDossierPanel } from './FeastDossierPanel';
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
}: CalendarWorkspaceViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [category, setCategory] = useState<FeastCategory>('todas');
  const [viewMode, setViewMode] = useState<CalendarViewMode>('calendario');
  const [dataset, setDataset] = useState<CalendarDatasetSlice | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedFeast, setSelectedFeast] = useState<BiblicalFeastEntry | null>(
    null,
  );

  useEffect(() => {
    let active = true;
    setLoading(true);

    provider
      .loadCalendarData({ searchQuery, category })
      .then((slice) => {
        if (!active) return;
        setDataset(slice);
        setSelectedFeast((prev) => {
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

  const months = dataset?.months ?? [];
  const feasts = dataset?.feasts ?? [];
  const systemComparisons = dataset?.systemComparisons ?? [];

  return (
    <div className="mx-auto max-w-[1440px] space-y-5 px-4 py-6 sm:px-6 lg:px-8">
      {/* Cabeçalho do micronúcleo */}
      <header className="rounded-xl border border-[#E5E3DC] bg-white p-5 sm:p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#A6843E]">
              Micronúcleo de Cronologia Litúrgica &amp; Agrícola
            </p>
            <h1 className="mt-1 font-serif text-3xl font-semibold tracking-tight text-[#1E241C]">
              Calendário e Festas Bíblicas
            </h1>
            <p className="mt-1.5 max-w-3xl text-sm leading-relaxed text-[#52564E]">
              Investigação dos doze meses lunissolares, estações naturais da Terra de Israel,
              ciclo agrícola, festas de Levítico 23 e ciclos sabáticos de Levítico 25 —
              diferenciando o texto bíblico, a sistematização rabínica e o calendário gregoriano.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setViewMode('calendario')}
              className={`rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors ${
                viewMode === 'calendario'
                  ? 'border-[#2C3B24] bg-[#2C3B24] text-white'
                  : 'border-[#DCD8CD] bg-[#FAF9F5] text-[#2C3B24] hover:border-[#A6843E]'
              }`}
            >
              Calendário Visual (12 Meses)
            </button>
            <button
              type="button"
              onClick={() => setViewMode('linha_tempo')}
              className={`rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors ${
                viewMode === 'linha_tempo'
                  ? 'border-[#2C3B24] bg-[#2C3B24] text-white'
                  : 'border-[#DCD8CD] bg-[#FAF9F5] text-[#2C3B24] hover:border-[#A6843E]'
              }`}
            >
              Linha do Tempo Anual
            </button>
            <button
              type="button"
              onClick={() => setViewMode('sistemas')}
              className={`rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors ${
                viewMode === 'sistemas'
                  ? 'border-[#1A524F] bg-[#1A524F] text-white'
                  : 'border-[#DCD8CD] bg-[#FAF9F5] text-[#1A524F] hover:border-[#1A524F]'
              }`}
            >
              Bíblico vs. Rabínico vs. Gregoriano
            </button>
          </div>
        </div>

        {/* Barra de pesquisa e filtros */}
        <div className="mt-5 flex flex-col gap-3 border-t border-[#EFECE4] pt-4 lg:flex-row lg:items-center lg:justify-between">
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
              className="w-full rounded-lg border border-[#D9D5C9] bg-[#FAF9F5] px-3.5 py-2 text-sm text-[#1E241C] placeholder:text-[#8A8D84] focus:border-[#1A524F] focus:bg-white focus:outline-none"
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
                      ? 'border-[#1A524F] bg-[#1A524F] text-white'
                      : 'border-[#E2DFD6] bg-white text-[#4A4E46] hover:border-[#A6843E] hover:text-[#1E241C]'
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
          <div className="mt-3.5 flex flex-wrap items-center gap-1.5 border-t border-[#F2EFE8] pt-3">
            <span className="mr-1 text-[11px] font-semibold uppercase tracking-[0.1em] text-[#787B72]">
              Fichas ({feasts.length}):
            </span>
            {feasts.map((feast) => {
              const active = selectedFeast?.id === feast.id;
              return (
                <button
                  key={`chip-${feast.id}`}
                  type="button"
                  onClick={() => setSelectedFeast(feast)}
                  className={`rounded-md border px-2.5 py-1 text-xs font-medium transition-colors ${
                    active
                      ? 'border-[#A6843E] bg-[#FBF6E8] font-semibold text-[#6F5114]'
                      : 'border-[#E5E3DC] bg-[#FCFAF6] text-[#4A4E46] hover:border-[#C69B3A] hover:text-[#1E241C]'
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
        <div className="rounded-xl border border-[#E5E3DC] bg-white p-10 text-center text-sm text-[#6B6F66]">
          Carregando calendário bíblico e fichas de solenidades...
        </div>
      ) : viewMode === 'sistemas' ? (
        <CalendarSystemComparisonView systems={systemComparisons} />
      ) : (
        <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-[minmax(0,1.45fr)_minmax(360px,1fr)]">
          <div className="min-w-0">
            {viewMode === 'calendario' ? (
              <CalendarVisualGrid
                months={months}
                allFeasts={feasts}
                selectedFeastId={selectedFeast?.id ?? ''}
                onSelectFeast={setSelectedFeast}
                hostBridge={hostBridge}
              />
            ) : (
              <CalendarAnnualTimeline
                months={months}
                allFeasts={feasts}
                selectedFeastId={selectedFeast?.id ?? ''}
                onSelectFeast={setSelectedFeast}
              />
            )}
          </div>

          <FeastDossierPanel feast={selectedFeast} hostBridge={hostBridge} />
        </div>
      )}
    </div>
  );
}
