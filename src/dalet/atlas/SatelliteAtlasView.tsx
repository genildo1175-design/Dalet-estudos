import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { BookOpen, Crosshair, Layers, Map as MapIcon, Minus, Plus, Satellite, X } from 'lucide-react';
import type { Map as MapLibreMap, Marker } from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import { COASTLINE_LAND_POLYGONS } from './atlasData';
import {
  MAP_CREDIT,
  OTHER_MAPS,
  PAUL_JOURNEYS,
  type JourneyMap,
  type MapStop,
} from './journeyMaps';

/**
 * Mapa bíblico moderno, no espírito do Google Maps (sem marca nem dados
 * do Google): fundo de mapa limpo do OpenFreeMap (dados OpenStreetMap,
 * gratuito, sem chave, crédito na tela) ou imagem de satélite Sentinel-2
 * da EOX (CC BY 4.0), alternável no botão Mapa/Satélite. Motor MapLibre
 * GL (código aberto): arrastar com inércia, pinçar e roda com zoom suave.
 * Rotas coloridas com traçado curvo e arredondado ligando as paradas na
 * ordem do relato (esquemático, dito no crédito), nomes das cidades em
 * português pela nossa lista. Se o fundo não carregar (sem rede), cai
 * para o contorno de costa desenhado, com aviso honesto.
 */

export interface SatelliteAtlasInitialFocus {
  mapId: string;
  lat: number;
  lon: number;
  zoom: number;
}

export interface SatelliteAtlasViewProps {
  onOpenPassage: (stop: MapStop) => void;
  /** Enquadramento vindo do mini-mapa do Leitor ou do Assistente. */
  initialFocus?: SatelliteAtlasInitialFocus | null;
}

type BasemapMode = 'mapa' | 'satelite';

const BASEMAP_STORAGE_KEY = 'dalet_atlas_basemap_v1';
const MAP_STYLE_URL = 'https://tiles.openfreemap.org/styles/liberty';
const SATELLITE_TILES =
  'https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless-2016_3857/default/g/{z}/{y}/{x}.jpg';
const MIN_ZOOM = 3.5;
const MAX_ZOOM = 12;

const SEA_LABELS: Array<{ name: string; lat: number; lon: number; size: number }> = [
  { name: 'MAR MEDITERRÂNEO', lat: 34.6, lon: 19.5, size: 14 },
  { name: 'MAR EGEU', lat: 38.6, lon: 25.3, size: 12 },
  { name: 'MAR NEGRO', lat: 43.4, lon: 34.5, size: 12 },
];

const REGION_LABELS: Array<{ name: string; lat: number; lon: number }> = [
  { name: 'MACEDÔNIA', lat: 41.2, lon: 22.2 },
  { name: 'ÁSIA MENOR', lat: 39.2, lon: 32.6 },
  { name: 'SÍRIA', lat: 35.4, lon: 38.6 },
  { name: 'JUDEIA', lat: 31.35, lon: 34.85 },
  { name: 'EGITO', lat: 27.2, lon: 30.6 },
  { name: 'ITÁLIA', lat: 42.9, lon: 13.2 },
  { name: 'CHIPRE', lat: 35.05, lon: 33.1 },
  { name: 'CRETA', lat: 35.35, lon: 24.9 },
];

interface SelectedStop {
  stop: MapStop;
  journey: JourneyMap;
}

/**
 * Curva suave (Catmull-Rom) passando por todas as paradas, para a rota
 * não parecer régua quebrada. Continua esquemática: liga as paradas na
 * ordem do relato, sem fingir a estrada antiga.
 */
function smoothRouteCoordinates(stops: MapStop[]): Array<[number, number]> {
  const pts = stops.map((s) => [s.lon, s.lat] as [number, number]);
  if (pts.length < 3) return pts;
  const out: Array<[number, number]> = [];
  const tension = 0.32;
  for (let i = 0; i < pts.length - 1; i += 1) {
    const p0 = pts[Math.max(0, i - 1)];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[Math.min(pts.length - 1, i + 2)];
    const steps = 18;
    for (let s = 0; s < steps; s += 1) {
      const t = s / steps;
      const t2 = t * t;
      const t3 = t2 * t;
      const catmull = (a: number, b: number, c: number, d: number) => {
        const m1 = (c - a) * tension;
        const m2 = (d - b) * tension;
        return (
          (2 * t3 - 3 * t2 + 1) * b +
          (t3 - 2 * t2 + t) * m1 +
          (-2 * t3 + 3 * t2) * c +
          (t3 - t2) * m2
        );
      };
      out.push([
        catmull(p0[0], p1[0], p2[0], p3[0]),
        catmull(p0[1], p1[1], p2[1], p3[1]),
      ]);
    }
  }
  out.push(pts[pts.length - 1]);
  return out;
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function SatelliteAtlasView({ onOpenPassage, initialFocus }: SatelliteAtlasViewProps) {
  const [selectedMapId, setSelectedMapId] = useState<string>(initialFocus?.mapId ?? 'paulo');
  const [selected, setSelected] = useState<SelectedStop | null>(null);
  const [basemap, setBasemap] = useState<BasemapMode>(() => {
    try {
      return window.localStorage.getItem(BASEMAP_STORAGE_KEY) === 'satelite'
        ? 'satelite'
        : 'mapa';
    } catch {
      return 'mapa';
    }
  });
  const [mapReady, setMapReady] = useState(false);
  const [tilesFailed, setTilesFailed] = useState(false);
  const [zoomLevel, setZoomLevel] = useState((initialFocus?.zoom ?? 7) - 1);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapHostRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<MapLibreMap | null>(null);
  const markersRef = useRef<Marker[]>([]);
  const basemapRef = useRef<BasemapMode>(basemap);
  basemapRef.current = basemap;
  const fittedForRef = useRef<string>('');
  const styleLoadedRef = useRef(false);

  const visibleJourneys = useMemo<JourneyMap[]>(() => {
    if (selectedMapId === 'paulo') return PAUL_JOURNEYS;
    const found = [...PAUL_JOURNEYS, ...OTHER_MAPS].find((m) => m.id === selectedMapId);
    return found ? [found] : PAUL_JOURNEYS;
  }, [selectedMapId]);
  const visibleJourneysRef = useRef(visibleJourneys);
  visibleJourneysRef.current = visibleJourneys;

  const activeTitle =
    selectedMapId === 'paulo' ? 'Viagens missionárias de Paulo' : visibleJourneys[0].title;
  const activeSubtitle =
    selectedMapId === 'paulo'
      ? 'Atos 13–28 · As quatro viagens, cada uma na sua cor'
      : visibleJourneys[0].subtitle;

  const fitToJourneys = useCallback((journeys: JourneyMap[], animate = true) => {
    const map = mapRef.current;
    if (!map) return;
    const stops = journeys.flatMap((j) => j.stops);
    const lons = stops.map((s) => s.lon);
    const lats = stops.map((s) => s.lat);
    map.fitBounds(
      [
        [Math.min(...lons), Math.min(...lats)],
        [Math.max(...lons), Math.max(...lats)],
      ],
      {
        padding: { top: 76, bottom: 56, left: 44, right: 44 },
        maxZoom: 7.8,
        duration: animate ? 650 : 0,
      },
    );
  }, []);

  const applyBasemap = useCallback((mode: BasemapMode) => {
    const map = mapRef.current;
    if (!map || !styleLoadedRef.current) return;
    if (map.getLayer('dalet-satelite')) {
      map.setLayoutProperty(
        'dalet-satelite',
        'visibility',
        mode === 'satelite' ? 'visible' : 'none',
      );
    }
  }, []);

  const drawRoutes = useCallback(() => {
    const map = mapRef.current;
    if (!map || !styleLoadedRef.current) return;
    const journeys = visibleJourneysRef.current;
    const data = {
      type: 'FeatureCollection' as const,
      features: journeys.map((journey) => ({
        type: 'Feature' as const,
        properties: { color: journey.color, id: journey.id },
        geometry: {
          type: 'LineString' as const,
          coordinates: smoothRouteCoordinates(journey.stops),
        },
      })),
    };
    const source = map.getSource('dalet-rotas') as
      | { setData: (d: typeof data) => void }
      | undefined;
    if (source) {
      source.setData(data);
      return;
    }
    map.addSource('dalet-rotas', { type: 'geojson', data });
    // Contorno branco por baixo, como rota de aplicativo de mapas.
    map.addLayer({
      id: 'dalet-rotas-contorno',
      type: 'line',
      source: 'dalet-rotas',
      layout: { 'line-cap': 'round', 'line-join': 'round' },
      paint: {
        'line-color': '#ffffff',
        'line-opacity': 0.92,
        'line-width': ['interpolate', ['linear'], ['zoom'], 4, 5, 7, 8, 10, 12],
      },
    });
    map.addLayer({
      id: 'dalet-rotas-linha',
      type: 'line',
      source: 'dalet-rotas',
      layout: { 'line-cap': 'round', 'line-join': 'round' },
      paint: {
        'line-color': ['get', 'color'],
        'line-width': ['interpolate', ['linear'], ['zoom'], 4, 3, 7, 5, 10, 7.5],
      },
    });
  }, []);

  // Criação do mapa (MapLibre carregado sob demanda, só nesta tela).
  useEffect(() => {
    let cancelled = false;
    let map: MapLibreMap | null = null;
    (async () => {
      try {
        const maplibregl = await import('maplibre-gl');
        if (cancelled || !mapHostRef.current) return;
        map = new maplibregl.Map({
          container: mapHostRef.current,
          style: MAP_STYLE_URL,
          center: initialFocus
            ? [initialFocus.lon, initialFocus.lat]
            : [27, 37.5],
          // Zoom do foco veio da escala antiga (tiles de 256px); no MapLibre
          // (512px) o mesmo enquadramento é um nível abaixo.
          zoom: initialFocus ? initialFocus.zoom - 1 : 4.6,
          minZoom: MIN_ZOOM,
          maxZoom: MAX_ZOOM,
          attributionControl: false,
          dragRotate: false,
          pitchWithRotate: false,
          touchPitch: false,
        });
        mapRef.current = map;
        map.touchZoomRotate.disableRotation();
        map.on('zoom', () => {
          // Só atualiza o estado ao cruzar os limiares dos rótulos,
          // para não recriar marcadores a cada quadro do zoom.
          const z = map!.getZoom();
          setZoomLevel((prev) => {
            const bucket = (v: number) => (v >= 5.2 ? 2 : v >= 5 ? 1 : 0);
            return bucket(prev) === bucket(z) ? prev : z;
          });
        });
        map.on('error', () => {
          // Só cai para o contorno se o fundo nunca carregou (sem rede).
          if (!styleLoadedRef.current) setTilesFailed(true);
        });
        map.on('load', () => {
          if (cancelled || !map) return;
          styleLoadedRef.current = true;
          setTilesFailed(false);
          if (!map.getSource('dalet-satelite-fonte')) {
            map.addSource('dalet-satelite-fonte', {
              type: 'raster',
              tiles: [SATELLITE_TILES],
              tileSize: 256,
              maxzoom: 11,
              attribution:
                'Sentinel-2 cloudless 2016 · EOX (CC BY 4.0)',
            });
            // Satélite por cima do mapa-base e por baixo das rotas.
            const firstSymbol = map
              .getStyle()
              .layers?.find((layer) => layer.type === 'symbol')?.id;
            map.addLayer(
              {
                id: 'dalet-satelite',
                type: 'raster',
                source: 'dalet-satelite-fonte',
                layout: {
                  visibility: basemapRef.current === 'satelite' ? 'visible' : 'none',
                },
              },
              firstSymbol,
            );
          }
          drawRoutes();
          setMapReady(true);
          if (!initialFocus) {
            fittedForRef.current = selectedMapId;
            fitToJourneys(visibleJourneysRef.current, false);
          } else {
            fittedForRef.current = selectedMapId;
          }
        });
      } catch {
        if (!cancelled) setTilesFailed(true);
      }
    })();
    return () => {
      cancelled = true;
      markersRef.current.forEach((marker) => marker.remove());
      markersRef.current = [];
      map?.remove();
      mapRef.current = null;
      styleLoadedRef.current = false;
    };
    // Mapa criado uma vez; foco inicial e rotas são tratados nos efeitos.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Troca de mapa/rota: redesenha e enquadra.
  useEffect(() => {
    if (!mapReady) return;
    drawRoutes();
    if (fittedForRef.current !== selectedMapId) {
      fittedForRef.current = selectedMapId;
      fitToJourneys(visibleJourneys);
    }
  }, [selectedMapId, visibleJourneys, mapReady, drawRoutes, fitToJourneys]);

  useEffect(() => {
    try {
      window.localStorage.setItem(BASEMAP_STORAGE_KEY, basemap);
    } catch {
      // Sem armazenamento: a escolha vale só nesta visita.
    }
    applyBasemap(basemap);
  }, [basemap, applyBasemap, mapReady]);

  const uniqueStops = useMemo(() => {
    const seen = new Map<string, SelectedStop>();
    for (const journey of visibleJourneys) {
      for (const stop of journey.stops) {
        const key = `${stop.name}:${stop.lat}:${stop.lon}`;
        if (!seen.has(key)) seen.set(key, { stop, journey });
      }
    }
    return [...seen.values()];
  }, [visibleJourneys]);

  // Marcadores das cidades e nomes de mares/regiões em português.
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady) return;
    let cancelled = false;
    (async () => {
      const maplibregl = await import('maplibre-gl');
      if (cancelled || !mapRef.current) return;
      markersRef.current.forEach((marker) => marker.remove());
      markersRef.current = [];
      const satellite = basemap === 'satelite';

      const addLabel = (
        name: string,
        lat: number,
        lon: number,
        style: string,
      ) => {
        const el = document.createElement('span');
        el.setAttribute('aria-hidden', 'true');
        el.textContent = name;
        el.style.cssText = `pointer-events:none;white-space:nowrap;font-weight:700;letter-spacing:0.2em;${style}`;
        const marker = new maplibregl.Marker({ element: el, anchor: 'center' })
          .setLngLat([lon, lat])
          .addTo(mapRef.current!);
        markersRef.current.push(marker);
      };

      for (const label of SEA_LABELS) {
        addLabel(
          label.name,
          label.lat,
          label.lon,
          satellite
            ? `font-size:${label.size}px;color:rgba(255,255,255,0.9);text-shadow:0 1px 5px rgba(0,0,0,0.85);`
            : `font-size:${label.size}px;color:#5b84ad;text-shadow:0 1px 0 rgba(255,255,255,0.75);`,
        );
      }
      if (satellite && zoomLevel >= 5) {
        for (const label of REGION_LABELS) {
          addLabel(
            label.name,
            label.lat,
            label.lon,
            'font-size:11px;color:rgba(255,255,255,0.8);text-shadow:0 1px 5px rgba(0,0,0,0.9);',
          );
        }
      }

      for (const { stop, journey } of uniqueStops) {
        const showLabel = stop.major || zoomLevel >= 5.2;
        const isSelected =
          selected?.stop.name === stop.name && selected?.stop.lat === stop.lat;
        const el = document.createElement('button');
        el.type = 'button';
        el.setAttribute('aria-label', `${stop.name}, ${stop.refLabel}`);
        el.style.cssText =
          'position:relative;width:34px;height:34px;padding:0;border:0;background:transparent;cursor:pointer;';
        const dotSize = isSelected ? 17 : 13;
        el.innerHTML =
          `<span aria-hidden="true" style="position:absolute;left:50%;top:50%;width:${dotSize}px;height:${dotSize}px;transform:translate(-50%,-50%);border-radius:999px;background:${journey.color};border:2.5px solid #fff;box-shadow:0 1px 5px rgba(15,35,55,0.45)${isSelected ? `,0 0 0 5px ${journey.color}33` : ''};"></span>` +
          (showLabel
            ? `<span aria-hidden="true" style="position:absolute;left:26px;top:50%;transform:translateY(-50%);white-space:nowrap;font-size:12.5px;font-weight:650;line-height:1;padding:3px 8px;border-radius:999px;${
                satellite
                  ? 'color:#fff;background:rgba(8,22,34,0.48);text-shadow:0 1px 3px rgba(0,0,0,0.8);'
                  : 'color:#243447;background:rgba(255,255,255,0.86);box-shadow:0 1px 4px rgba(15,35,55,0.18);'
              }">${escapeHtml(stop.name)}</span>`
            : '');
        el.addEventListener('click', (event) => {
          event.stopPropagation();
          setSelected({ stop, journey });
        });
        const marker = new maplibregl.Marker({ element: el, anchor: 'center' })
          .setLngLat([stop.lon, stop.lat])
          .addTo(mapRef.current!);
        markersRef.current.push(marker);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [uniqueStops, basemap, mapReady, selected, zoomLevel]);

  const chips: Array<{ id: string; label: string; color?: string }> = [
    { id: 'paulo', label: 'Viagens de Paulo' },
    ...PAUL_JOURNEYS.map((j) => ({ id: j.id, label: j.shortTitle, color: j.color })),
    ...OTHER_MAPS.map((j) => ({ id: j.id, label: j.shortTitle, color: j.color })),
  ];

  const focusStop = (stop: MapStop, journey: JourneyMap) => {
    setSelected({ stop, journey });
    const map = mapRef.current;
    if (map) {
      map.flyTo({
        center: [stop.lon, stop.lat],
        zoom: Math.max(map.getZoom(), 6.6),
        duration: 700,
      });
    }
    containerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  return (
    <div className="mx-auto w-full max-w-6xl px-3 pb-10 pt-4 sm:px-5">
      <header className="mb-3">
        <p
          className="text-[11px] font-bold uppercase tracking-[0.18em]"
          style={{ color: 'var(--dalet-gold-700, #8B6B2B)' }}
        >
          Atlas Bíblico
        </p>
        <h1
          className="text-2xl font-semibold leading-tight sm:text-3xl"
          style={{ color: 'var(--dalet-ink)', fontFamily: 'var(--dalet-font-display)' }}
        >
          {activeTitle}
        </h1>
        <p className="mt-1 text-sm" style={{ color: 'var(--dalet-ink-muted)' }}>
          {activeSubtitle}. Arraste para navegar, aproxime pinçando ou com os
          botões, e toque numa cidade para ver a passagem.
        </p>
      </header>

      <div className="mb-3 flex flex-wrap gap-2" role="tablist" aria-label="Escolher mapa">
        {chips.map((chip) => {
          const active = chip.id === selectedMapId;
          return (
            <button
              key={chip.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => {
                setSelectedMapId(chip.id);
                setSelected(null);
              }}
              className="flex min-h-[40px] items-center gap-2 rounded-full border px-3.5 py-1.5 text-sm font-medium"
              style={{
                borderColor: active ? 'var(--dalet-gold-600, #A6843E)' : 'var(--dalet-border)',
                background: active ? 'var(--dalet-gold-100, #F4EFE2)' : 'var(--dalet-surface)',
                color: 'var(--dalet-ink)',
              }}
            >
              {chip.color ? (
                <span
                  aria-hidden
                  className="inline-block h-[5px] w-5 rounded-full"
                  style={{ background: chip.color }}
                />
              ) : null}
              {chip.label}
            </button>
          );
        })}
      </div>

      <div
        ref={containerRef}
        className="relative h-[62vh] min-h-[420px] w-full select-none overflow-hidden rounded-3xl border shadow-sm"
        style={{
          borderColor: 'var(--dalet-border-strong, var(--dalet-border))',
          background: basemap === 'satelite' ? '#173f52' : '#e8f0e9',
        }}
        role="application"
        aria-label={`Mapa: ${activeTitle}`}
      >
        <div ref={mapHostRef} className="absolute inset-0" />

        {tilesFailed ? (
          <FallbackCoastline journeys={visibleJourneys} onSelect={setSelected} />
        ) : null}

        {/* Alternância Mapa / Satélite, como nos aplicativos de mapa */}
        <div
          className="absolute left-3 top-3 flex overflow-hidden rounded-full border shadow"
          style={{
            background: 'var(--dalet-surface)',
            borderColor: 'var(--dalet-border)',
          }}
          role="group"
          aria-label="Tipo de fundo do mapa"
        >
          {(
            [
              { mode: 'mapa' as BasemapMode, label: 'Mapa', icon: <MapIcon size={15} /> },
              {
                mode: 'satelite' as BasemapMode,
                label: 'Satélite',
                icon: <Satellite size={15} />,
              },
            ]
          ).map((option) => {
            const active = basemap === option.mode;
            return (
              <button
                key={option.mode}
                type="button"
                aria-pressed={active}
                onClick={() => setBasemap(option.mode)}
                className="flex min-h-[40px] items-center gap-1.5 px-3.5 text-sm font-semibold"
                style={{
                  background: active ? 'var(--dalet-olive-800, #36472D)' : 'transparent',
                  color: active ? '#fff' : 'var(--dalet-ink)',
                }}
              >
                {option.icon}
                {option.label}
              </button>
            );
          })}
        </div>

        {/* Controles de zoom */}
        <div className="absolute right-3 top-3 flex flex-col overflow-hidden rounded-2xl border shadow"
          style={{
            background: 'var(--dalet-surface)',
            borderColor: 'var(--dalet-border)',
          }}
        >
          {[
            {
              label: 'Aproximar',
              icon: <Plus size={19} />,
              action: () => mapRef.current?.zoomIn({ duration: 300 }),
            },
            {
              label: 'Afastar',
              icon: <Minus size={19} />,
              action: () => mapRef.current?.zoomOut({ duration: 300 }),
            },
            {
              label: 'Enquadrar o mapa inteiro',
              icon: <Crosshair size={18} />,
              action: () => fitToJourneys(visibleJourneys),
            },
          ].map((btn, index) => (
            <button
              key={btn.label}
              type="button"
              aria-label={btn.label}
              title={btn.label}
              onClick={btn.action}
              className="flex h-11 w-11 items-center justify-center"
              style={{
                color: 'var(--dalet-ink)',
                borderTop: index > 0 ? '1px solid var(--dalet-border)' : undefined,
              }}
            >
              {btn.icon}
            </button>
          ))}
        </div>

        <span
          className="absolute bottom-2 right-2 max-w-[86%] rounded-md px-2 py-1 text-right text-[10px] leading-tight"
          style={{
            background:
              basemap === 'satelite' ? 'rgba(0,0,0,0.45)' : 'rgba(255,255,255,0.82)',
            color: basemap === 'satelite' ? 'rgba(255,255,255,0.92)' : '#44566b',
          }}
        >
          {basemap === 'satelite' ? (
            'Sentinel-2 cloudless 2016 · EOX (CC BY 4.0)'
          ) : (
            <>
              OpenFreeMap © OpenMapTiles · Dados ©{' '}
              <a
                href="https://www.openstreetmap.org/copyright"
                target="_blank"
                rel="noreferrer"
                className="underline"
              >
                OpenStreetMap
              </a>
            </>
          )}
        </span>

        {tilesFailed ? (
          <span
            className="absolute bottom-2 left-2 max-w-[70%] rounded-lg px-2.5 py-1.5 text-[11px] leading-snug text-white"
            style={{ background: 'rgba(0,0,0,0.58)' }}
          >
            Sem conexão com o fundo do mapa — mostrando o contorno da costa.
            As rotas e cidades continuam no lugar certo.
          </span>
        ) : null}

        {/* Cartão da cidade tocada */}
        {selected ? (
          <div
            className="absolute bottom-3 left-3 right-3 rounded-3xl border p-4 shadow-lg sm:right-auto sm:max-w-sm"
            style={{
              background: 'var(--dalet-surface)',
              borderColor: 'var(--dalet-border)',
              color: 'var(--dalet-ink)',
            }}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p
                  className="text-[11px] font-bold uppercase tracking-[0.14em]"
                  style={{ color: selected.journey.color }}
                >
                  {selected.journey.shortTitle} · {selected.stop.refLabel}
                </p>
                <h2 className="text-lg font-semibold leading-tight">{selected.stop.name}</h2>
              </div>
              <button
                type="button"
                aria-label="Fechar"
                onClick={() => setSelected(null)}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border"
                style={{ borderColor: 'var(--dalet-border)', color: 'var(--dalet-ink-muted)' }}
              >
                <X size={16} />
              </button>
            </div>
            <p className="mt-1.5 text-sm leading-relaxed" style={{ color: 'var(--dalet-ink-muted)' }}>
              {selected.stop.note}
            </p>
            <button
              type="button"
              onClick={() => onOpenPassage(selected.stop)}
              className="mt-3 flex min-h-[44px] w-full items-center justify-center gap-2 rounded-2xl px-4 py-2 text-sm font-semibold text-white"
              style={{ background: 'var(--dalet-olive-800, #36472D)' }}
            >
              <BookOpen size={17} />
              Abrir {selected.stop.refLabel} no Leitor
            </button>
          </div>
        ) : null}

        {!mapReady && !tilesFailed ? (
          <span
            className="pointer-events-none absolute left-1/2 top-16 flex -translate-x-1/2 items-center gap-2 rounded-full px-3.5 py-2 text-sm font-medium shadow"
            style={{ background: 'var(--dalet-surface)', color: 'var(--dalet-ink)' }}
          >
            <Layers size={15} aria-hidden />
            Carregando o mapa…
          </span>
        ) : null}
      </div>

      {/* Legenda das cores */}
      <div
        className="mt-3 flex flex-wrap gap-x-5 gap-y-2 rounded-3xl border px-4 py-3"
        style={{ background: 'var(--dalet-surface)', borderColor: 'var(--dalet-border)' }}
        aria-label="Legenda das rotas"
      >
        {visibleJourneys.map((journey) => (
          <button
            key={journey.id}
            type="button"
            onClick={() => {
              setSelectedMapId(journey.id);
              setSelected(null);
            }}
            className="flex min-h-[36px] items-center gap-2 text-sm font-medium"
            style={{ color: 'var(--dalet-ink)' }}
          >
            <span
              aria-hidden
              className="inline-block h-[5px] w-7 rounded-full"
              style={{ background: journey.color }}
            />
            {journey.title}
          </button>
        ))}
      </div>

      {/* Paradas na ordem do relato */}
      {visibleJourneys.map((journey) => (
        <section key={journey.id} className="mt-5">
          <h2
            className="flex items-center gap-2 text-base font-semibold"
            style={{ color: 'var(--dalet-ink)' }}
          >
            <span
              aria-hidden
              className="inline-block h-[5px] w-7 rounded-full"
              style={{ background: journey.color }}
            />
            {journey.title}
          </h2>
          <ol className="mt-2 grid gap-2 sm:grid-cols-2">
            {journey.stops.map((stop, index) => (
              <li key={`${stop.name}-${index}`}>
                <button
                  type="button"
                  onClick={() => focusStop(stop, journey)}
                  className="flex w-full items-start gap-3 rounded-2xl border px-3.5 py-2.5 text-left"
                  style={{
                    background: 'var(--dalet-surface)',
                    borderColor: 'var(--dalet-border)',
                    color: 'var(--dalet-ink)',
                  }}
                >
                  <span
                    aria-hidden
                    className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-bold text-white"
                    style={{ background: journey.color }}
                  >
                    {index + 1}
                  </span>
                  <span className="min-w-0">
                    <span className="block text-sm font-semibold leading-tight">
                      {stop.name}{' '}
                      <span className="font-medium" style={{ color: 'var(--dalet-ink-muted)' }}>
                        · {stop.refLabel}
                      </span>
                    </span>
                    <span
                      className="mt-0.5 block text-[13px] leading-snug"
                      style={{ color: 'var(--dalet-ink-muted)' }}
                    >
                      {stop.note}
                    </span>
                  </span>
                </button>
              </li>
            ))}
          </ol>
        </section>
      ))}

      <p className="mt-6 text-xs leading-relaxed" style={{ color: 'var(--dalet-ink-muted)' }}>
        {MAP_CREDIT}
      </p>
    </div>
  );
}

/**
 * Fundo de reserva sem rede: contorno de costa + rotas suaves + cidades,
 * projetados de forma simples para caber na tela. Só aparece quando o
 * fundo do mapa não carrega; o aviso honesto fica sobre o mapa.
 */
function FallbackCoastline({
  journeys,
  onSelect,
}: {
  journeys: JourneyMap[];
  onSelect: (selected: SelectedStop) => void;
}) {
  const stops = journeys.flatMap((j) => j.stops);
  const minLon = Math.min(...stops.map((s) => s.lon)) - 4;
  const maxLon = Math.max(...stops.map((s) => s.lon)) + 4;
  const minLat = Math.min(...stops.map((s) => s.lat)) - 3;
  const maxLat = Math.max(...stops.map((s) => s.lat)) + 3;
  const project = (lat: number, lon: number) => ({
    x: ((lon - minLon) / (maxLon - minLon)) * 1000,
    y: ((maxLat - lat) / (maxLat - minLat)) * 620,
  });
  const smoothPath = (journey: JourneyMap) =>
    smoothRouteCoordinates(journey.stops)
      .map(([lon, lat], index) => {
        const p = project(lat, lon);
        return `${index === 0 ? 'M' : 'L'}${p.x.toFixed(1)},${p.y.toFixed(1)}`;
      })
      .join(' ');

  return (
    <svg
      className="absolute inset-0 h-full w-full"
      viewBox="0 0 1000 620"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden
      style={{ background: 'linear-gradient(180deg,#bcd9ea,#a8cbe4)' }}
    >
      {COASTLINE_LAND_POLYGONS.map((polygon, i) => (
        <polygon
          key={i}
          points={polygon
            .map(([lat, lon]) => {
              const p = project(lat, lon);
              return `${p.x},${p.y}`;
            })
            .join(' ')}
          fill="#f2ead6"
          stroke="#cbbd97"
          strokeWidth={1.4}
        />
      ))}
      {journeys.map((journey) => (
        <g key={journey.id}>
          <path
            d={smoothPath(journey)}
            fill="none"
            stroke="#ffffff"
            strokeWidth={8}
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity={0.9}
          />
          <path
            d={smoothPath(journey)}
            fill="none"
            stroke={journey.color}
            strokeWidth={4.5}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      ))}
      {journeys.flatMap((journey) =>
        journey.stops.map((stop, index) => {
          const p = project(stop.lat, stop.lon);
          return (
            <g
              key={`${journey.id}-${stop.name}-${index}`}
              onClick={() => onSelect({ stop, journey })}
              style={{ cursor: 'pointer' }}
            >
              <circle cx={p.x} cy={p.y} r={16} fill="transparent" />
              <circle
                cx={p.x}
                cy={p.y}
                r={7}
                fill={journey.color}
                stroke="#fff"
                strokeWidth={2.5}
              />
              {stop.major ? (
                <text
                  x={p.x + 11}
                  y={p.y + 4}
                  fontSize={15}
                  fontWeight={650}
                  fill="#243447"
                  style={{ paintOrder: 'stroke', stroke: 'rgba(255,255,255,0.85)', strokeWidth: 3 }}
                >
                  {stop.name}
                </text>
              ) : null}
            </g>
          );
        }),
      )}
    </svg>
  );
}
