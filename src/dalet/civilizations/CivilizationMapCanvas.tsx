import { useState } from 'react';
import { Compass, RotateCcw, ZoomIn, ZoomOut } from 'lucide-react';
import type { BiblicalCivilizationEntry } from './contracts';

const SVG_WIDTH = 1000;
const SVG_HEIGHT = 480;

const LON_MIN = 9.5;
const LON_MAX = 56.0;
const LAT_MIN = 25.0;
const LAT_MAX = 44.5;

function projectLatLon(lat: number, lon: number): { x: number; y: number } {
  const x = ((lon - LON_MIN) / (LON_MAX - LON_MIN)) * SVG_WIDTH;
  const y = ((LAT_MAX - lat) / (LAT_MAX - LAT_MIN)) * SVG_HEIGHT;
  return { x, y };
}

function toPoints(coords: Array<[number, number]>): string {
  return coords
    .map(([lat, lon]) => {
      const { x, y } = projectLatLon(lat, lon);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');
}

function toPolyline(coords: Array<[number, number]>): string {
  return coords
    .map(([lat, lon], idx) => {
      const { x, y } = projectLatLon(lat, lon);
      return `${idx === 0 ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(1)}`;
    })
    .join(' ');
}

// Contornos simplificados de massas continentais do Mediterrâneo ao Irã
const LAND_MASSES: Array<Array<[number, number]>> = [
  // Península Itálica & Sicília
  [
    [44.5, 9.5],
    [44.5, 14.0],
    [42.2, 15.2],
    [40.1, 18.4],
    [38.0, 15.7],
    [37.2, 13.6],
    [39.8, 15.8],
    [41.9, 12.2],
    [44.2, 9.5],
  ],
  // Balcãs, Grécia, Anatólia, Levante, Mesopotâmia, Arábia e Egito
  [
    [44.5, 16.0],
    [44.5, 29.0],
    [41.5, 29.0],
    [42.0, 41.5],
    [44.5, 48.0],
    [44.5, 56.0],
    [25.0, 56.0],
    [25.0, 52.0],
    [29.8, 48.6],
    [25.0, 48.0],
    [25.0, 38.2],
    [28.0, 34.8],
    [29.5, 34.9],
    [27.8, 34.2],
    [29.9, 32.5],
    [25.0, 33.8],
    [25.0, 27.5],
    [31.5, 27.5],
    [31.3, 30.0],
    [31.2, 32.3],
    [31.2, 34.2],
    [32.8, 35.0],
    [34.5, 35.9],
    [36.8, 35.8],
    [36.2, 29.2],
    [38.4, 26.5],
    [40.2, 26.2],
    [40.6, 23.0],
    [38.0, 23.8],
    [36.5, 22.5],
    [38.2, 21.0],
    [40.5, 19.4],
  ],
];

// Principais rios bíblicos para orientação geográfica
const RIVERS: Array<{ name: string; path: Array<[number, number]> }> = [
  {
    name: 'Rio Nilo',
    path: [
      [25.2, 32.7],
      [27.2, 31.2],
      [30.0, 31.2],
      [31.4, 31.0],
    ],
  },
  {
    name: 'Rio Jordão',
    path: [
      [33.2, 35.6],
      [32.7, 35.6],
      [31.8, 35.5],
    ],
  },
  {
    name: 'Rio Eufrates',
    path: [
      [38.5, 38.8],
      [36.5, 38.1],
      [34.5, 40.9],
      [32.5, 44.4],
      [30.5, 47.6],
    ],
  },
  {
    name: 'Rio Tigre',
    path: [
      [38.0, 40.2],
      [36.3, 43.1],
      [33.3, 44.4],
      [31.0, 47.4],
    ],
  },
];

interface CameraPreset {
  id: string;
  label: string;
  viewBox: { x: number; y: number; w: number; h: number };
}

const CAMERA_PRESETS: CameraPreset[] = [
  { id: 'all', label: 'Todo o Mundo Bíblico', viewBox: { x: 0, y: 0, w: 1000, h: 480 } },
  { id: 'levant', label: 'Canaã & Transjordânia', viewBox: { x: 470, y: 175, w: 210, h: 190 } },
  { id: 'mesopotamia', label: 'Mesopotâmia & Pérsia', viewBox: { x: 590, y: 120, w: 390, h: 260 } },
  { id: 'mediterraneo', label: 'Egito, Grécia & Roma', viewBox: { x: 10, y: 30, w: 560, h: 420 } },
];

interface CivilizationMapCanvasProps {
  civilizations: BiblicalCivilizationEntry[];
  selectedId: string | null;
  onSelectCivilization: (civ: BiblicalCivilizationEntry) => void;
}

export function CivilizationMapCanvas({
  civilizations,
  selectedId,
  onSelectCivilization,
}: CivilizationMapCanvasProps) {
  const [camera, setCamera] = useState(CAMERA_PRESETS[0].viewBox);
  const [hoveredName, setHoveredName] = useState<string | null>(null);

  const handleZoom = (factor: number) => {
    setCamera((prev) => {
      const nextW = Math.max(150, Math.min(SVG_WIDTH, prev.w * factor));
      const nextH = (nextW / SVG_WIDTH) * SVG_HEIGHT;
      const cx = prev.x + prev.w / 2;
      const cy = prev.y + prev.h / 2;
      return {
        x: Math.max(0, Math.min(SVG_WIDTH - nextW, cx - nextW / 2)),
        y: Math.max(0, Math.min(SVG_HEIGHT - nextH, cy - nextH / 2)),
        w: nextW,
        h: nextH,
      };
    });
  };

  return (
    <section className="bg-white dark:bg-[#1D2320] border border-[#E6E4DC] dark:border-[#323B36] rounded-xl p-4 sm:p-5 shadow-sm space-y-3.5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-0.5">
          <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-[0.14em] text-[#A6843E] dark:text-[#DFB85C]">
            <Compass className="w-3.5 h-3.5" />
            <span>Mapa Histórico-Geográfico das Civilizações</span>
          </div>
          <p className="text-xs text-[#5C6458] dark:text-[#B5BDB6]">
            Clique em qualquer território ou marcador no mapa para abrir a ficha completa do povo.
          </p>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => handleZoom(0.75)}
            aria-label="Aproximar mapa"
            className="p-1.5 rounded-lg border border-[#D8D4C8] dark:border-[#3B453F] bg-[#FAFAF7] dark:bg-[#242B27] text-[#2C3B24] dark:text-[#82D0C2] hover:border-[#2C3B24] dark:hover:border-[#6BC2B2] cursor-pointer"
          >
            <ZoomIn className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => handleZoom(1.33)}
            aria-label="Afastar mapa"
            className="p-1.5 rounded-lg border border-[#D8D4C8] dark:border-[#3B453F] bg-[#FAFAF7] dark:bg-[#242B27] text-[#2C3B24] dark:text-[#82D0C2] hover:border-[#2C3B24] dark:hover:border-[#6BC2B2] cursor-pointer"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setCamera(CAMERA_PRESETS[0].viewBox)}
            aria-label="Redefinir enquadramento"
            className="p-1.5 rounded-lg border border-[#D8D4C8] dark:border-[#3B453F] bg-[#FAFAF7] dark:bg-[#242B27] text-[#2C3B24] dark:text-[#82D0C2] hover:border-[#2C3B24] dark:hover:border-[#6BC2B2] cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Presets regionais */}
      <div className="flex flex-wrap gap-1.5">
        {CAMERA_PRESETS.map((preset) => (
          <button
            key={preset.id}
            type="button"
            onClick={() => setCamera(preset.viewBox)}
            className="px-2.5 py-1 text-[11px] font-medium rounded-md border border-[#E0DDD3] dark:border-[#3B453F] bg-[#FAFAF7] dark:bg-[#242B27] text-[#3E4738] dark:text-[#C2C7C0] hover:border-[#A6843E] dark:hover:border-[#DFB85C] cursor-pointer"
          >
            {preset.label}
          </button>
        ))}
        {hoveredName && (
          <span className="ml-auto text-xs font-medium text-[#2C3B24] dark:text-[#82D0C2] px-2 py-1">
            Em foco: {hoveredName}
          </span>
        )}
      </div>

      {/* Canvas SVG cartográfico */}
      <div className="relative rounded-xl overflow-hidden border border-[#D8D4C8] dark:border-[#323B36] bg-[#DCE7EA] dark:bg-[#182228]">
        <svg
          viewBox={`${camera.x} ${camera.y} ${camera.w} ${camera.h}`}
          className="w-full h-[300px] sm:h-[360px] block select-none"
          role="img"
          aria-label="Mapa histórico dos povos e civilizações bíblicas"
        >
          {/* Massas terrestres */}
          {LAND_MASSES.map((poly, idx) => (
            <polygon
              key={`land-${idx}`}
              points={toPoints(poly)}
              className="fill-[#F3EFE2] stroke-[#C9C3B0] dark:fill-[#262C26] dark:stroke-[#485449]"
              strokeWidth={1.1}
            />
          ))}

          {/* Rios principais */}
          {RIVERS.map((river) => (
            <path
              key={river.name}
              d={toPolyline(river.path)}
              fill="none"
              className="stroke-[#84AEBE] dark:stroke-[#4F839B]"
              strokeWidth={1.6}
              strokeLinecap="round"
            />
          ))}

          {/* Áreas de influência dos povos visíveis */}
          {civilizations.map((civ) => {
            const isSelected = civ.id === selectedId;
            return (
              <polygon
                key={`poly-${civ.id}`}
                points={toPoints(civ.territoryPolygon)}
                fill={civ.territoryColor}
                fillOpacity={isSelected ? 0.34 : 0.16}
                stroke={civ.territoryColor}
                strokeWidth={isSelected ? 2 : 1}
                strokeDasharray={isSelected ? undefined : '4 2'}
                className="cursor-pointer transition-opacity"
                onClick={() => onSelectCivilization(civ)}
                onMouseEnter={() => setHoveredName(civ.name)}
                onMouseLeave={() => setHoveredName(null)}
              />
            );
          })}

          {/* Marcadores e rótulos */}
          {civilizations.map((civ) => {
            const { x, y } = projectLatLon(civ.centerLat, civ.centerLon);
            const isSelected = civ.id === selectedId;
            return (
              <g
                key={`marker-${civ.id}`}
                transform={`translate(${x}, ${y})`}
                className="cursor-pointer"
                onClick={() => onSelectCivilization(civ)}
                onMouseEnter={() => setHoveredName(civ.name)}
                onMouseLeave={() => setHoveredName(null)}
              >
                <circle
                  r={isSelected ? 7.5 : 5}
                  fill={isSelected ? '#2C3B24' : civ.territoryColor}
                  className={
                    isSelected
                      ? 'dark:fill-[#6BC2B2] stroke-[#FFFFFF] dark:stroke-[#181D1A]'
                      : 'stroke-[#FFFFFF] dark:stroke-[#181D1A]'
                  }
                  strokeWidth={1.8}
                />
                <text
                  x={9}
                  y={3.5}
                  fontSize={isSelected ? 11.5 : 9.5}
                  fontWeight={isSelected ? '700' : '600'}
                  className={
                    isSelected
                      ? 'fill-[#1D2618] stroke-[#F5F5F0] dark:fill-[#82D0C2] dark:stroke-[#1A201B]'
                      : 'fill-[#3C4437] stroke-[#F5F5F0] dark:fill-[#E6E2D5] dark:stroke-[#1A201B]'
                  }
                  strokeWidth={2.5}
                  paintOrder="stroke"
                >
                  {civ.name}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </section>
  );
}
