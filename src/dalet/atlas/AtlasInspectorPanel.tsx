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
      <h4 className="text-[11px] font-mono uppercase tracking-[0.16em] text-[#5C6458] dark:text-[#9AA39C]">
        Referências bíblicas relacionadas
      </h4>
      <div className="space-y-2">
        {references.map((ref) => (
          <div
            key={`${ref.bookId}-${ref.chapter}-${ref.verse}`}
            className="p-2.5 rounded-lg bg-[#FAFAF7] border border-[#E6E4DC] flex items-start justify-between gap-2 dark:bg-[#242B27] dark:border-[#323B36]"
          >
            <div>
              <p className="text-xs font-semibold text-[#2C3B24] dark:text-[#82D0C2]">
                {ref.bookName} {ref.chapter}:{ref.verse}
              </p>
              <p className="text-xs text-[#5C6458] mt-0.5 leading-relaxed dark:text-[#C2C7C0]">{ref.note}</p>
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
              className="shrink-0 inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium rounded border border-[#D8D4C8] bg-white text-[#2C3B24] hover:border-[#2C3B24] transition-colors dark:border-[#3A453F] dark:bg-[#1D2320] dark:text-[#6BC2B2] dark:hover:border-[#6BC2B2]"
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
      <aside className="bg-white border border-[#E6E4DC] rounded-xl p-6 shadow-sm xl:sticky xl:top-6 dark:bg-[#1D2320] dark:border-[#323B36]">
        <div className="flex items-center gap-2 text-[#A6843E] mb-2 dark:text-[#DFB85C]">
          <Compass className="w-4 h-4" />
          <span className="text-[11px] font-mono uppercase tracking-[0.16em]">
            Ficha Geográfica
          </span>
        </div>
        <h3 className="font-serif text-2xl text-[#1D2618] dark:text-[#F0EDE4]">
          Selecione um ponto no mapa
        </h3>
        <p className="text-sm text-[#5C6458] mt-2 leading-relaxed dark:text-[#C2C7C0]">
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
      <aside className="bg-white border border-[#E6E4DC] rounded-xl p-5 shadow-sm space-y-5 xl:sticky xl:top-6 dark:bg-[#1D2320] dark:border-[#323B36]">
        <div className="space-y-2 border-b border-[#E6E4DC] pb-4 dark:border-[#323B36]">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 text-[11px] font-mono uppercase tracking-[0.12em] bg-[#F5F5F0] text-[#2C3B24] border border-[#E0DDD3] rounded-sm dark:bg-[#242B27] dark:text-[#82D0C2] dark:border-[#3A453F]">
              <CategoryIcon className="w-3 h-3 text-[#A6843E] dark:text-[#DFB85C]" />
              {CATEGORY_LABELS[place.category] ?? place.category}
            </span>
            <button
              type="button"
              onClick={() => onCenterOnCoords(place.lat, place.lon, 5.2)}
              className="text-[11px] font-medium text-[#2C3B24] underline decoration-[#A6843E]/60 underline-offset-4 hover:text-[#A6843E] dark:text-[#6BC2B2] dark:decoration-[#DFB85C]/60 dark:hover:text-[#DFB85C]"
            >
              Aproximar no mapa
            </button>
          </div>

          <h3 className="font-serif text-3xl text-[#1D2618] leading-tight dark:text-[#F0EDE4]">
            {place.name}
          </h3>
          {place.ancientOrAlternateName && (
            <p className="text-xs text-[#6B7267] italic dark:text-[#9AA39C]">{place.ancientOrAlternateName}</p>
          )}
        </div>

        {/* Coordenadas e metadados */}
        <div className="grid grid-cols-2 gap-2.5 text-xs">
          <div className="p-2.5 rounded-lg bg-[#FAFAF7] border border-[#E6E4DC] dark:bg-[#242B27] dark:border-[#323B36]">
            <span className="block text-[10px] font-mono uppercase tracking-[0.12em] text-[#6B7267] dark:text-[#9AA39C]">
              Coordenadas WGS84
            </span>
            <span className="mt-1 block font-mono text-[#1D2618] tabular-nums dark:text-[#F0EDE4]">
              {place.lat.toFixed(4)}° N, {place.lon.toFixed(4)}° E
            </span>
          </div>
          <div className="p-2.5 rounded-lg bg-[#FAFAF7] border border-[#E6E4DC] dark:bg-[#242B27] dark:border-[#323B36]">
            <span className="block text-[10px] font-mono uppercase tracking-[0.12em] text-[#6B7267] dark:text-[#9AA39C]">
              Região Histórica
            </span>
            <span className="mt-1 block font-medium text-[#1D2618] dark:text-[#F0EDE4]">
              {place.regionName}
            </span>
          </div>
        </div>

        <p className="text-xs font-mono text-[#5C6458] bg-[#F5F5F0] px-3 py-2 rounded-md border border-[#E6E4DC] dark:text-[#C2C7C0] dark:bg-[#242B27] dark:border-[#323B36]">
          {place.elevationOrTypeNote}
        </p>

        <div className="space-y-2">
          <h4 className="text-[11px] font-mono uppercase tracking-[0.16em] text-[#5C6458] dark:text-[#9AA39C]">
            Ficha Histórica
          </h4>
          <p className="text-sm text-[#2A3324] leading-relaxed dark:text-[#D5DAD2]">
            {place.historicalSummary}
          </p>
          {place.eventOrBattleDetail && (
            <p className="text-xs text-[#5C6458] bg-[#FAFAF7] p-3 rounded-lg border border-[#E6E4DC] leading-relaxed dark:text-[#C2C7C0] dark:bg-[#242B27] dark:border-[#323B36]">
              {place.eventOrBattleDetail}
            </p>
          )}
        </div>

        <div className="flex flex-wrap gap-1.5">
          {place.periods.map((period) => (
            <span
              key={period}
              className="px-2 py-0.5 text-[11px] font-medium bg-[#FAFAF7] text-[#5C6458] border border-[#E0DDD3] rounded-sm dark:bg-[#242B27] dark:text-[#C2C7C0] dark:border-[#3A453F]"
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

        <p className="text-[11px] text-[#6B7267] border-t border-[#E6E4DC] pt-3 leading-relaxed dark:text-[#9AA39C] dark:border-[#323B36]">
          Fonte: {place.sourceCitation}
        </p>
      </aside>
    );
  }

  if (selection.kind === 'territory') {
    const territory = selection.item;
    return (
      <aside className="bg-white border border-[#E6E4DC] rounded-xl p-5 shadow-sm space-y-5 xl:sticky xl:top-6 dark:bg-[#1D2320] dark:border-[#323B36]">
        <div className="space-y-2 border-b border-[#E6E4DC] pb-4 dark:border-[#323B36]">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 text-[11px] font-mono uppercase tracking-[0.12em] bg-[#F5F5F0] text-[#2C3B24] border border-[#E0DDD3] rounded-sm dark:bg-[#242B27] dark:text-[#82D0C2] dark:border-[#3A453F]">
              <Flag className="w-3 h-3 text-[#A6843E] dark:text-[#DFB85C]" />
              Reino / Território
            </span>
            <button
              type="button"
              onClick={() => onCenterOnCoords(territory.labelLat, territory.labelLon, 2.4)}
              className="text-[11px] font-medium text-[#2C3B24] underline decoration-[#A6843E]/60 underline-offset-4 dark:text-[#6BC2B2]"
            >
              Centralizar
            </button>
          </div>
          <h3 className="font-serif text-3xl text-[#1D2618] leading-tight dark:text-[#F0EDE4]">
            {territory.name}
          </h3>
          <p className="text-xs font-mono text-[#A6843E] dark:text-[#DFB85C]">{territory.periodLabel}</p>
        </div>

        <p className="text-sm text-[#2A3324] leading-relaxed dark:text-[#D5DAD2]">{territory.description}</p>

        <ReferenceList
          references={territory.references}
          placeName={territory.name}
          hostBridge={hostBridge}
        />

        <p className="text-[11px] text-[#6B7267] border-t border-[#E6E4DC] pt-3 leading-relaxed dark:text-[#9AA39C] dark:border-[#323B36]">
          Fonte: {territory.sourceCitation}
        </p>
      </aside>
    );
  }

  if (selection.kind === 'hydrography') {
    const item = selection.item;
    return (
      <aside className="bg-white border border-[#E6E4DC] rounded-xl p-5 shadow-sm space-y-5 xl:sticky xl:top-6 dark:bg-[#1D2320] dark:border-[#323B36]">
        <div className="space-y-2 border-b border-[#E6E4DC] pb-4 dark:border-[#323B36]">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 text-[11px] font-mono uppercase tracking-[0.12em] bg-[#F5F5F0] text-[#355563] border border-[#E0DDD3] rounded-sm dark:bg-[#242B27] dark:text-[#78B4CE] dark:border-[#3A453F]">
              <Droplets className="w-3 h-3" />
              {item.kind === 'rio' ? 'Rio Bíblico' : 'Mar / Lago Bíblico'}
            </span>
            <button
              type="button"
              onClick={() => onCenterOnCoords(item.labelLat, item.labelLon, 3.6)}
              className="text-[11px] font-medium text-[#2C3B24] underline decoration-[#A6843E]/60 underline-offset-4 dark:text-[#6BC2B2]"
            >
              Centralizar
            </button>
          </div>
          <h3 className="font-serif text-3xl text-[#1D2618] leading-tight dark:text-[#F0EDE4]">{item.name}</h3>
        </div>

        <p className="text-sm text-[#2A3324] leading-relaxed dark:text-[#D5DAD2]">{item.description}</p>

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
    <aside className="bg-white border border-[#E6E4DC] rounded-xl p-5 shadow-sm space-y-5 xl:sticky xl:top-6 dark:bg-[#1D2320] dark:border-[#323B36]">
      <div className="space-y-2 border-b border-[#E6E4DC] pb-4 dark:border-[#323B36]">
        <span className="inline-flex items-center gap-1.5 px-2 py-0.5 text-[11px] font-mono uppercase tracking-[0.12em] bg-[#F5F5F0] text-[#2C3B24] border border-[#E0DDD3] rounded-sm dark:bg-[#242B27] dark:text-[#82D0C2] dark:border-[#3A453F]">
          <Route className="w-3 h-3 text-[#A6843E] dark:text-[#DFB85C]" />
          Rota Documentada
        </span>
        <h3 className="font-serif text-2xl text-[#1D2618] leading-snug dark:text-[#F0EDE4]">{route.title}</h3>
        <p className="text-xs text-[#5C6458] dark:text-[#C2C7C0]">
          Protagonista: <strong className="text-[#1D2618] dark:text-[#F0EDE4]">{route.characterOrEvent}</strong> ·{' '}
          {route.periodLabel}
        </p>
      </div>

      <div className="p-3 rounded-lg bg-[#FAFAF7] border border-[#E6E4DC] space-y-1 dark:bg-[#242B27] dark:border-[#323B36]">
        <span className="text-[10px] font-mono uppercase tracking-[0.14em] text-[#6B7267] dark:text-[#9AA39C]">
          Distância geodésica acumulada entre pontos
        </span>
        <p className="text-lg font-mono font-semibold text-[#2C3B24] tabular-nums dark:text-[#82D0C2]">
          {metrics.totalGeodesicKm.toLocaleString('pt-BR')} km
        </p>
        <p className="text-xs text-[#5C6458] leading-relaxed dark:text-[#C2C7C0]">
          {route.documentedDistanceNote}
        </p>
      </div>

      <p className="text-sm text-[#2A3324] leading-relaxed dark:text-[#D5DAD2]">{route.historicalSummary}</p>

      <div className="space-y-2">
        <h4 className="text-[11px] font-mono uppercase tracking-[0.16em] text-[#5C6458] dark:text-[#9AA39C]">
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
                className="p-2.5 rounded-lg bg-[#FAFAF7] border border-[#E6E4DC] flex items-center justify-between gap-2 dark:bg-[#242B27] dark:border-[#323B36]"
              >
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-[#1D2618] dark:text-[#F0EDE4]">
                    <span className="font-mono text-[#A6843E] mr-1.5 dark:text-[#DFB85C]">{idx + 1}.</span>
                    {wp.label}
                  </p>
                  <p className="text-[11px] text-[#5C6458] mt-0.5 dark:text-[#C2C7C0]">
                    {wp.biblicalRef}
                    {segment && (
                      <span className="font-mono tabular-nums text-[#2C3B24] ml-2 dark:text-[#82D0C2]">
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
                    className="shrink-0 text-[11px] font-medium px-2 py-1 rounded border border-[#D8D4C8] bg-white text-[#2C3B24] hover:border-[#2C3B24] dark:border-[#3A453F] dark:bg-[#1D2320] dark:text-[#6BC2B2] dark:hover:border-[#6BC2B2]"
                  >
                    Ficha
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => onCenterOnCoords(wp.lat, wp.lon, 3.8)}
                    className="shrink-0 text-[11px] font-medium px-2 py-1 rounded border border-[#D8D4C8] bg-white text-[#5C6458] hover:text-[#2C3B24] dark:border-[#3A453F] dark:bg-[#1D2320] dark:text-[#C2C7C0] dark:hover:text-[#F0EDE4]"
                  >
                    Focar
                  </button>
                )}
              </li>
            );
          })}
        </ol>
      </div>

      <p className="text-[11px] text-[#6B7267] border-t border-[#E6E4DC] pt-3 leading-relaxed dark:text-[#9AA39C] dark:border-[#323B36]">
        Fonte: {route.sourceCitation}
      </p>
    </aside>
  );
}
