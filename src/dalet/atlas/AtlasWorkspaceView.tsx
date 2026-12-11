import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Compass,
  Droplets,
  Flag,
  MapPin,
  Mountain,
  Route,
  Search,
  Swords,
} from 'lucide-react';
import { DaletBottomSheet } from '../ui/DaletBottomSheet';
import { ATLAS_PLACES } from './atlasData';
import { AtlasInspectorPanel } from './AtlasInspectorPanel';
import {
  AtlasInteractiveMap,
  type AtlasSelectionTarget,
} from './AtlasInteractiveMap';
import type {
  AtlasDataProvider,
  AtlasDatasetSlice,
  AtlasFeatureCategory,
  AtlasHistoricalPeriod,
  AtlasHostBridge,
  AtlasJourneyRoute,
  AtlasLayerId,
} from './contracts';

interface AtlasWorkspaceViewProps {
  provider: AtlasDataProvider;
  hostBridge: AtlasHostBridge;
}

const PERIOD_OPTIONS: Array<{ id: AtlasHistoricalPeriod; label: string }> = [
  { id: 'todos', label: 'Todos os períodos' },
  { id: 'patriarcas', label: 'Patriarcas' },
  { id: 'exodo_conquista', label: 'Êxodo & Conquista' },
  { id: 'monarquia_dividida', label: 'Monarquia Dividida' },
  { id: 'exilio_imperios', label: 'Exílio & Impérios' },
  { id: 'novo_testamento', label: 'Novo Testamento' },
];

const CATEGORY_OPTIONS: Array<{ id: AtlasFeatureCategory | 'todos'; label: string }> = [
  { id: 'todos', label: 'Todos os elementos' },
  { id: 'cidade', label: 'Cidades' },
  { id: 'monte', label: 'Montes & Relevo' },
  { id: 'batalha', label: 'Batalhas' },
  { id: 'acontecimento', label: 'Acontecimentos' },
];

export function AtlasWorkspaceView({
  provider,
  hostBridge,
}: AtlasWorkspaceViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [period, setPeriod] = useState<AtlasHistoricalPeriod>('todos');
  const [categoryFilter, setCategoryFilter] = useState<AtlasFeatureCategory | 'todos'>('todos');

  const [dataset, setDataset] = useState<AtlasDatasetSlice>({
    places: [],
    territories: [],
    hydrography: [],
    routes: [],
    supabaseConnected: false,
    notice: '',
  });
  const [isLoading, setIsLoading] = useState(true);

  const [activeLayers, setActiveLayers] = useState<Record<AtlasLayerId, boolean>>({
    cidades: true,
    hidrografia_relevo: true,
    reinos_fronteiras: true,
    rotas: true,
    batalhas_eventos: true,
  });

  const [activeRouteId, setActiveRouteId] = useState<string>('route-jesus-ministry');
  const [selection, setSelection] = useState<AtlasSelectionTarget | null>(() => {
    const jerusalem = ATLAS_PLACES.find((p) => p.id === 'jerusalem');
    return jerusalem ? { kind: 'place', item: jerusalem } : null;
  });
  const [inspectorOpen, setInspectorOpen] = useState(false);

  const [cameraRequest, setCameraRequest] = useState<{
    centerLat: number;
    centerLon: number;
    zoom: number;
    nonce: number;
  } | null>(null);

  const focusCamera = useCallback((centerLat: number, centerLon: number, zoom = 3.5) => {
    setCameraRequest((prev) => ({
      centerLat,
      centerLon,
      zoom,
      nonce: (prev?.nonce ?? 0) + 1,
    }));
  }, []);

  useEffect(() => {
    let cancelled = false;
    setIsLoading(true);

    provider
      .loadAtlasSlice({
        searchQuery,
        period,
        categoryFilter,
      })
      .then((slice) => {
        if (cancelled) return;
        setDataset(slice);
        setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [categoryFilter, period, provider, searchQuery]);

  const activeRoute = useMemo<AtlasJourneyRoute | null>(() => {
    if (!activeRouteId) return null;
    return dataset.routes.find((r) => r.id === activeRouteId) ?? null;
  }, [activeRouteId, dataset.routes]);

  const handleToggleLayer = useCallback((layer: AtlasLayerId) => {
    setActiveLayers((prev) => ({
      ...prev,
      [layer]: !prev[layer],
    }));
  }, []);

  const handleSelectRoute = useCallback(
    (routeId: string) => {
      setActiveRouteId(routeId);
      if (!routeId) return;

      const found = dataset.routes.find((r) => r.id === routeId);
      if (!found) return;

      setActiveLayers((prev) => ({ ...prev, rotas: true }));
      setSelection({ kind: 'route', item: found });
      setInspectorOpen(true);

      if (found.waypoints.length > 0) {
        const lats = found.waypoints.map((w) => w.lat);
        const lons = found.waypoints.map((w) => w.lon);
        const midLat = (Math.min(...lats) + Math.max(...lats)) / 2;
        const midLon = (Math.min(...lons) + Math.max(...lons)) / 2;
        const span = Math.max(Math.max(...lats) - Math.min(...lats), Math.max(...lons) - Math.min(...lons));
        const suggestedZoom = span < 3.5 ? 4.4 : span < 10 ? 2.2 : 1.3;
        focusCamera(midLat, midLon, suggestedZoom);
      }
    },
    [dataset.routes, focusCamera],
  );

  const handleSelectPlaceById = useCallback(
    (placeId: string) => {
      const found =
        dataset.places.find((p) => p.id === placeId) ??
        ATLAS_PLACES.find((p) => p.id === placeId);
      if (found) {
        setSelection({ kind: 'place', item: found });
        setInspectorOpen(true);
      }
    },
    [dataset.places],
  );

  const selectionTitle = selection
    ? selection.kind === 'route'
      ? selection.item.title
      : selection.item.name
    : 'Detalhes Geográficos';

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {/* Cabeçalho editorial */}
      <header className="bg-white border border-[#E6E4DC] rounded-xl p-5 sm:p-6 shadow-sm space-y-4 dark:bg-[#1D2320] dark:border-[#323B36]">
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-[11px] font-mono uppercase tracking-[0.18em] text-[#A6843E] dark:text-[#DFB85C]">
              <Compass className="w-3.5 h-3.5" />
              <span>INS-07 · Geografia Histórica & Cartografia</span>
            </div>
            <h1 className="font-serif text-3xl sm:text-4xl text-[#1D2618] tracking-tight dark:text-[#F0EDE4]">
              Atlas Bíblico Interativo
            </h1>
            <p className="text-sm text-[#5C6458] max-w-3xl leading-relaxed dark:text-[#C2C7C0]">
              Explore cidades bíblicas, rios, mares, montes, fronteiras históricas por
              período, batalhas e rotas documentadas do Antigo e do Novo Testamento com
              coordenadas WGS84 verificadas.
            </p>
          </div>

          {/* Busca por topônimo ou evento */}
          <div className="w-full lg:w-80">
            <label htmlFor="atlas-search" className="sr-only">
              Pesquisar localidade, reino ou evento bíblico
            </label>
            <div className="relative">
              <Search className="w-4 h-4 text-[#6B7267] absolute left-3 top-1/2 -translate-y-1/2 dark:text-[#9AA39C]" />
              <input
                id="atlas-search"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar cidade, monte, batalha ou rio..."
                className="w-full pl-9 pr-3 py-2 text-sm bg-[#FAFAF7] border border-[#D8D4C8] rounded-lg text-[#1D2618] placeholder:text-[#7B8276] focus:outline-none focus:border-[#2C3B24] focus:bg-white dark:bg-[#161B18] dark:border-[#424E47] dark:text-[#F0EDE4] dark:placeholder:text-[#8A948D] dark:focus:border-[#6BC2B2] dark:focus:bg-[#1D2320]"
              />
            </div>
          </div>
        </div>

        {/* Filtros por período histórico e categoria */}
        <div className="pt-3 border-t border-[#E6E4DC] flex flex-col xl:flex-row xl:items-center xl:justify-between gap-3 dark:border-[#323B36]">
          <div className="flex flex-wrap items-center gap-1.5">
            {PERIOD_OPTIONS.map((opt) => {
              const active = period === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setPeriod(opt.id)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md border transition-colors ${
                    active
                      ? 'bg-[#2C3B24] text-[#F5F5F0] border-[#2C3B24] dark:bg-[#6BC2B2] dark:text-[#131715] dark:border-[#6BC2B2]'
                      : 'bg-[#FAFAF7] text-[#5C6458] border-[#E0DDD3] hover:border-[#2C3B24]/40 dark:bg-[#242B27] dark:text-[#C2C7C0] dark:border-[#3A453F] dark:hover:border-[#6BC2B2]'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {CATEGORY_OPTIONS.map((cat) => {
              const active = categoryFilter === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setCategoryFilter(cat.id)}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md border transition-colors ${
                    active
                      ? 'bg-[#A6843E]/15 text-[#2C3B24] border-[#A6843E] dark:bg-[#DFB85C]/20 dark:text-[#DFB85C] dark:border-[#DFB85C]'
                      : 'bg-white text-[#5C6458] border-[#E0DDD3] hover:border-[#A6843E]/60 dark:bg-[#242B27] dark:text-[#C2C7C0] dark:border-[#3A453F] dark:hover:border-[#DFB85C]'
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Seletor de rotas e caminhadas bíblicas */}
        <div className="pt-3 border-t border-[#E6E4DC] flex flex-wrap items-center gap-2 dark:border-[#323B36]">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-[0.14em] text-[#5C6458] mr-1 dark:text-[#9AA39C]">
            <Route className="w-3.5 h-3.5 text-[#A6843E] dark:text-[#DFB85C]" />
            Rotas & Caminhadas:
          </span>
          <button
            type="button"
            onClick={() => setActiveRouteId('')}
            className={`px-2.5 py-1 text-xs rounded-md border transition-colors ${
              activeRouteId === ''
                ? 'bg-[#2C3B24] text-[#F5F5F0] border-[#2C3B24] dark:bg-[#6BC2B2] dark:text-[#131715] dark:border-[#6BC2B2]'
                : 'bg-white text-[#5C6458] border-[#E0DDD3] hover:border-[#2C3B24]/40 dark:bg-[#242B27] dark:text-[#C2C7C0] dark:border-[#3A453F] dark:hover:border-[#6BC2B2]'
            }`}
          >
            Ocultar rotas
          </button>
          {dataset.routes.map((route) => {
            const active = activeRouteId === route.id;
            return (
              <button
                key={route.id}
                type="button"
                onClick={() => handleSelectRoute(route.id)}
                className={`px-2.5 py-1 text-xs font-medium rounded-md border transition-colors ${
                  active
                    ? 'bg-[#2C3B24] text-[#F5F5F0] border-[#2C3B24] dark:bg-[#6BC2B2] dark:text-[#131715] dark:border-[#6BC2B2]'
                    : 'bg-[#FAFAF7] text-[#2C3B24] border-[#E0DDD3] hover:border-[#A6843E] dark:bg-[#242B27] dark:text-[#82D0C2] dark:border-[#3A453F] dark:hover:border-[#DFB85C]'
                }`}
              >
                {route.title}
              </button>
            );
          })}
        </div>
      </header>

      {/* Área principal em largura total: Mapa central + Índice geográfico (Dossiê abre em Bottom Sheet) */}
      <div className="space-y-6">
        <div className="space-y-6">
          <AtlasInteractiveMap
            places={dataset.places}
            territories={dataset.territories}
            hydrography={dataset.hydrography}
            activeRoute={activeRoute}
            activeLayers={activeLayers}
            onToggleLayer={handleToggleLayer}
            selection={selection}
            onSelect={(target) => {
              setSelection(target);
              if (target) setInspectorOpen(true);
            }}
            cameraRequest={cameraRequest}
          />

          {/* Índice geográfico filtrável */}
          <section className="bg-white border border-[#E6E4DC] rounded-xl p-5 shadow-sm space-y-4 dark:bg-[#1D2320] dark:border-[#323B36]">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E6E4DC] pb-3 dark:border-[#323B36]">
              <div>
                <h2 className="font-serif text-2xl text-[#1D2618] dark:text-[#F0EDE4]">
                  Gazetteer Geográfico ({dataset.places.length} localidades)
                </h2>
                <p className="text-xs text-[#5C6458] mt-0.5 dark:text-[#C2C7C0]">
                  {isLoading
                    ? 'Consultando camada cartográfica...'
                    : dataset.notice}
                </p>
              </div>
              <div className="flex items-center gap-3 text-xs font-mono text-[#5C6458] tabular-nums dark:text-[#9AA39C]">
                <span>{dataset.territories.length} reinos</span>
                <span>·</span>
                <span>{dataset.hydrography.length} rios/mares</span>
              </div>
            </div>

            {dataset.places.length === 0 ? (
              <p className="text-sm text-[#5C6458] py-4 dark:text-[#C2C7C0]">
                Nenhuma localidade encontrada para os filtros selecionados. Experimente
                limpar a busca ou selecionar &ldquo;Todos os períodos&rdquo;.
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {dataset.places.map((place) => {
                  const isSelected =
                    selection?.kind === 'place' && selection.item.id === place.id;
                  const Icon =
                    place.category === 'monte'
                      ? Mountain
                      : place.category === 'batalha'
                        ? Swords
                        : place.category === 'acontecimento'
                          ? Compass
                          : MapPin;

                  return (
                    <button
                      key={place.id}
                      type="button"
                      onClick={() => {
                        setSelection({ kind: 'place', item: place });
                        focusCamera(place.lat, place.lon, 4.6);
                        setInspectorOpen(true);
                      }}
                      className={`text-left p-3 rounded-lg border transition-colors ${
                        isSelected
                          ? 'bg-[#2C3B24]/5 border-[#2C3B24] dark:bg-[#1D312D] dark:border-[#6BC2B2]'
                          : 'bg-[#FAFAF7] border-[#E6E4DC] hover:border-[#A6843E] dark:bg-[#242B27] dark:border-[#323B36] dark:hover:border-[#DFB85C]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1D2618] truncate dark:text-[#F0EDE4]">
                          <Icon className="w-3.5 h-3.5 shrink-0 text-[#A6843E] dark:text-[#DFB85C]" />
                          {place.name}
                        </span>
                        <span className="text-[10px] font-mono text-[#6B7267] tabular-nums shrink-0 dark:text-[#9AA39C]">
                          {place.lat.toFixed(2)}°N
                        </span>
                      </div>
                      <p className="text-xs text-[#5C6458] mt-1 truncate dark:text-[#C2C7C0]">
                        {place.regionName}
                      </p>
                    </button>
                  );
                })}
              </div>
            )}

            {/* Reinos & Hidrografia clicáveis */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-3 border-t border-[#E6E4DC] dark:border-[#323B36]">
              <div className="space-y-2">
                <h3 className="text-[11px] font-mono uppercase tracking-[0.16em] text-[#5C6458] flex items-center gap-1.5 dark:text-[#9AA39C]">
                  <Flag className="w-3.5 h-3.5 text-[#A6843E] dark:text-[#DFB85C]" />
                  Reinos & Fronteiras Históricas
                </h3>
                <div className="space-y-1.5">
                  {dataset.territories.map((terr) => {
                    const isSelected =
                      selection?.kind === 'territory' && selection.item.id === terr.id;
                    return (
                      <button
                        key={terr.id}
                        type="button"
                        onClick={() => {
                          setSelection({ kind: 'territory', item: terr });
                          focusCamera(terr.labelLat, terr.labelLon, 2.5);
                          setInspectorOpen(true);
                        }}
                        className={`w-full text-left px-3 py-2 rounded-lg border text-xs transition-colors flex items-center justify-between gap-2 ${
                          isSelected
                            ? 'bg-[#2C3B24]/5 border-[#2C3B24] dark:bg-[#1D312D] dark:border-[#6BC2B2]'
                            : 'bg-[#FAFAF7] border-[#E6E4DC] hover:border-[#A6843E] dark:bg-[#242B27] dark:border-[#323B36] dark:hover:border-[#DFB85C]'
                        }`}
                      >
                        <span className="font-semibold text-[#1D2618] dark:text-[#F0EDE4]">{terr.name}</span>
                        <span className="text-[11px] text-[#5C6458] shrink-0 dark:text-[#C2C7C0]">
                          {terr.periodLabel.split('(')[0].trim()}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-2">
                <h3 className="text-[11px] font-mono uppercase tracking-[0.16em] text-[#5C6458] flex items-center gap-1.5 dark:text-[#9AA39C]">
                  <Droplets className="w-3.5 h-3.5 text-[#4E7587] dark:text-[#78B4CE]" />
                  Rios & Mares Bíblicos
                </h3>
                <div className="space-y-1.5">
                  {dataset.hydrography.map((hydro) => {
                    const isSelected =
                      selection?.kind === 'hydrography' && selection.item.id === hydro.id;
                    return (
                      <button
                        key={hydro.id}
                        type="button"
                        onClick={() => {
                          setSelection({ kind: 'hydrography', item: hydro });
                          focusCamera(hydro.labelLat, hydro.labelLon, 3.6);
                          setInspectorOpen(true);
                        }}
                        className={`w-full text-left px-3 py-2 rounded-lg border text-xs transition-colors flex items-center justify-between gap-2 ${
                          isSelected
                            ? 'bg-[#2C3B24]/5 border-[#2C3B24] dark:bg-[#1D312D] dark:border-[#6BC2B2]'
                            : 'bg-[#FAFAF7] border-[#E6E4DC] hover:border-[#4E7587] dark:bg-[#242B27] dark:border-[#323B36] dark:hover:border-[#78B4CE]'
                        }`}
                      >
                        <span className="font-semibold text-[#1D2618] dark:text-[#F0EDE4]">{hydro.name}</span>
                        <span className="text-[11px] font-mono uppercase text-[#4E7587] dark:text-[#78B4CE]">
                          {hydro.kind}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </section>
        </div>

        <DaletBottomSheet
          isOpen={inspectorOpen && Boolean(selection)}
          onClose={() => setInspectorOpen(false)}
          size="lg"
          subtitle="Atlas Bíblico Interativo"
          title={selectionTitle}
          ariaLabel="Inspetor geográfico e histórico"
          contentClassName="p-4 sm:p-5"
        >
          <AtlasInspectorPanel
            selection={selection}
            allPlaces={ATLAS_PLACES}
            onSelectPlaceById={handleSelectPlaceById}
            onCenterOnCoords={focusCamera}
            hostBridge={hostBridge}
          />
        </DaletBottomSheet>
      </div>
    </div>
  );
}
