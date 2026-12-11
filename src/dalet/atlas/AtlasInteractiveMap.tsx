import {
  useCallback,
  useMemo,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import {
  Compass,
  Layers,
  Maximize2,
  Mountain,
  Navigation,
  RotateCcw,
  Swords,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { COASTLINE_LAND_POLYGONS } from './atlasData';
import type {
  AtlasHydrographyFeature,
  AtlasJourneyRoute,
  AtlasKingdomTerritory,
  AtlasLayerId,
  AtlasPlaceNode,
} from './contracts';

const SVG_WIDTH = 1000;
const SVG_HEIGHT = 540;

const LON_MIN = 10.5;
const LON_MAX = 48.0;
const LAT_MIN = 26.5;
const LAT_MAX = 43.2;

export type AtlasSelectionTarget =
  | { kind: 'place'; item: AtlasPlaceNode }
  | { kind: 'territory'; item: AtlasKingdomTerritory }
  | { kind: 'hydrography'; item: AtlasHydrographyFeature }
  | { kind: 'route'; item: AtlasJourneyRoute };

export interface AtlasCameraPreset {
  id: string;
  label: string;
  centerLat: number;
  centerLon: number;
  zoom: number;
}

export const ATLAS_CAMERA_PRESETS: AtlasCameraPreset[] = [
  { id: 'all', label: 'Mundo Bíblico', centerLat: 34.85, centerLon: 29.25, zoom: 1 },
  { id: 'canaan', label: 'Terra de Israel / Canaã', centerLat: 32.15, centerLon: 35.25, zoom: 5.5 },
  { id: 'aegean', label: 'Grécia & Ásia Menor', centerLat: 38.4, centerLon: 25.0, zoom: 2.3 },
  { id: 'mesopotamia', label: 'Egito & Mesopotâmia', centerLat: 33.0, centerLon: 39.2, zoom: 1.9 },
];

export function projectLatLon(lat: number, lon: number): { x: number; y: number } {
  const x = ((lon - LON_MIN) / (LON_MAX - LON_MIN)) * SVG_WIDTH;
  const y = ((LAT_MAX - lat) / (LAT_MAX - LAT_MIN)) * SVG_HEIGHT;
  return { x, y };
}

function coordsToSvgPoints(coords: Array<[number, number]>): string {
  return coords
    .map(([lat, lon]) => {
      const { x, y } = projectLatLon(lat, lon);
      return `${x.toFixed(2)},${y.toFixed(2)}`;
    })
    .join(' ');
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

interface AtlasInteractiveMapProps {
  places: AtlasPlaceNode[];
  territories: AtlasKingdomTerritory[];
  hydrography: AtlasHydrographyFeature[];
  activeRoute: AtlasJourneyRoute | null;
  activeLayers: Record<AtlasLayerId, boolean>;
  onToggleLayer: (layer: AtlasLayerId) => void;
  selection: AtlasSelectionTarget | null;
  onSelect: (target: AtlasSelectionTarget) => void;
  cameraRequest: { centerLat: number; centerLon: number; zoom: number; nonce: number } | null;
}

const LAYER_LABELS: Array<{ id: AtlasLayerId; label: string }> = [
  { id: 'reinos_fronteiras', label: 'Reinos & Fronteiras' },
  { id: 'hidrografia_relevo', label: 'Rios, Mares & Montes' },
  { id: 'cidades', label: 'Cidades' },
  { id: 'batalhas_eventos', label: 'Batalhas & Eventos' },
  { id: 'rotas', label: 'Rotas & Caminhadas' },
];

export function AtlasInteractiveMap({
  places,
  territories,
  hydrography,
  activeRoute,
  activeLayers,
  onToggleLayer,
  selection,
  onSelect,
  cameraRequest,
}: AtlasInteractiveMapProps) {
  const [zoom, setZoom] = useState<number>(1.15);
  const [centerSvg, setCenterSvg] = useState<{ x: number; y: number }>(() =>
    projectLatLon(34.5, 31.0),
  );
  const [lastHandledNonce, setLastHandledNonce] = useState<number>(-1);
  const [hoveredLabel, setHoveredLabel] = useState<string | null>(null);

  // Sync explicit camera navigation requests cleanly without resetting user zoom unnecessarily
  if (cameraRequest && cameraRequest.nonce !== lastHandledNonce) {
    setLastHandledNonce(cameraRequest.nonce);
    setZoom(clamp(cameraRequest.zoom, 1, 8));
    setCenterSvg(projectLatLon(cameraRequest.centerLat, cameraRequest.centerLon));
  }

  const dragStateRef = useRef<{
    dragging: boolean;
    startClientX: number;
    startClientY: number;
    startCenterX: number;
    startCenterY: number;
  } | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);

  const viewBox = useMemo(() => {
    const vw = SVG_WIDTH / zoom;
    const vh = SVG_HEIGHT / zoom;
    const vx = clamp(centerSvg.x - vw / 2, -60, SVG_WIDTH - vw + 60);
    const vy = clamp(centerSvg.y - vh / 2, -40, SVG_HEIGHT - vh + 40);
    return { vx, vy, vw, vh };
  }, [centerSvg, zoom]);

  // Fator de escala inverso para manter marcadores, traços e tipografia nítidos em qualquer zoom
  const s = 1 / zoom;

  const handleZoomIn = useCallback(() => {
    setZoom((prev) => clamp(Number((prev * 1.45).toFixed(2)), 1, 8));
  }, []);

  const handleZoomOut = useCallback(() => {
    setZoom((prev) => clamp(Number((prev / 1.45).toFixed(2)), 1, 8));
  }, []);

  const handleApplyPreset = useCallback((preset: AtlasCameraPreset) => {
    setZoom(preset.zoom);
    setCenterSvg(projectLatLon(preset.centerLat, preset.centerLon));
  }, []);

  const handlePointerDown = useCallback(
    (event: ReactPointerEvent<SVGSVGElement>) => {
      if ((event.target as HTMLElement)?.closest('[data-atlas-interactive="true"]')) {
        return;
      }
      event.currentTarget.setPointerCapture(event.pointerId);
      dragStateRef.current = {
        dragging: true,
        startClientX: event.clientX,
        startClientY: event.clientY,
        startCenterX: centerSvg.x,
        startCenterY: centerSvg.y,
      };
    },
    [centerSvg.x, centerSvg.y],
  );

  const handlePointerMove = useCallback(
    (event: ReactPointerEvent<SVGSVGElement>) => {
      const drag = dragStateRef.current;
      const svgEl = svgRef.current;
      if (!drag?.dragging || !svgEl) return;

      const rect = svgEl.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;

      const deltaSvgX = ((event.clientX - drag.startClientX) / rect.width) * viewBox.vw;
      const deltaSvgY = ((event.clientY - drag.startClientY) / rect.height) * viewBox.vh;

      setCenterSvg({
        x: clamp(drag.startCenterX - deltaSvgX, 0, SVG_WIDTH),
        y: clamp(drag.startCenterY - deltaSvgY, 0, SVG_HEIGHT),
      });
    },
    [viewBox.vh, viewBox.vw],
  );

  const handlePointerUp = useCallback((event: ReactPointerEvent<SVGSVGElement>) => {
    if (dragStateRef.current?.dragging) {
      dragStateRef.current = null;
      try {
        event.currentTarget.releasePointerCapture(event.pointerId);
      } catch {
        // Ignora caso já liberado
      }
    }
  }, []);

  // Barra de escala cartográfica aproximada (km no paralelo ~33°N)
  const scaleBar = useMemo(() => {
    const lonSpanVisible = (viewBox.vw / SVG_WIDTH) * (LON_MAX - LON_MIN);
    const kmVisible = lonSpanVisible * 93.2; // 1° lon a ~33°N ≈ 93.2 km
    const targetKm = kmVisible * 0.16;
    const niceSteps = [25, 50, 100, 200, 400, 600, 1000];
    const barKm =
      niceSteps.find((step) => step >= targetKm) ?? niceSteps[niceSteps.length - 1];
    const barPercent = Math.min(28, (barKm / kmVisible) * 100);
    return { barKm, barPercent };
  }, [viewBox.vw]);

  const visiblePlaces = useMemo(() => {
    return places.filter((place) => {
      if (place.category === 'cidade') return activeLayers.cidades;
      if (place.category === 'monte') return activeLayers.hidrografia_relevo;
      if (place.category === 'batalha' || place.category === 'acontecimento') {
        return activeLayers.batalhas_eventos;
      }
      return true;
    });
  }, [activeLayers, places]);

  const graticuleLatitudes = [30, 35, 40];
  const graticuleLongitudes = [15, 20, 25, 30, 35, 40, 45];

  return (
    <div className="bg-white dark:bg-[#1D2320] border border-[#E6E4DC] dark:border-[#323B36] rounded-xl shadow-[0_12px_36px_-18px_rgba(44,59,36,0.16)] overflow-hidden">
      {/* Barra superior: camadas & enquadramentos regionais */}
      <div className="px-4 py-3 border-b border-[#E6E4DC] dark:border-[#323B36] bg-[#FAFAF7] dark:bg-[#242B27] flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-[0.16em] text-[#5C6458] dark:text-[#A4ADA6] mr-1">
            <Layers className="w-3.5 h-3.5 text-[#A6843E] dark:text-[#DFB85C]" />
            Camadas
          </span>
          {LAYER_LABELS.map((layer) => {
            const active = activeLayers[layer.id];
            return (
              <button
                key={layer.id}
                type="button"
                onClick={() => onToggleLayer(layer.id)}
                className={`px-2.5 py-1 text-xs font-medium rounded-md border transition-colors ${
                  active
                    ? 'bg-[#2C3B24] dark:bg-[#6BC2B2] text-[#F5F5F0] dark:text-[#131715] border-[#2C3B24] dark:border-[#6BC2B2]'
                    : 'bg-white dark:bg-[#1D2320] text-[#5C6458] dark:text-[#B5BDB6] border-[#E0DDD3] dark:border-[#3B453F] hover:border-[#2C3B24]/40 dark:hover:border-[#6BC2B2]/60'
                }`}
              >
                {layer.label}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {ATLAS_CAMERA_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => handleApplyPreset(preset)}
              className="px-2.5 py-1 text-[11px] font-medium rounded-md border border-[#E0DDD3] dark:border-[#3B453F] bg-white dark:bg-[#1D2320] text-[#2C3B24] dark:text-[#82D0C2] hover:border-[#A6843E] dark:hover:border-[#DFB85C] hover:bg-[#F5F5F0] dark:hover:bg-[#2A322E] transition-colors"
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      {/* Área do mapa cartográfico */}
      <div className="relative bg-[#DCE6EA] dark:bg-[#182228] select-none">
        <svg
          ref={svgRef}
          viewBox={`${viewBox.vx} ${viewBox.vy} ${viewBox.vw} ${viewBox.vh}`}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className="w-full h-[420px] sm:h-[500px] lg:h-[540px] cursor-grab active:cursor-grabbing block touch-none"
          role="img"
          aria-label="Mapa interativo do Atlas Bíblico"
        >
          <defs>
            <pattern
              id="atlas-sea-hatch"
              width={16 * s}
              height={16 * s}
              patternUnits="userSpaceOnUse"
            >
              <circle
                cx={4 * s}
                cy={4 * s}
                r={0.6 * s}
                className="fill-[#9DB4BE] dark:fill-[#314550]"
                opacity="0.35"
              />
            </pattern>
          </defs>

          {/* Fundo marítimo */}
          <rect
            x={-200}
            y={-200}
            width={SVG_WIDTH + 400}
            height={SVG_HEIGHT + 400}
            className="fill-[#DCE6EA] dark:fill-[#182228]"
          />
          <rect
            x={-200}
            y={-200}
            width={SVG_WIDTH + 400}
            height={SVG_HEIGHT + 400}
            fill="url(#atlas-sea-hatch)"
          />

          {/* Massas continentais e ilhas (WGS84 simplificado) */}
          <g>
            {COASTLINE_LAND_POLYGONS.map((polygon, idx) => (
              <polygon
                key={`land-${idx}`}
                points={coordsToSvgPoints(polygon)}
                className="fill-[#F3EFE4] stroke-[#C5BEAA] dark:fill-[#262C26] dark:stroke-[#485449]"
                strokeWidth={1.1 * s}
                strokeLinejoin="round"
              />
            ))}
          </g>

          {/* Grade de coordenadas cartográficas (graticule) */}
          <g pointerEvents="none" opacity={0.4}>
            {graticuleLatitudes.map((lat) => {
              const { y } = projectLatLon(lat, LON_MIN);
              return (
                <g key={`lat-${lat}`}>
                  <line
                    x1={0}
                    y1={y}
                    x2={SVG_WIDTH}
                    y2={y}
                    className="stroke-[#8C999E] dark:stroke-[#546770]"
                    strokeWidth={0.6 * s}
                    strokeDasharray={`${3 * s} ${4 * s}`}
                  />
                  <text
                    x={viewBox.vx + 10 * s}
                    y={y - 3 * s}
                    fontSize={9 * s}
                    fontFamily="JetBrains Mono, monospace"
                    className="fill-[#5C6458] dark:fill-[#93A3A8]"
                  >
                    {lat}°N
                  </text>
                </g>
              );
            })}
            {graticuleLongitudes.map((lon) => {
              const { x } = projectLatLon(LAT_MIN, lon);
              return (
                <g key={`lon-${lon}`}>
                  <line
                    x1={x}
                    y1={0}
                    x2={x}
                    y2={SVG_HEIGHT}
                    className="stroke-[#8C999E] dark:stroke-[#546770]"
                    strokeWidth={0.6 * s}
                    strokeDasharray={`${3 * s} ${4 * s}`}
                  />
                  <text
                    x={x + 3 * s}
                    y={viewBox.vy + 14 * s}
                    fontSize={9 * s}
                    fontFamily="JetBrains Mono, monospace"
                    className="fill-[#5C6458] dark:fill-[#93A3A8]"
                  >
                    {lon}°E
                  </text>
                </g>
              );
            })}
          </g>

          {/* Camada de reinos, regiões e fronteiras históricas */}
          {activeLayers.reinos_fronteiras && (
            <g>
              {territories.map((territory) => {
                const isSelected =
                  selection?.kind === 'territory' && selection.item.id === territory.id;
                const labelPos = projectLatLon(territory.labelLat, territory.labelLon);
                return (
                  <g
                    key={territory.id}
                    data-atlas-interactive="true"
                    className="cursor-pointer"
                    onClick={() => onSelect({ kind: 'territory', item: territory })}
                    onMouseEnter={() => setHoveredLabel(`${territory.name} · ${territory.periodLabel}`)}
                    onMouseLeave={() => setHoveredLabel(null)}
                  >
                    <polygon
                      points={coordsToSvgPoints(territory.polygonCoords)}
                      fill={territory.fillColor}
                      stroke={territory.strokeColor}
                      strokeWidth={(isSelected ? 2.2 : 1.2) * s}
                      strokeDasharray={isSelected ? undefined : `${5 * s} ${3 * s}`}
                    />
                    <text
                      x={labelPos.x}
                      y={labelPos.y}
                      textAnchor="middle"
                      fontSize={10 * s}
                      fontWeight={600}
                      fontFamily="Cormorant Garamond, Georgia, serif"
                      letterSpacing={`${0.8 * s}px`}
                      fill={territory.strokeColor}
                      strokeWidth={2 * s}
                      paintOrder="stroke"
                      className="stroke-transparent dark:stroke-[#1B211C] dark:fill-[#EAE4D2]"
                      opacity={0.92}
                    >
                      {territory.name.toUpperCase()}
                    </text>
                  </g>
                );
              })}
            </g>
          )}

          {/* Camada de hidrografia: rios e mares */}
          {activeLayers.hidrografia_relevo && (
            <g>
              {hydrography.map((feature) => {
                const isSelected =
                  selection?.kind === 'hydrography' && selection.item.id === feature.id;
                const labelPos = projectLatLon(feature.labelLat, feature.labelLon);

                if (feature.closed) {
                  return (
                    <g
                      key={feature.id}
                      data-atlas-interactive="true"
                      className="cursor-pointer"
                      onClick={() => onSelect({ kind: 'hydrography', item: feature })}
                      onMouseEnter={() => setHoveredLabel(feature.name)}
                      onMouseLeave={() => setHoveredLabel(null)}
                    >
                      <polygon
                        points={coordsToSvgPoints(feature.coords)}
                        className={
                          isSelected
                            ? 'fill-[#779EB2] stroke-[#2C3B24] dark:fill-[#497B92] dark:stroke-[#6BC2B2]'
                            : 'fill-[#96B8C9] stroke-[#4E7587] dark:fill-[#2D5062] dark:stroke-[#628EA4]'
                        }
                        strokeWidth={(isSelected ? 1.8 : 1.1) * s}
                      />
                      <text
                        x={labelPos.x + 8 * s}
                        y={labelPos.y}
                        fontSize={8.5 * s}
                        fontStyle="italic"
                        fontFamily="Plus Jakarta Sans, sans-serif"
                        className="fill-[#2E4C59] dark:fill-[#9ED0E3]"
                      >
                        {feature.name}
                      </text>
                    </g>
                  );
                }

                return (
                  <g
                    key={feature.id}
                    data-atlas-interactive="true"
                    className="cursor-pointer"
                    onClick={() => onSelect({ kind: 'hydrography', item: feature })}
                    onMouseEnter={() => setHoveredLabel(feature.name)}
                    onMouseLeave={() => setHoveredLabel(null)}
                  >
                    <polyline
                      points={coordsToSvgPoints(feature.coords)}
                      fill="none"
                      className={
                        isSelected
                          ? 'stroke-[#2C3B24] dark:stroke-[#6BC2B2]'
                          : 'stroke-[#58869B] dark:stroke-[#4F839B]'
                      }
                      strokeWidth={(isSelected ? 3.2 : 2) * s}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <text
                      x={labelPos.x + 5 * s}
                      y={labelPos.y - 3 * s}
                      fontSize={8.5 * s}
                      fontStyle="italic"
                      fontFamily="Plus Jakarta Sans, sans-serif"
                      className="fill-[#355563] dark:fill-[#9ED0E3]"
                    >
                      {feature.name}
                    </text>
                  </g>
                );
              })}
            </g>
          )}

          {/* Rótulos geográficos de referência marítima */}
          <g pointerEvents="none" opacity={0.65}>
            <text
              x={projectLatLon(33.8, 22.0).x}
              y={projectLatLon(33.8, 22.0).y}
              fontSize={11 * s}
              fontFamily="Cormorant Garamond, Georgia, serif"
              fontStyle="italic"
              letterSpacing={`${2 * s}px`}
              className="fill-[#46626E] dark:fill-[#8CB3C4]"
            >
              MAR MEDITERRÂNEO (MAR GRANDE)
            </text>
            <text
              x={projectLatLon(27.8, 33.4).x}
              y={projectLatLon(27.8, 33.4).y}
              fontSize={9 * s}
              fontFamily="Cormorant Garamond, Georgia, serif"
              fontStyle="italic"
              className="fill-[#46626E] dark:fill-[#8CB3C4]"
            >
              Mar Vermelho
            </text>
          </g>

          {/* Camada de rotas bíblicas e caminhadas */}
          {activeLayers.rotas && activeRoute && (
            <g>
              <polyline
                data-atlas-interactive="true"
                onClick={() => onSelect({ kind: 'route', item: activeRoute })}
                points={coordsToSvgPoints(
                  activeRoute.waypoints.map((w) => [w.lat, w.lon] as [number, number]),
                )}
                fill="none"
                stroke={activeRoute.strokeColor}
                strokeWidth={2.5 * s}
                strokeDasharray={`${6 * s} ${3 * s}`}
                strokeLinecap="round"
                strokeLinejoin="round"
                className="cursor-pointer"
              />
              {activeRoute.waypoints.map((wp, idx) => {
                const pos = projectLatLon(wp.lat, wp.lon);
                const linkedPlace = wp.placeId
                  ? places.find((p) => p.id === wp.placeId)
                  : undefined;

                return (
                  <g
                    key={`wp-${idx}-${wp.label}`}
                    data-atlas-interactive="true"
                    className="cursor-pointer"
                    onClick={() => {
                      if (linkedPlace) {
                        onSelect({ kind: 'place', item: linkedPlace });
                      } else {
                        onSelect({ kind: 'route', item: activeRoute });
                      }
                    }}
                    onMouseEnter={() => setHoveredLabel(`${idx + 1}. ${wp.label} (${wp.biblicalRef})`)}
                    onMouseLeave={() => setHoveredLabel(null)}
                  >
                    <circle
                      cx={pos.x}
                      cy={pos.y}
                      r={7 * s}
                      className="fill-[#FFFFFF] dark:fill-[#1D2320]"
                      stroke={activeRoute.strokeColor}
                      strokeWidth={1.6 * s}
                    />
                    <text
                      x={pos.x}
                      y={pos.y + 3 * s}
                      textAnchor="middle"
                      fontSize={7.5 * s}
                      fontWeight={700}
                      fontFamily="JetBrains Mono, monospace"
                      fill={activeRoute.strokeColor}
                    >
                      {idx + 1}
                    </text>
                  </g>
                );
              })}
            </g>
          )}

          {/* Marcadores de cidades, montes, batalhas e acontecimentos */}
          <g>
            {visiblePlaces.map((place) => {
              const pos = projectLatLon(place.lat, place.lon);
              const isSelected =
                selection?.kind === 'place' && selection.item.id === place.id;

              const strokeColor =
                place.category === 'batalha'
                  ? '#8B4A39'
                  : place.category === 'monte'
                    ? '#5B6C4E'
                    : place.category === 'acontecimento'
                      ? '#A6843E'
                      : '#2C3B24';

              const fillColor = isSelected ? '#A6843E' : '#FFFFFF';

              return (
                <g
                  key={place.id}
                  data-atlas-interactive="true"
                  className="cursor-pointer"
                  onClick={() => onSelect({ kind: 'place', item: place })}
                  onMouseEnter={() =>
                    setHoveredLabel(`${place.name} · ${place.regionName}`)
                  }
                  onMouseLeave={() => setHoveredLabel(null)}
                >
                  {isSelected && (
                    <circle
                      cx={pos.x}
                      cy={pos.y}
                      r={10 * s}
                      fill="none"
                      stroke="#A6843E"
                      strokeWidth={1.5 * s}
                      opacity={0.75}
                    />
                  )}

                  {place.category === 'monte' ? (
                    <polygon
                      points={`${pos.x},${pos.y - 6.5 * s} ${pos.x + 6 * s},${pos.y + 4.5 * s} ${pos.x - 6 * s},${pos.y + 4.5 * s}`}
                      fill={isSelected ? '#5B6C4E' : '#DCE4D3'}
                      stroke={strokeColor}
                      strokeWidth={1.5 * s}
                    />
                  ) : place.category === 'batalha' ? (
                    <polygon
                      points={`${pos.x},${pos.y - 6 * s} ${pos.x + 6 * s},${pos.y} ${pos.x},${pos.y + 6 * s} ${pos.x - 6 * s},${pos.y}`}
                      fill={isSelected ? '#8B4A39' : '#F8EAE6'}
                      stroke={strokeColor}
                      strokeWidth={1.5 * s}
                    />
                  ) : place.category === 'acontecimento' ? (
                    <rect
                      x={pos.x - 4.5 * s}
                      y={pos.y - 4.5 * s}
                      width={9 * s}
                      height={9 * s}
                      rx={1.5 * s}
                      fill={isSelected ? '#A6843E' : '#FBF5E6'}
                      stroke={strokeColor}
                      strokeWidth={1.5 * s}
                    />
                  ) : (
                    <circle
                      cx={pos.x}
                      cy={pos.y}
                      r={4.6 * s}
                      fill={fillColor}
                      stroke={strokeColor}
                      className={
                        isSelected
                          ? 'dark:fill-[#DFB85C] dark:stroke-[#6BC2B2]'
                          : 'dark:fill-[#1D2320] dark:stroke-[#6BC2B2]'
                      }
                      strokeWidth={1.8 * s}
                    />
                  )}

                  {/* Rótulo da localidade com halo adaptativo */}
                  <text
                    x={pos.x + 7 * s}
                    y={pos.y + 3 * s}
                    fontSize={9.5 * s}
                    fontWeight={isSelected ? 700 : 600}
                    fontFamily="Plus Jakarta Sans, sans-serif"
                    className="fill-[#1D2618] stroke-[#F3EFE4] dark:fill-[#F0EDE4] dark:stroke-[#1B211C]"
                    strokeWidth={2.5 * s}
                    paintOrder="stroke"
                  >
                    {place.name}
                  </text>
                </g>
              );
            })}
          </g>
        </svg>

        {/* Controles flutuantes de zoom e reset */}
        <div className="absolute top-3 right-3 flex flex-col gap-1 bg-white/95 dark:bg-[#1D2320]/95 backdrop-blur-sm border border-[#E6E4DC] dark:border-[#323B36] rounded-lg p-1 shadow-sm">
          <button
            type="button"
            onClick={handleZoomIn}
            title="Aproximar mapa"
            aria-label="Aproximar mapa"
            className="p-1.5 rounded hover:bg-[#F5F5F0] dark:hover:bg-[#2A322E] text-[#2C3B24] dark:text-[#82D0C2] transition-colors"
          >
            <ZoomIn className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={handleZoomOut}
            title="Afastar mapa"
            aria-label="Afastar mapa"
            className="p-1.5 rounded hover:bg-[#F5F5F0] dark:hover:bg-[#2A322E] text-[#2C3B24] dark:text-[#82D0C2] transition-colors"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
          <div className="h-px bg-[#E6E4DC] dark:bg-[#323B36] mx-1" />
          <button
            type="button"
            onClick={() => handleApplyPreset(ATLAS_CAMERA_PRESETS[0])}
            title="Enquadramento completo"
            aria-label="Enquadramento completo"
            className="p-1.5 rounded hover:bg-[#F5F5F0] dark:hover:bg-[#2A322E] text-[#5C6458] dark:text-[#A4ADA6] hover:text-[#2C3B24] dark:hover:text-[#F0EDE4] transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>

        {/* Rosa dos ventos e zoom numérico */}
        <div className="absolute top-3 left-3 flex items-center gap-2 bg-white/90 dark:bg-[#1D2320]/90 backdrop-blur-sm border border-[#E6E4DC] dark:border-[#323B36] rounded-md px-2.5 py-1.5 text-[11px] font-mono text-[#2C3B24] dark:text-[#82D0C2]">
          <Compass className="w-3.5 h-3.5 text-[#A6843E] dark:text-[#DFB85C]" />
          <span className="tabular-nums">Zoom {zoom.toFixed(1)}×</span>
          {hoveredLabel && (
            <>
              <span className="text-[#C8C3B4] dark:text-[#4D5852]">|</span>
              <span className="font-sans font-medium text-[#1D2618] dark:text-[#F0EDE4] truncate max-w-[220px]">
                {hoveredLabel}
              </span>
            </>
          )}
        </div>

        {/* Escala cartográfica + legenda de símbolos */}
        <div className="px-4 py-2.5 bg-[#FAFAF7] dark:bg-[#242B27] border-t border-[#E6E4DC] dark:border-[#323B36] flex flex-wrap items-center justify-between gap-3 text-[11px] text-[#5C6458] dark:text-[#B5BDB6]">
          <div className="flex flex-wrap items-center gap-4">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full border-2 border-[#2C3B24] dark:border-[#6BC2B2] bg-white dark:bg-[#1D2320] inline-block" />
              Cidade
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Mountain className="w-3.5 h-3.5 text-[#5B6C4E] dark:text-[#8BB07B]" />
              Monte / Relevo
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Swords className="w-3.5 h-3.5 text-[#8B4A39] dark:text-[#E2907E]" />
              Batalha
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Navigation className="w-3.5 h-3.5 text-[#A6843E] dark:text-[#DFB85C]" />
              Acontecimento / Rota
            </span>
          </div>

          <div className="flex items-center gap-2 font-mono tabular-nums">
            <Maximize2 className="w-3 h-3 text-[#A6843E] dark:text-[#DFB85C]" />
            <span>Escala aprox.:</span>
            <div className="flex items-center gap-1.5">
              <span
                className="h-1.5 bg-[#2C3B24] dark:bg-[#6BC2B2] inline-block"
                style={{ width: `${Math.max(28, Math.round(scaleBar.barPercent * 2.4))}px` }}
              />
              <span>{scaleBar.barKm} km</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
