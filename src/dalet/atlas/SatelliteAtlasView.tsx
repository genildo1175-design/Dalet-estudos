import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type WheelEvent as ReactWheelEvent,
} from 'react';
import { BookOpen, Crosshair, Minus, Plus, X } from 'lucide-react';
import { COASTLINE_LAND_POLYGONS } from './atlasData';
import {
  MAP_CREDIT,
  OTHER_MAPS,
  PAUL_JOURNEYS,
  type JourneyMap,
  type MapStop,
} from './journeyMaps';

/**
 * Mapa bíblico sobre imagem de satélite (Sentinel-2 cloudless 2016, EOX,
 * CC BY 4.0), no formato pedido: rotas coloridas ligando as cidades,
 * nomes em português sobre o mapa, legenda, zoom e arrastar.
 * Sem biblioteca de mapa: projeção Web Mercator e tiles próprios.
 * Se os tiles falharem (sem rede), cai para o contorno de costa desenhado.
 */

export interface SatelliteAtlasInitialFocus {
  mapId: string;
  lat: number;
  lon: number;
  zoom: number;
}

export interface SatelliteAtlasViewProps {
  onOpenPassage: (stop: MapStop) => void;
  /** Enquadramento vindo do mini-mapa do Leitor, quando houver. */
  initialFocus?: SatelliteAtlasInitialFocus | null;
}

const TILE_SIZE = 256;
const MIN_ZOOM = 4;
const MAX_ZOOM = 11;

function tileUrl(z: number, x: number, y: number): string {
  return `https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless-2016_3857/default/g/${z}/${y}/${x}.jpg`;
}

function worldPx(lat: number, lon: number, zoom: number): { x: number; y: number } {
  const scale = TILE_SIZE * 2 ** zoom;
  const clampedLat = Math.max(-85.05, Math.min(85.05, lat));
  const sin = Math.sin((clampedLat * Math.PI) / 180);
  return {
    x: ((lon + 180) / 360) * scale,
    y: (0.5 - Math.log((1 + sin) / (1 - sin)) / (4 * Math.PI)) * scale,
  };
}

function latLonFromWorldPx(x: number, y: number, zoom: number): { lat: number; lon: number } {
  const scale = TILE_SIZE * 2 ** zoom;
  const lon = (x / scale) * 360 - 180;
  const n = Math.PI - (2 * Math.PI * y) / scale;
  const lat = (180 / Math.PI) * Math.atan(0.5 * (Math.exp(n) - Math.exp(-n)));
  return { lat, lon };
}

const SEA_LABELS: Array<{ name: string; lat: number; lon: number; size: number }> = [
  { name: 'MAR MEDITERRÂNEO', lat: 34.6, lon: 19.5, size: 15 },
  { name: 'MAR EGEU', lat: 38.6, lon: 25.3, size: 13 },
  { name: 'MAR NEGRO', lat: 43.4, lon: 34.5, size: 13 },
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

export function SatelliteAtlasView({ onOpenPassage, initialFocus }: SatelliteAtlasViewProps) {
  const [selectedMapId, setSelectedMapId] = useState<string>(initialFocus?.mapId ?? 'paulo');
  const [selected, setSelected] = useState<SelectedStop | null>(null);
  const [center, setCenter] = useState<{ lat: number; lon: number }>(
    initialFocus ? { lat: initialFocus.lat, lon: initialFocus.lon } : { lat: 37.5, lon: 27 },
  );
  const [zoom, setZoom] = useState(initialFocus?.zoom ?? 6);
  const [size, setSize] = useState<{ w: number; h: number }>({ w: 0, h: 0 });
  const [tilesFailed, setTilesFailed] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const pointersRef = useRef(new Map<number, { x: number; y: number }>());
  const pinchRef = useRef<{ dist: number } | null>(null);
  const fittedForRef = useRef<string>('');
  const focusAppliedRef = useRef<boolean>(false);

  const visibleJourneys = useMemo<JourneyMap[]>(() => {
    if (selectedMapId === 'paulo') return PAUL_JOURNEYS;
    const found = [...PAUL_JOURNEYS, ...OTHER_MAPS].find((m) => m.id === selectedMapId);
    return found ? [found] : PAUL_JOURNEYS;
  }, [selectedMapId]);

  const activeTitle =
    selectedMapId === 'paulo'
      ? 'Viagens missionárias de Paulo'
      : visibleJourneys[0].title;
  const activeSubtitle =
    selectedMapId === 'paulo'
      ? 'Atos 13–28 · As quatro viagens, cada uma na sua cor'
      : visibleJourneys[0].subtitle;

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const observer = new ResizeObserver(() => {
      setSize({ w: el.clientWidth, h: el.clientHeight });
    });
    observer.observe(el);
    setSize({ w: el.clientWidth, h: el.clientHeight });
    return () => observer.disconnect();
  }, []);

  const fitToJourneys = useCallback(
    (journeys: JourneyMap[], w: number, h: number) => {
      if (w === 0 || h === 0) return;
      const stops = journeys.flatMap((j) => j.stops);
      const lats = stops.map((s) => s.lat);
      const lons = stops.map((s) => s.lon);
      const minLat = Math.min(...lats);
      const maxLat = Math.max(...lats);
      const minLon = Math.min(...lons);
      const maxLon = Math.max(...lons);
      let best = MIN_ZOOM;
      for (let z = MAX_ZOOM; z >= MIN_ZOOM; z -= 1) {
        const a = worldPx(maxLat, minLon, z);
        const b = worldPx(minLat, maxLon, z);
        if (b.x - a.x <= w - 70 && b.y - a.y <= h - 90) {
          best = z;
          break;
        }
      }
      setZoom(best);
      setCenter({ lat: (minLat + maxLat) / 2, lon: (minLon + maxLon) / 2 });
    },
    [],
  );

  useEffect(() => {
    if (size.w === 0) return;
    const key = `${selectedMapId}:${size.w > 700 ? 'wide' : 'narrow'}`;
    // Enquadramento vindo do Leitor: respeita o foco na primeira vez,
    // sem o ajuste automático desfazer a região do livro.
    if (initialFocus && !focusAppliedRef.current) {
      focusAppliedRef.current = true;
      fittedForRef.current = key;
      return;
    }
    if (fittedForRef.current === key) return;
    fittedForRef.current = key;
    fitToJourneys(visibleJourneys, size.w, size.h);
  }, [selectedMapId, size, visibleJourneys, fitToJourneys, initialFocus]);

  const centerWorld = worldPx(center.lat, center.lon, zoom);
  const toScreen = useCallback(
    (lat: number, lon: number) => {
      const p = worldPx(lat, lon, zoom);
      return {
        x: p.x - centerWorld.x + size.w / 2,
        y: p.y - centerWorld.y + size.h / 2,
      };
    },
    [centerWorld.x, centerWorld.y, size.h, size.w, zoom],
  );

  const panBy = useCallback(
    (dx: number, dy: number) => {
      setCenter((prev) => {
        const c = worldPx(prev.lat, prev.lon, zoom);
        return latLonFromWorldPx(c.x - dx, c.y - dy, zoom);
      });
    },
    [zoom],
  );

  const zoomAt = useCallback(
    (nextZoom: number, screenX?: number, screenY?: number) => {
      const clamped = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, nextZoom));
      if (clamped === zoom) return;
      if (screenX !== undefined && screenY !== undefined && size.w > 0) {
        const anchorWorld = {
          x: centerWorld.x + (screenX - size.w / 2),
          y: centerWorld.y + (screenY - size.h / 2),
        };
        const anchor = latLonFromWorldPx(anchorWorld.x, anchorWorld.y, zoom);
        const anchorNext = worldPx(anchor.lat, anchor.lon, clamped);
        const nextCenter = latLonFromWorldPx(
          anchorNext.x - (screenX - size.w / 2),
          anchorNext.y - (screenY - size.h / 2),
          clamped,
        );
        setCenter(nextCenter);
      }
      setZoom(clamped);
    },
    [centerWorld.x, centerWorld.y, size.h, size.w, zoom],
  );

  const onPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    (event.target as HTMLElement).setPointerCapture?.(event.pointerId);
    pointersRef.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
    if (pointersRef.current.size === 2) {
      const [a, b] = [...pointersRef.current.values()];
      pinchRef.current = { dist: Math.hypot(a.x - b.x, a.y - b.y) };
    }
  };

  const onPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const prev = pointersRef.current.get(event.pointerId);
    if (!prev) return;
    const dx = event.clientX - prev.x;
    const dy = event.clientY - prev.y;
    pointersRef.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
    if (pointersRef.current.size === 2 && pinchRef.current) {
      const [a, b] = [...pointersRef.current.values()];
      const dist = Math.hypot(a.x - b.x, a.y - b.y);
      const rect = containerRef.current?.getBoundingClientRect();
      const midX = rect ? (a.x + b.x) / 2 - rect.left : undefined;
      const midY = rect ? (a.y + b.y) / 2 - rect.top : undefined;
      if (dist > pinchRef.current.dist * 1.25) {
        zoomAt(zoom + 1, midX, midY);
        pinchRef.current = { dist };
      } else if (dist < pinchRef.current.dist * 0.8) {
        zoomAt(zoom - 1, midX, midY);
        pinchRef.current = { dist };
      }
      return;
    }
    if (pointersRef.current.size === 1) panBy(dx, dy);
  };

  const endPointer = (event: ReactPointerEvent<HTMLDivElement>) => {
    pointersRef.current.delete(event.pointerId);
    if (pointersRef.current.size < 2) pinchRef.current = null;
  };

  const onWheel = (event: ReactWheelEvent<HTMLDivElement>) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    zoomAt(zoom + (event.deltaY < 0 ? 1 : -1), event.clientX - rect.left, event.clientY - rect.top);
  };

  const tiles = useMemo(() => {
    if (size.w === 0 || tilesFailed) return [];
    const maxTile = 2 ** zoom - 1;
    const x0 = Math.floor((centerWorld.x - size.w / 2) / TILE_SIZE);
    const x1 = Math.floor((centerWorld.x + size.w / 2) / TILE_SIZE);
    const y0 = Math.floor((centerWorld.y - size.h / 2) / TILE_SIZE);
    const y1 = Math.floor((centerWorld.y + size.h / 2) / TILE_SIZE);
    const list: Array<{ key: string; src: string; left: number; top: number }> = [];
    for (let x = x0; x <= x1; x += 1) {
      for (let y = y0; y <= y1; y += 1) {
        if (y < 0 || y > maxTile) continue;
        const wrappedX = ((x % (maxTile + 1)) + maxTile + 1) % (maxTile + 1);
        list.push({
          key: `${zoom}/${x}/${y}`,
          src: tileUrl(zoom, wrappedX, y),
          left: x * TILE_SIZE - centerWorld.x + size.w / 2,
          top: y * TILE_SIZE - centerWorld.y + size.h / 2,
        });
      }
    }
    return list;
  }, [centerWorld.x, centerWorld.y, size.h, size.w, tilesFailed, zoom]);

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

  const chips: Array<{ id: string; label: string; color?: string }> = [
    { id: 'paulo', label: 'Viagens de Paulo' },
    ...PAUL_JOURNEYS.map((j) => ({ id: j.id, label: j.shortTitle, color: j.color })),
    ...OTHER_MAPS.map((j) => ({ id: j.id, label: j.shortTitle, color: j.color })),
  ];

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
          {activeSubtitle}. Arraste para navegar, aproxime com os botões ou pinçando,
          e toque numa cidade para ver a passagem.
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
        className="relative h-[62vh] min-h-[420px] w-full touch-none select-none overflow-hidden rounded-2xl border shadow-sm"
        style={{
          borderColor: 'var(--dalet-border-strong, var(--dalet-border))',
          background: 'linear-gradient(180deg,#1d4e5f,#173f52)',
          cursor: 'grab',
        }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endPointer}
        onPointerCancel={endPointer}
        onWheel={onWheel}
        role="application"
        aria-label={`Mapa: ${activeTitle}`}
      >
        {/* Contorno de costa: fundo de reserva se os tiles não carregarem */}
        <svg className="absolute inset-0 h-full w-full" aria-hidden>
          {COASTLINE_LAND_POLYGONS.map((polygon, i) => (
            <polygon
              key={i}
              points={polygon
                .map(([lat, lon]) => {
                  const p = toScreen(lat, lon);
                  return `${p.x},${p.y}`;
                })
                .join(' ')}
              fill="#8a7a52"
              stroke="#6d5f3e"
              strokeWidth={1}
            />
          ))}
        </svg>

        {tiles.map((tile) => (
          <img
            key={tile.key}
            src={tile.src}
            alt=""
            draggable={false}
            loading="lazy"
            onError={() => setTilesFailed(true)}
            className="pointer-events-none absolute"
            style={{ left: tile.left, top: tile.top, width: TILE_SIZE, height: TILE_SIZE }}
          />
        ))}

        {/* Rotas coloridas */}
        <svg className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden>
          {visibleJourneys.map((journey) => {
            const points = journey.stops
              .map((stop) => {
                const p = toScreen(stop.lat, stop.lon);
                return `${p.x},${p.y}`;
              })
              .join(' ');
            return (
              <g key={journey.id}>
                <polyline
                  points={points}
                  fill="none"
                  stroke="rgba(20,16,8,0.65)"
                  strokeWidth={5.5}
                  strokeLinejoin="round"
                  strokeLinecap="round"
                />
                <polyline
                  points={points}
                  fill="none"
                  stroke={journey.color}
                  strokeWidth={3.2}
                  strokeLinejoin="round"
                  strokeLinecap="round"
                />
              </g>
            );
          })}
        </svg>

        {/* Nomes de mares e regiões, como no modelo */}
        {SEA_LABELS.map((label) => {
          const p = toScreen(label.lat, label.lon);
          if (p.x < -80 || p.y < 0 || p.x > size.w + 80 || p.y > size.h) return null;
          return (
            <span
              key={label.name}
              aria-hidden
              className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 whitespace-nowrap font-bold tracking-[0.22em] text-white/85"
              style={{
                left: p.x,
                top: p.y,
                fontSize: label.size,
                textShadow: '0 1px 4px rgba(0,0,0,0.8)',
              }}
            >
              {label.name}
            </span>
          );
        })}
        {zoom >= 6 &&
          REGION_LABELS.map((label) => {
            const p = toScreen(label.lat, label.lon);
            if (p.x < -60 || p.y < 0 || p.x > size.w + 60 || p.y > size.h) return null;
            return (
              <span
                key={label.name}
                aria-hidden
                className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 whitespace-nowrap text-[11px] font-bold tracking-[0.18em] text-white/75"
                style={{ left: p.x, top: p.y, textShadow: '0 1px 4px rgba(0,0,0,0.85)' }}
              >
                {label.name}
              </span>
            );
          })}

        {/* Cidades */}
        {uniqueStops.map(({ stop, journey }) => {
          const p = toScreen(stop.lat, stop.lon);
          if (p.x < -70 || p.y < -30 || p.x > size.w + 70 || p.y > size.h + 30) return null;
          const showLabel = stop.major || zoom >= 6;
          const isSelected =
            selected?.stop.name === stop.name && selected?.stop.lat === stop.lat;
          return (
            <button
              key={`${journey.id}-${stop.name}-${stop.lat}`}
              type="button"
              aria-label={`${stop.name}, ${stop.refLabel}`}
              onClick={() => setSelected({ stop, journey })}
              onPointerDown={(event) => event.stopPropagation()}
              className="absolute flex -translate-x-1/2 -translate-y-1/2 items-center gap-1.5"
              style={{ left: p.x, top: p.y, minHeight: 32, padding: '4px 2px' }}
            >
              <span
                aria-hidden
                className="shrink-0 rounded-full border-2 border-white shadow"
                style={{
                  width: isSelected ? 15 : 11,
                  height: isSelected ? 15 : 11,
                  background: journey.color,
                  boxShadow: '0 1px 4px rgba(0,0,0,0.7)',
                }}
              />
              {showLabel ? (
                <span
                  className="whitespace-nowrap text-[13px] font-bold leading-none text-white"
                  style={{ textShadow: '0 1px 3px rgba(0,0,0,0.9), 0 0 8px rgba(0,0,0,0.55)' }}
                >
                  {stop.name}
                </span>
              ) : null}
            </button>
          );
        })}

        {/* Controles de zoom */}
        <div className="absolute right-3 top-3 flex flex-col gap-2">
          {[
            { label: 'Aproximar', icon: <Plus size={18} />, action: () => zoomAt(zoom + 1) },
            { label: 'Afastar', icon: <Minus size={18} />, action: () => zoomAt(zoom - 1) },
            {
              label: 'Enquadrar o mapa inteiro',
              icon: <Crosshair size={18} />,
              action: () => fitToJourneys(visibleJourneys, size.w, size.h),
            },
          ].map((btn) => (
            <button
              key={btn.label}
              type="button"
              aria-label={btn.label}
              title={btn.label}
              onClick={btn.action}
              onPointerDown={(event) => event.stopPropagation()}
              className="flex h-10 w-10 items-center justify-center rounded-full border shadow"
              style={{
                background: 'var(--dalet-surface)',
                borderColor: 'var(--dalet-border)',
                color: 'var(--dalet-ink)',
              }}
            >
              {btn.icon}
            </button>
          ))}
        </div>

        <span
          className="pointer-events-none absolute bottom-2 right-2 rounded px-1.5 py-0.5 text-[10px] leading-tight text-white/90"
          style={{ background: 'rgba(0,0,0,0.45)' }}
        >
          Sentinel-2 cloudless 2016 · EOX (CC BY 4.0)
        </span>

        {tilesFailed ? (
          <span
            className="absolute bottom-2 left-2 max-w-[70%] rounded px-2 py-1 text-[11px] leading-snug text-white"
            style={{ background: 'rgba(0,0,0,0.55)' }}
          >
            Sem conexão com a imagem de satélite — mostrando o contorno da costa.
            As rotas e cidades continuam no lugar certo.
          </span>
        ) : null}

        {/* Cartão da cidade tocada */}
        {selected ? (
          <div
            className="absolute bottom-3 left-3 right-3 rounded-2xl border p-4 shadow-lg sm:right-auto sm:max-w-sm"
            style={{
              background: 'var(--dalet-surface)',
              borderColor: 'var(--dalet-border)',
              color: 'var(--dalet-ink)',
            }}
            onPointerDown={(event) => event.stopPropagation()}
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
              className="mt-3 flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold text-white"
              style={{ background: 'var(--dalet-olive-800, #36472D)' }}
            >
              <BookOpen size={17} />
              Abrir {selected.stop.refLabel} no Leitor
            </button>
          </div>
        ) : null}
      </div>

      {/* Legenda das cores */}
      <div
        className="mt-3 flex flex-wrap gap-x-5 gap-y-2 rounded-2xl border px-4 py-3"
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
                  onClick={() => {
                    setSelected({ stop, journey });
                    setCenter({ lat: stop.lat, lon: stop.lon });
                    if (zoom < 7) setZoom(7);
                    containerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                  }}
                  className="flex w-full items-start gap-3 rounded-xl border px-3.5 py-2.5 text-left"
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
