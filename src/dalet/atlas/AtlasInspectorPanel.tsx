import {
  BookOpen,
  Compass,
  Droplets,
  Flag,
  MapPin,
  Mountain,
  Route,
  Swords,
} from 'lucide-react';
import { computeRouteMetrics } from './atlasProvider';
import type { AtlasSelectionTarget } from './AtlasInteractiveMap';
import type {
  AtlasBiblicalReference,
  AtlasHostBridge,
  AtlasPlaceNode,
} from './contracts';

interface AtlasInspectorPanelProps {
  selection: AtlasSelectionTarget | null;
  allPlaces: AtlasPlaceNode[];
  onSelectPlaceById: (placeId: string) => void;
  onCenterOnCoords: (lat: number, lon: number, zoom?: number) => void;
  hostBridge: AtlasHostBridge;
}

const PERIOD_LABELS: Record<string, string> = {
  patriarcas: 'Período Patriarcal',
  exodo_conquista: 'Êxodo & Conquista',
  monarquia_dividida: 'Monarquia Dividida',
  exilio_imperios: 'Exílio & Impérios',
  novo_testamento: 'Novo Testamento',
};

const CATEGORY_LABELS: Record<string, string> = {
  cidade: 'Cidade Bíblica',
  monte: 'Monte / Relevo',
  rio_mar: 'Hidrografia',
  batalha: 'Local de Batalha',
  acontecimento: 'Acontecimento Bíblico',
};

function ReferenceList({
  references,
  placeName,
  hostBridge,
}: {
  references: AtlasBiblicalReference[];
  placeName: string;
  hostBridge: AtlasHostBridge;
}) {
  if (!references.length) return null;

  return (
    <div className="space-y-2">
      <h4 className="text-[11px] font-mono uppercase tracking-[0.16em] text-[#5C6458]">
        Referências bíblicas relacionadas
      </h4>
      <div className="space-y-2">
        {references.map((ref) => (
          <div
            key={`${ref.bookId}-${ref.chapter}-${ref.verse}`}
            className="p-2.5 rounded-lg bg-[#FAFAF7] border border-[#E6E4DC] flex items-start justify-between gap-2"
          >
            <div>
              <p className="text-xs font-semibold text-[#2C3B24]">
                {ref.bookName} {ref.chapter}:{ref.verse}
              </p>
              <p className="text-xs text-[#5C6458] mt-0.5 leading-relaxed">{ref.note}</p>
            </div>
            <button
              type="button"
              onClick={() =>
                hostBridge.openVerseInReader({
                  bookId: ref.bookId,
                  bookName: ref.bookName,
                  chapter: ref.chapter,
                  verse: ref.verse,
                  placeName,
                })
              }
              className="shrink-0 inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium rounded border border-[#D8D4C8] bg-white text-[#2C3B24] hover:border-[#2C3B24] transition-colors"
            >
              <BookOpen className="w-3 h-3" />
              Ler
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AtlasInspectorPanel({
  selection,
  allPlaces,
  onSelectPlaceById,
  onCenterOnCoords,
  hostBridge,
}: AtlasInspectorPanelProps) {
  if (!selection) {
    return (
      <aside className="bg-white border border-[#E6E4DC] rounded-xl p-6 shadow-sm xl:sticky xl:top-6">
        <div className="flex items-center gap-2 text-[#A6843E] mb-2">
          <Compass className="w-4 h-4" />
          <span className="text-[11px] font-mono uppercase tracking-[0.16em]">
            Ficha Geográfica
          </span>
        </div>
        <h3 className="font-serif text-2xl text-[#1D2618]">
          Selecione um ponto no mapa
        </h3>
        <p className="text-sm text-[#5C6458] mt-2 leading-relaxed">
          Clique em qualquer cidade, monte, rio, reino histórico ou batalha para
          examinar coordenadas verificadas, contexto histórico e referências bíblicas.
        </p>
      </aside>
    );
  }

  if (selection.kind === 'place') {
    const place = selection.item;
    const CategoryIcon =
      place.category === 'monte'
        ? Mountain
        : place.category === 'batalha'
          ? Swords
          : place.category === 'acontecimento'
            ? Compass
            : MapPin;

    return (
      <aside className="bg-white border border-[#E6E4DC] rounded-xl p-5 shadow-sm space-y-5 xl:sticky xl:top-6">
        <div className="space-y-2 border-b border-[#E6E4DC] pb-4">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 text-[11px] font-mono uppercase tracking-[0.12em] bg-[#F5F5F0] text-[#2C3B24] border border-[#E0DDD3] rounded-sm">
              <CategoryIcon className="w-3 h-3 text-[#A6843E]" />
              {CATEGORY_LABELS[place.category] ?? place.category}
            </span>
            <button
              type="button"
              onClick={() => onCenterOnCoords(place.lat, place.lon, 5.2)}
              className="text-[11px] font-medium text-[#2C3B24] underline decoration-[#A6843E]/60 underline-offset-4 hover:text-[#A6843E]"
            >
              Aproximar no mapa
            </button>
          </div>

          <h3 className="font-serif text-3xl text-[#1D2618] leading-tight">
            {place.name}
          </h3>
          {place.ancientOrAlternateName && (
            <p className="text-xs text-[#6B7267] italic">{place.ancientOrAlternateName}</p>
          )}
        </div>

        {/* Coordenadas e metadados */}
        <div className="grid grid-cols-2 gap-2.5 text-xs">
          <div className="p-2.5 rounded-lg bg-[#FAFAF7] border border-[#E6E4DC]">
            <span className="block text-[10px] font-mono uppercase tracking-[0.12em] text-[#6B7267]">
              Coordenadas WGS84
            </span>
            <span className="mt-1 block font-mono text-[#1D2618] tabular-nums">
              {place.lat.toFixed(4)}° N, {place.lon.toFixed(4)}° E
            </span>
          </div>
          <div className="p-2.5 rounded-lg bg-[#FAFAF7] border border-[#E6E4DC]">
            <span className="block text-[10px] font-mono uppercase tracking-[0.12em] text-[#6B7267]">
              Região Histórica
            </span>
            <span className="mt-1 block font-medium text-[#1D2618]">
              {place.regionName}
            </span>
          </div>
        </div>

        <p className="text-xs font-mono text-[#5C6458] bg-[#F5F5F0] px-3 py-2 rounded-md border border-[#E6E4DC]">
          {place.elevationOrTypeNote}
        </p>

        <div className="space-y-2">
          <h4 className="text-[11px] font-mono uppercase tracking-[0.16em] text-[#5C6458]">
            Ficha Histórica
          </h4>
          <p className="text-sm text-[#2A3324] leading-relaxed">
            {place.historicalSummary}
          </p>
          {place.eventOrBattleDetail && (
            <p className="text-xs text-[#5C6458] bg-[#FAFAF7] p-3 rounded-lg border border-[#E6E4DC] leading-relaxed">
              {place.eventOrBattleDetail}
            </p>
          )}
        </div>

        <div className="flex flex-wrap gap-1.5">
          {place.periods.map((period) => (
            <span
              key={period}
              className="px-2 py-0.5 text-[11px] font-medium bg-[#FAFAF7] text-[#5C6458] border border-[#E0DDD3] rounded-sm"
            >
              {PERIOD_LABELS[period] ?? period}
            </span>
          ))}
        </div>

        <ReferenceList
          references={place.references}
          placeName={place.name}
          hostBridge={hostBridge}
        />

        <p className="text-[11px] text-[#6B7267] border-t border-[#E6E4DC] pt-3 leading-relaxed">
          Fonte: {place.sourceCitation}
        </p>
      </aside>
    );
  }

  if (selection.kind === 'territory') {
    const territory = selection.item;
    return (
      <aside className="bg-white border border-[#E6E4DC] rounded-xl p-5 shadow-sm space-y-5 xl:sticky xl:top-6">
        <div className="space-y-2 border-b border-[#E6E4DC] pb-4">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 text-[11px] font-mono uppercase tracking-[0.12em] bg-[#F5F5F0] text-[#2C3B24] border border-[#E0DDD3] rounded-sm">
              <Flag className="w-3 h-3 text-[#A6843E]" />
              Reino / Território
            </span>
            <button
              type="button"
              onClick={() => onCenterOnCoords(territory.labelLat, territory.labelLon, 2.4)}
              className="text-[11px] font-medium text-[#2C3B24] underline decoration-[#A6843E]/60 underline-offset-4"
            >
              Centralizar
            </button>
          </div>
          <h3 className="font-serif text-3xl text-[#1D2618] leading-tight">
            {territory.name}
          </h3>
          <p className="text-xs font-mono text-[#A6843E]">{territory.periodLabel}</p>
        </div>

        <p className="text-sm text-[#2A3324] leading-relaxed">{territory.description}</p>

        <ReferenceList
          references={territory.references}
          placeName={territory.name}
          hostBridge={hostBridge}
        />

        <p className="text-[11px] text-[#6B7267] border-t border-[#E6E4DC] pt-3 leading-relaxed">
          Fonte: {territory.sourceCitation}
        </p>
      </aside>
    );
  }

  if (selection.kind === 'hydrography') {
    const item = selection.item;
    return (
      <aside className="bg-white border border-[#E6E4DC] rounded-xl p-5 shadow-sm space-y-5 xl:sticky xl:top-6">
        <div className="space-y-2 border-b border-[#E6E4DC] pb-4">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 text-[11px] font-mono uppercase tracking-[0.12em] bg-[#F5F5F0] text-[#355563] border border-[#E0DDD3] rounded-sm">
              <Droplets className="w-3 h-3" />
              {item.kind === 'rio' ? 'Rio Bíblico' : 'Mar / Lago Bíblico'}
            </span>
            <button
              type="button"
              onClick={() => onCenterOnCoords(item.labelLat, item.labelLon, 3.6)}
              className="text-[11px] font-medium text-[#2C3B24] underline decoration-[#A6843E]/60 underline-offset-4"
            >
              Centralizar
            </button>
          </div>
          <h3 className="font-serif text-3xl text-[#1D2618] leading-tight">{item.name}</h3>
        </div>

        <p className="text-sm text-[#2A3324] leading-relaxed">{item.description}</p>

        <ReferenceList
          references={item.references}
          placeName={item.name}
          hostBridge={hostBridge}
        />
      </aside>
    );
  }

  // Rota / Caminhada bíblica
  const route = selection.item;
  const metrics = computeRouteMetrics(route);

  return (
    <aside className="bg-white border border-[#E6E4DC] rounded-xl p-5 shadow-sm space-y-5 xl:sticky xl:top-6">
      <div className="space-y-2 border-b border-[#E6E4DC] pb-4">
        <span className="inline-flex items-center gap-1.5 px-2 py-0.5 text-[11px] font-mono uppercase tracking-[0.12em] bg-[#F5F5F0] text-[#2C3B24] border border-[#E0DDD3] rounded-sm">
          <Route className="w-3 h-3 text-[#A6843E]" />
          Rota Documentada
        </span>
        <h3 className="font-serif text-2xl text-[#1D2618] leading-snug">{route.title}</h3>
        <p className="text-xs text-[#5C6458]">
          Protagonista: <strong className="text-[#1D2618]">{route.characterOrEvent}</strong> ·{' '}
          {route.periodLabel}
        </p>
      </div>

      <div className="p-3 rounded-lg bg-[#FAFAF7] border border-[#E6E4DC] space-y-1">
        <span className="text-[10px] font-mono uppercase tracking-[0.14em] text-[#6B7267]">
          Distância geodésica acumulada entre pontos
        </span>
        <p className="text-lg font-mono font-semibold text-[#2C3B24] tabular-nums">
          {metrics.totalGeodesicKm.toLocaleString('pt-BR')} km
        </p>
        <p className="text-xs text-[#5C6458] leading-relaxed">
          {route.documentedDistanceNote}
        </p>
      </div>

      <p className="text-sm text-[#2A3324] leading-relaxed">{route.historicalSummary}</p>

      <div className="space-y-2">
        <h4 className="text-[11px] font-mono uppercase tracking-[0.16em] text-[#5C6458]">
          Itinerário e trechos
        </h4>
        <ol className="space-y-2">
          {route.waypoints.map((wp, idx) => {
            const segment = idx > 0 ? metrics.segments[idx - 1] : null;
            const linkedPlace = wp.placeId
              ? allPlaces.find((p) => p.id === wp.placeId)
              : undefined;

            return (
              <li
                key={`itin-${idx}-${wp.label}`}
                className="p-2.5 rounded-lg bg-[#FAFAF7] border border-[#E6E4DC] flex items-center justify-between gap-2"
              >
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-[#1D2618]">
                    <span className="font-mono text-[#A6843E] mr-1.5">{idx + 1}.</span>
                    {wp.label}
                  </p>
                  <p className="text-[11px] text-[#5C6458] mt-0.5">
                    {wp.biblicalRef}
                    {segment && (
                      <span className="font-mono tabular-nums text-[#2C3B24] ml-2">
                        +{segment.distanceKm.toLocaleString('pt-BR')} km
                      </span>
                    )}
                  </p>
                </div>

                {linkedPlace ? (
                  <button
                    type="button"
                    onClick={() => {
                      onSelectPlaceById(linkedPlace.id);
                      onCenterOnCoords(linkedPlace.lat, linkedPlace.lon, 4.2);
                    }}
                    className="shrink-0 text-[11px] font-medium px-2 py-1 rounded border border-[#D8D4C8] bg-white text-[#2C3B24] hover:border-[#2C3B24]"
                  >
                    Ficha
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => onCenterOnCoords(wp.lat, wp.lon, 3.8)}
                    className="shrink-0 text-[11px] font-medium px-2 py-1 rounded border border-[#D8D4C8] bg-white text-[#5C6458] hover:text-[#2C3B24]"
                  >
                    Focar
                  </button>
                )}
              </li>
            );
          })}
        </ol>
      </div>

      <p className="text-[11px] text-[#6B7267] border-t border-[#E6E4DC] pt-3 leading-relaxed">
        Fonte: {route.sourceCitation}
      </p>
    </aside>
  );
}
