import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import type { DaletDestino } from '../core/destinos';
import {
  booleanValue,
  loadPersistedValue,
  oneOf,
  persistValue,
} from '../core/usePersistedState';
import {
  BookOpen,
  Camera,
  Clock3,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Compass,
  Crosshair,
  Layers,
  Loader2,
  Map as MapIcon,
  Maximize2,
  Minimize2,
  Minus,
  Mountain,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Route as RouteIcon,
  Scroll,
  Satellite,
  Search,
  X,
} from 'lucide-react';
import type { Map as MapLibreMap, Marker, StyleSpecification } from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
// O worker do MapLibre precisa ser emitido pelo Vite e apontado com
// setWorkerUrl. Sem isto, o MapLibre procura
// "./maplibre-gl-worker.mjs" ao lado do chunk, o arquivo não existe no
// build, o rewrite do SPA devolve o index.html e o worker nunca sobe:
// nenhum ladrilho é processado, o evento de carregamento nunca dispara
// e o mapa fica girando para sempre (print de Genildo, 13 dez 2026).
import maplibreWorkerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?url';
import {
  MAP_STYLE_DEADLINE_MS,
  nextBasemapAfterFailure,
  recordTileError,
  shouldShowFallback,
} from './atlasBasemapFallback';
import { COASTLINE_LAND_POLYGONS } from './atlasData';
import {
  ATLAS_ERAS,
  ATLAS_EVENTS,
  agruparRotasPorEra,
  eraForMapId,
  reconciliarEraRota,
  rotasAnimaveisDaEra,
  getCityProfile,
  type AtlasEra,
  type AtlasEraId,
  type AtlasTimelineEvent,
} from './atlasTimeline';

/** Eras sem rota não aparecem na tela. */
const ATLAS_ERAS_VISIVEIS = ATLAS_ERAS.filter((era) => era.status === 'pronto');
import { BiblePlaceCard, BiblePlacesSearch } from './BiblePlacesPanels';
import { BIBLE_PLACES, type BiblePlace } from './biblePlacesData';
import {
  BIBLE_PLACE_DETAIL_FOCUS_ZOOM,
  BIBLE_PLACE_FOCUS_ZOOM,
  ensureBiblePlacesLayer,
  findBiblePlaceAt,
  normalizePlaceName,
  searchAtlasPlaces,
  setSelectedBiblePlace,
  type AtlasSearchResult,
} from './biblePlacesLayer';
import {
  MAP_CREDIT,
  OTHER_MAPS,
  PAUL_JOURNEYS,
  type JourneyMap,
  type MapStop,
} from './journeyMaps';

/**
 * Mapa bíblico em tela cheia, na experiência dos aplicativos de mapa
 * (sem marca nem dados do Google): mapa ocupando a tela, controles
 * flutuando por cima e cartão inferior deslizável com as especificações
 * bíblicas da rota/cidade selecionada. Fundos para escolher, todos
 * de fontes abertas e gratuitas, sem chave, com crédito na tela:
 *  - Mapa: OpenFreeMap (dados OpenStreetMap);
 *  - Mapa antigo (protótipo local, 18 dez 2026, da imagem de
 *    referência de Genildo): o mesmo estilo vetorial recolorido em
 *    pergaminho/areia sobre mar azul-escuro, relevo sombreado e
 *    terreno 3D de dados abertos de altura (Mapterhorn), inclinação
 *    suave com bússola para voltar ao plano. Os dados de altura só
 *    baixam quando este fundo é escolhido, da região visível e com
 *    resolução limitada (maxzoom 10);
 *  - Relevo: terreno sombreado da EOX + camada de nomes/divisas da EOX;
 *  - Satélite: Sentinel-2 cloudless 2016 da EOX (CC BY 4.0) + nomes.
 * Controles só com símbolos (camadas, rotas, zoom) e cartão inferior
 * recolhido por padrão, para o mapa ocupar a tela (pedido de Genildo,
 * 13 dez 2026, depois do print poluído). Motor MapLibre GL (código
 * aberto). Rotas coloridas com traçado curvo
 * ligando as paradas na ordem do relato (esquemático, dito no crédito),
 * nomes das cidades em português pela nossa lista.
 *
 * Endurecimento de rede (13 dez 2026): a camada antiga do satélite foi
 * aposentada pelo provedor e o fundo caía para o contorno no aparelho.
 * Agora o estilo do fundo Mapa é buscado com prazo e nova tentativa; se
 * ele não vier, o mapa abre direto nos fundos de imagem (Relevo); se os
 * ladrilhos de um fundo falharem repetidamente, troca sozinho para o
 * próximo fundo com aviso; o contorno de costa só aparece quando nenhum
 * fundo carrega, com botão "Tentar de novo".
 *
 * Correção do giro infinito (13 dez 2026, print de Genildo): o worker
 * do MapLibre não era emitido no build e o mapa nunca carregava. Além
 * de apontar o worker (setWorkerUrl), o ciclo de vida não depende mais
 * só do evento "load" (que espera a primeira renderização completa):
 * a montagem acontece em "style.load", então rotas e cidades aparecem
 * mesmo se os ladrilhos demorarem; um vigia com prazo máximo encerra o
 * carregamento com o contorno de reserva; e os erros de ladrilho
 * contam em janela móvel, sem zerar a cada "idle". Ver
 * atlasBasemapFallback.ts.
 */

export interface SatelliteAtlasInitialFocus {
  mapId: string;
  lat: number;
  lon: number;
  zoom: number;
}

/** Print do mapa para as anotações (pedido de Genildo, 18 dez 2026). */
export interface PrintMapa {
  /** Imagem JPEG embutida, leve (largura máxima de 1024px). */
  dados: string;
  titulo: string;
  detalhe: string;
  /** Referências exatas dos lugares da posição do print. */
  referencias?: Array<{
    bookId: string;
    chapter: number;
    verse: number;
    rotulo: string;
  }>;
  /** Lugares da posição, para cartões nas Anotações. */
  lugares?: Array<{
    id: string;
    nome: string;
    tipo: string;
    nomeModerno: string | null;
    lat: number;
    lng: number;
    totalReferencias: number;
  }>;
}
export type CapturarPrintMapa = () => Promise<PrintMapa | null>;

export interface SatelliteAtlasViewProps {
  onOpenPassage: (stop: MapStop) => void;
  /**
   * Modo Linha do Tempo (18 dez 2026): o mesmo mapa do Atlas, com as
   * 17 eras no seletor e a animação profissional da rota por cima —
   * um mapa só na aplicação, sem motor duplicado. Props opcionais e
   * retrocompatíveis: Atlas, mini-mapa do Leitor e busca universal
   * seguem como estavam.
   */
  modoLinhaTempo?: boolean;
  /** Altura do mapa quando embutido (padrão: tela cheia do Atlas). */
  alturaClassName?: string;
  /** Era pedida de fora (filtro da linha do tempo), por id. */
  eraControladaId?: string | null;
  /** Rota pedida de fora (evento da linha do tempo), por id. */
  rotaControladaId?: string | null;
  /** Muda a cada pedido externo, para reaplicar mesmo repetido. */
  controleNonce?: number;
  onEraSelecionada?: (eraId: string) => void;
  onRotaSelecionada?: (rotaId: string) => void;
  /**
   * Toque numa parada no modo Linha do Tempo: quem hospeda abre o
   * card específico daquele ponto (o mesmo card flutuante), em vez
   * do Raio-X da cidade — uma ficha só, sem duplicar.
   */
  onParadaLinhaTempo?: (stop: MapStop, journey: JourneyMap) => void;
  /**
   * Registra a função de print do mapa (botão de anotações do
   * hospedeiro): compõe o canvas do MapLibre com os marcadores
   * HTML por cima, sem biblioteca nova. Limite honesto: painéis e
   * botões da tela não entram; entram fundo, rotas, marcadores e
   * rótulos das paradas, com o crédito do fundo.
   */
  registrarCapturaMapa?: (capturar: CapturarPrintMapa | null) => void;
  /**
   * Botão de print no canto do Atlas (pedido de Genildo, 23 dez
   * 2026): captura o mapa na posição e no zoom atuais e o
   * hospedeiro oferece copiar para as Anotações/Caderno.
   */
  onCapturarPrint?: () => void;
  /**
   * Fora da Linha do Tempo (mapa do texto bíblico/Atlas): botão
   * “Linha do Tempo” levando à cronologia no modelo Mapa, com a
   * era, a rota e a parada que a pessoa estava vendo (pedido de
   * Genildo, 18 dez 2026 — um mapa só, sem dois comportamentos
   * desencontrados e sem caminho escondido entre os lugares).
   */
  onAbrirLinhaTempo?: (contexto: {
    eraId: AtlasEraId;
    rotaId: string | null;
    parada: MapStop | null;
  }) => void;
  /** Enquadramento vindo do mini-mapa do Leitor ou do Assistente. */
  initialFocus?: SatelliteAtlasInitialFocus | null;
  /** Pedido da busca universal: `lugar:<placeId>` ou `cidade:<nome>`. */
  initialDestino?: DaletDestino | null;
  destinoRequestNonce?: number;
}

type BasemapMode = 'mapa' | 'antigo' | 'relevo' | 'satelite';

const BASEMAP_STORAGE_KEY = 'dalet_atlas_basemap_v1';
const MAP_STYLE_URL = 'https://tiles.openfreemap.org/styles/liberty';
const EOX_TILES = 'https://tiles.maps.eox.at/wmts/1.0.0';
const TERRAIN_TILES = `${EOX_TILES}/terrain_3857/default/g/{z}/{y}/{x}.jpg`;
// 2016 é a edição CC BY 4.0; as mais novas são CC BY-NC-SA. A camada
// antiga "s2cloudless-2016_3857" foi aposentada (404) — a atual é esta.
const SATELLITE_TILES = `${EOX_TILES}/s2cloudless_3857/default/g/{z}/{y}/{x}.jpg`;
const OVERLAY_TILES = `${EOX_TILES}/overlay_3857/default/g/{z}/{y}/{x}.png`;
// Dados abertos de altura do Mapa antigo (Mapterhorn, Terrarium,
// crédito em mapterhorn.com/attribution). A fonte só é criada quando
// o fundo é escolhido: nada baixa ao abrir o aplicativo nem nos
// outros fundos. Medido em 18 dez 2026: cada bloco de altura pesa
// 150–250 KB; com tileSize 512 uma vista web pedia ~15 blocos
// (2,3–3,7 MB) e o mapa travava. Declarar tileSize 1024 faz o
// MapLibre pedir os blocos um nível acima, esticados: ~6 blocos por
// vista web, relevo um pouco mais macio — que combina com o mapa
// antigo — e maxzoom 9 segura a resolução ao aproximar.
const ANTIGO_DEM_TILEJSON = 'https://tiles.mapterhorn.com/tilejson.json';
const ANTIGO_PITCH = 42;
const ANTIGO_PLANO_STORAGE_KEY = 'dalet_atlas_antigo_plano_v1';
const MIN_ZOOM = 3.5;
const MAX_ZOOM = 12;

const BASEMAP_OPTIONS: Array<{ mode: BasemapMode; label: string }> = [
  { mode: 'mapa', label: 'Mapa' },
  { mode: 'antigo', label: 'Mapa antigo' },
  { mode: 'relevo', label: 'Relevo' },
  { mode: 'satelite', label: 'Satélite' },
];

const BASEMAP_CREDITS: Record<BasemapMode, string> = {
  mapa: 'OpenFreeMap © OpenMapTiles · Dados © OpenStreetMap',
  antigo: 'Mapa antigo: © OpenMapTiles · Dados © OpenStreetMap · Relevo © Mapterhorn',
  relevo: 'Relevo: dados © OpenStreetMap e outros, desenho © EOX',
  satelite: 'Sentinel-2 cloudless 2016 · EOX (CC BY 4.0)',
};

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

const ALL_JOURNEYS: JourneyMap[] = [...PAUL_JOURNEYS, ...OTHER_MAPS];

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

/** Pontos suaves da rota com o índice do trecho (parada de destino). */
function smoothRoutePoints(
  stops: MapStop[],
): Array<{ coord: [number, number]; trecho: number }> {
  const pts = stops.map((s) => [s.lon, s.lat] as [number, number]);
  if (pts.length < 2) return pts.map((coord) => ({ coord, trecho: 0 }));
  const out: Array<{ coord: [number, number]; trecho: number }> = [];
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
      out.push({
        coord: [catmull(p0[0], p1[0], p2[0], p3[0]), catmull(p0[1], p1[1], p2[1], p3[1])],
        trecho: i + 1,
      });
    }
  }
  out.push({ coord: pts[pts.length - 1], trecho: pts.length - 1 });
  return out;
}

const VELOCIDADES_ANIMACAO = [0.5, 0.75, 1, 1.5, 2, 3, 4];

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/** Busca o estilo do fundo Mapa com prazo; tenta duas vezes. */
async function fetchMapStyle(): Promise<StyleSpecification | null> {
  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      const controller = new AbortController();
      const timer = window.setTimeout(() => controller.abort(), 9000);
      const response = await fetch(MAP_STYLE_URL, { signal: controller.signal });
      window.clearTimeout(timer);
      if (response.ok) return (await response.json()) as StyleSpecification;
    } catch {
      // Rede lenta ou fora: tenta de novo uma vez, depois usa os fundos
      // de imagem, que não dependem deste arquivo.
    }
    await new Promise((resolve) => window.setTimeout(resolve, 800));
  }
  return null;
}

const FALLBACK_STYLE: StyleSpecification = {
  version: 8,
  sources: {},
  layers: [
    { id: 'dalet-fundo', type: 'background', paint: { 'background-color': '#aad3df' } },
  ],
};

/** Chave da escolha recolhido/expandido do controle da rota. */
const PAINEL_ROTA_STORAGE_KEY = 'dalet_linha_tempo_painel_rota_v1';

/** Estado da aba de baixo do mapa do texto/Atlas, como o usuário
 *  deixar: oculta (só a alça), resumo (era, deslize e chips) ou
 *  expandida (conteúdo da época/cidade). */
type CartaoMapaEstado = 'oculta' | 'resumo' | 'expandida';
const CARTAO_MAPA_STORAGE_KEY = 'dalet_atlas_cartao_v1';

/**
 * Escolha inicial do mapa já reconciliada. No modo Linha do Tempo,
 * era salva e rota salva podem vir desencontradas (a era vinha do
 * Atlas e a rota era um padrão fixo: "Igreja em Atos" com a rota
 * "Abraão", verificação ao vivo de 18 dez 2026). A era salva manda
 * e a rota é ajustada para uma rota dela — ou nula, se a era não
 * tem rota animável. Fora da Linha do Tempo, nada muda no Atlas.
 */
function escolhaInicialMapa(
  modoLinhaTempo: boolean,
  initialFocus: SatelliteAtlasInitialFocus | null | undefined,
): { mapId: string; eraId: AtlasEraId; rotaId: string | null } {
  const mapIdsValidos = ['paulo', ...ALL_JOURNEYS.map((journey) => journey.id)];
  if (initialFocus) {
    const rotaCandidata =
      initialFocus.mapId === 'paulo' ? 'paulo-1' : initialFocus.mapId;
    const reconciliada = reconciliarEraRota(
      eraForMapId(initialFocus.mapId),
      rotaCandidata,
    );
    return {
      mapId: initialFocus.mapId,
      eraId: reconciliada.eraId,
      rotaId: reconciliada.rotaId,
    };
  }
  const mapIdSalvo = loadPersistedValue(
    'dalet_atlas_mapa_v1',
    'paulo',
    oneOf(mapIdsValidos),
  );
  const eraSalva = loadPersistedValue(
    'dalet_atlas_epoca_v1',
    eraForMapId(mapIdSalvo),
    oneOf(ATLAS_ERAS.map((era) => era.id)),
  );
  const rotaCandidata = mapIdSalvo === 'paulo' ? 'paulo-1' : mapIdSalvo;
  if (!modoLinhaTempo) {
    return { mapId: mapIdSalvo, eraId: eraSalva, rotaId: rotaCandidata };
  }
  const reconciliada = reconciliarEraRota(eraSalva, rotaCandidata);
  const era = ATLAS_ERAS.find((item) => item.id === reconciliada.eraId);
  return {
    // Era com rota: o mapa selecionado é o da era. Era sem rota:
    // mantém o mapa salvo, para o Atlas reabrir como o usuário deixou.
    mapId: era?.mapIds[0] ?? mapIdSalvo,
    eraId: reconciliada.eraId,
    rotaId: reconciliada.rotaId,
  };
}

export function SatelliteAtlasView({
  onOpenPassage,
  modoLinhaTempo = false,
  alturaClassName,
  eraControladaId,
  rotaControladaId,
  controleNonce,
  onEraSelecionada,
  onRotaSelecionada,
  onParadaLinhaTempo,
  registrarCapturaMapa,
  onCapturarPrint,
  onAbrirLinhaTempo,
  initialFocus,
  initialDestino,
  destinoRequestNonce,
}: SatelliteAtlasViewProps) {
  // Época e rota lembradas neste aparelho; um enquadramento pedido
  // por outra tela (initialFocus) manda na abertura sem apagar a
  // escolha salva — ela só muda quando o usuário troca aqui.
  const [escolhaInicial] = useState(() =>
    escolhaInicialMapa(modoLinhaTempo, initialFocus),
  );
  const [selectedMapId, setSelectedMapIdState] = useState<string>(
    () => escolhaInicial.mapId,
  );
  const setSelectedMapId = (mapId: string) => {
    setSelectedMapIdState(mapId);
    persistValue('dalet_atlas_mapa_v1', mapId);
  };
  const [eraId, setEraIdState] = useState<AtlasEraId>(
    () => escolhaInicial.eraId,
  );
  const setEraId = (nextEraId: AtlasEraId) => {
    setEraIdState(nextEraId);
    persistValue('dalet_atlas_epoca_v1', nextEraId);
  };
  const [selected, setSelected] = useState<SelectedStop | null>(null);
  const [basemap, setBasemap] = useState<BasemapMode>(() => {
    try {
      const saved = window.localStorage.getItem(BASEMAP_STORAGE_KEY);
      return saved === 'satelite' || saved === 'relevo' || saved === 'antigo'
        ? saved
        : 'mapa';
    } catch {
      return 'mapa';
    }
  });
  // Mapa antigo inclinado ou plano, como o usuário deixar: a
  // bússola alterna e a escolha persiste (regra de 17 dez 2026).
  const [antigoPlano, setAntigoPlanoState] = useState<boolean>(() =>
    loadPersistedValue(ANTIGO_PLANO_STORAGE_KEY, false, booleanValue),
  );
  const setAntigoPlano = (plano: boolean) => {
    setAntigoPlanoState(plano);
    persistValue(ANTIGO_PLANO_STORAGE_KEY, plano);
  };
  const [mapReady, setMapReady] = useState(false);
  const [tilesFailed, setTilesFailed] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [cartaoEstado, setCartaoEstadoState] = useState<CartaoMapaEstado>(() =>
    loadPersistedValue(
      CARTAO_MAPA_STORAGE_KEY,
      'resumo',
      oneOf(['oculta', 'resumo', 'expandida'] as const),
    ),
  );
  const setCartaoEstado = (estado: CartaoMapaEstado) => {
    setCartaoEstadoState(estado);
    persistValue(CARTAO_MAPA_STORAGE_KEY, estado);
  };
  const sheetExpanded = cartaoEstado === 'expandida';
  // Arrastar a alça da aba: para baixo esconde um nível, para cima
  // mostra um nível; o clique que fecha o arraste não alterna.
  const alcaArrasteRef = useRef<{ y: number; arrastou: boolean } | null>(null);
  const alternarCartao = () => {
    if (alcaArrasteRef.current?.arrastou) {
      alcaArrasteRef.current = null;
      return;
    }
    setCartaoEstado(
      cartaoEstado === 'oculta'
        ? 'resumo'
        : cartaoEstado === 'resumo'
          ? 'expandida'
          : 'resumo',
    );
  };
  const aoSoltarAlca = (clientY: number) => {
    const inicio = alcaArrasteRef.current;
    if (!inicio) return;
    const delta = clientY - inicio.y;
    if (Math.abs(delta) < 40) return;
    inicio.arrastou = true;
    if (delta > 0) {
      setCartaoEstado(cartaoEstado === 'expandida' ? 'resumo' : 'oculta');
    } else {
      setCartaoEstado(cartaoEstado === 'oculta' ? 'resumo' : 'expandida');
    }
  };
  // Faixa de eras e conteúdo do cartão (print da web, 18 dez
  // 2026): a faixa rolava com a barra escondida e sem setas, o
  // chip de Juízes ficava cortado na borda sem caminho com o
  // mouse; e a rolagem interna guardava a posição, abrindo o
  // texto sem o começo. Agora há setas, barra visível, roda do
  // mouse rola a faixa, o chip ativo entra na vista e o conteúdo
  // volta ao topo ao trocar de era/cidade ou expandir.
  const faixaErasRef = useRef<HTMLDivElement | null>(null);
  const conteudoCartaoRef = useRef<HTMLDivElement | null>(null);
  const [faixaErasBordas, setFaixaErasBordas] = useState({ inicio: true, fim: false });
  const atualizarBordasFaixa = useCallback(() => {
    const el = faixaErasRef.current;
    if (!el) return;
    setFaixaErasBordas({
      inicio: el.scrollLeft <= 2,
      fim: el.scrollLeft >= el.scrollWidth - el.clientWidth - 2,
    });
  }, []);
  const rolarFaixaEras = (direcao: 1 | -1) => {
    faixaErasRef.current?.scrollBy({ left: direcao * 220, behavior: 'smooth' });
  };
  useEffect(() => {
    const el = faixaErasRef.current;
    if (!el) return;
    // Rola só a faixa: scrollIntoView no chip rolaria a página
    // junto (defeito de 22 dez 2026 na Biblioteca).
    const chipAtivo = el.querySelector<HTMLElement>('[aria-pressed="true"]');
    if (chipAtivo) {
      const inicio =
        chipAtivo.getBoundingClientRect().left -
        el.getBoundingClientRect().left +
        el.scrollLeft;
      const fim = inicio + chipAtivo.offsetWidth;
      if (inicio < el.scrollLeft) el.scrollTo({ left: inicio - 8 });
      else if (fim > el.scrollLeft + el.clientWidth)
        el.scrollTo({ left: fim - el.clientWidth + 8 });
    }
    atualizarBordasFaixa();
  }, [eraId, cartaoEstado, atualizarBordasFaixa]);
  useEffect(() => {
    const el = faixaErasRef.current;
    if (!el) return;
    const aoRodar = (event: WheelEvent) => {
      if (Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return;
      if (el.scrollWidth <= el.clientWidth) return;
      event.preventDefault();
      el.scrollLeft += event.deltaY;
    };
    el.addEventListener('wheel', aoRodar, { passive: false });
    return () => el.removeEventListener('wheel', aoRodar);
  }, [cartaoEstado]);
  useEffect(() => {
    if (conteudoCartaoRef.current) conteudoCartaoRef.current.scrollTop = 0;
  }, [eraId, selected, cartaoEstado]);
  // Tela cheia do próprio mapa do texto/Atlas: o botão mora na
  // coluna da direita, acima da aba de baixo — nunca escondido
  // atrás dela. Na Linha do Tempo quem oferece é o hospedeiro.
  const mapaWrapRef = useRef<HTMLDivElement | null>(null);
  const [mapaTelaCheia, setMapaTelaCheia] = useState(false);
  const [mapaExpandidoPagina, setMapaExpandidoPagina] = useState(false);
  useEffect(() => {
    const aoMudar = () => {
      setMapaTelaCheia(Boolean(document.fullscreenElement));
      if (!document.fullscreenElement) setMapaExpandidoPagina(false);
    };
    document.addEventListener('fullscreenchange', aoMudar);
    return () => document.removeEventListener('fullscreenchange', aoMudar);
  }, []);
  const alternarTelaCheiaMapa = async () => {
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
        return;
      }
      if (mapaExpandidoPagina) {
        setMapaExpandidoPagina(false);
        return;
      }
      const wrap = mapaWrapRef.current;
      if (wrap?.requestFullscreen) {
        await wrap.requestFullscreen();
      } else {
        setMapaExpandidoPagina(true);
      }
    } catch {
      setMapaExpandidoPagina(true);
    }
  };
  const [openPanel, setOpenPanel] = useState<'busca' | 'camadas' | 'rotas' | null>(null);
  const [selectedPlace, setSelectedPlace] = useState<BiblePlace | null>(null);
  const [placeAnchor, setPlaceAnchor] = useState<{ x: number; y: number } | null>(null);
  const [zoomLevel, setZoomLevel] = useState((initialFocus?.zoom ?? 7) - 1);
  const [isWeb, setIsWeb] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(min-width: 1024px)').matches,
  );
  const [popupAnchor, setPopupAnchor] = useState<{ x: number; y: number } | null>(null);
  // Animação da rota (modo Linha do Tempo): progresso 0–1 sobre a
  // rota única visível, câmera seguindo o viajante até o usuário
  // arrastar o mapa — aí a câmera solta e o botão retoma.
  // Rota da animação já combinando com a era ao abrir; nula quando
  // a era não tem rota animável (estado honesto no painel).
  const [animRotaId, setAnimRotaId] = useState<string | null>(
    () => escolhaInicial.rotaId,
  );
  const [animTocando, setAnimTocando] = useState(false);
  const [animVelocidadeIdx, setAnimVelocidadeIdx] = useState(2);
  const [animProgresso, setAnimProgresso] = useState(0);
  const [animCameraSeguindo, setAnimCameraSeguindo] = useState(true);
  // Controle da animação bem discreto (verificação ao vivo, 18 dez
  // 2026): abre RECOLHIDO e pequeno — só tocar/pausar e abrir o
  // controle — e expande só quando o usuário toca. A escolha
  // persiste como ele deixar (regra de 17 dez 2026).
  const [animPainelAberto, setAnimPainelAbertoState] = useState<boolean>(() =>
    loadPersistedValue(PAINEL_ROTA_STORAGE_KEY, false, booleanValue),
  );
  const setAnimPainelAberto = (aberto: boolean) => {
    setAnimPainelAbertoState(aberto);
    persistValue(PAINEL_ROTA_STORAGE_KEY, aberto);
  };
  const animUltimoEstadoRef = useRef(0);
  const animUltimoDesenhoRef = useRef(0);
  const animUltimaCameraRef = useRef(0);
  const animProgressoRef = useRef(0);
  const animTocandoRef = useRef(false);
  animTocandoRef.current = animTocando;
  const animVelocidadeRef = useRef(1);
  animVelocidadeRef.current = VELOCIDADES_ANIMACAO[animVelocidadeIdx];
  const animCameraRef = useRef(true);
  animCameraRef.current = animCameraSeguindo;
  const viajanteMarkerRef = useRef<Marker | null>(null);
  const animParadaRef = useRef(-1);
  const selectedRef = useRef<SelectedStop | null>(null);
  selectedRef.current = selected;
  const selectedPlaceRef = useRef<BiblePlace | null>(null);
  selectedPlaceRef.current = selectedPlace;

  const mapHostRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<MapLibreMap | null>(null);
  const markersRef = useRef<Marker[]>([]);
  // Ponto de cada marcador, para destacar a parada escolhida sem
  // recriar todos os marcadores a cada parada da animação.
  const markerDotsRef = useRef(
    new Map<string, { dot: HTMLElement; color: string }>(),
  );
  const eraIdRef = useRef<AtlasEraId>(eraId);
  eraIdRef.current = eraId;
  const basemapRef = useRef<BasemapMode>(basemap);
  basemapRef.current = basemap;
  const fittedForRef = useRef<string>('');
  const styleLoadedRef = useRef(false);
  const failedModesRef = useRef<Set<BasemapMode>>(new Set());
  const tileErrorTimestampsRef = useRef<number[]>([]);
  // Pintura original das camadas do estilo vetorial, guardada na
  // montagem para o Mapa antigo recolorir e os outros fundos
  // restaurarem exatamente como estavam.
  const estiloOriginalRef = useRef<
    Map<string, { paint: Record<string, unknown>; visibility?: string }>
  >(new Map());
  const tilesFailedRef = useRef(false);
  tilesFailedRef.current = tilesFailed;
  const eventTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const query = window.matchMedia('(min-width: 1024px)');
    const onChange = () => setIsWeb(query.matches);
    query.addEventListener('change', onChange);
    return () => query.removeEventListener('change', onChange);
  }, []);

  // Print do mapa para as anotações: força um redesenho e captura
  // no quadro seguinte (sem preserveDrawingBuffer, que pesaria em
  // todo quadro), compõe os marcadores HTML (ponto e rótulo) sobre
  // o canvas e reduz para no máximo 1024px de largura em JPEG —
  // leve para guardar no aparelho. Painéis/botões não entram.
  useEffect(() => {
    if (!registrarCapturaMapa) return;
    const capturar: CapturarPrintMapa = () =>
      new Promise((resolve) => {
        const map = mapRef.current;
        const host = mapHostRef.current;
        if (!map || !host) { resolve(null); return; }
        let resolvido = false;
        const concluir = (valor: PrintMapa | null) => {
          if (!resolvido) { resolvido = true; resolve(valor); }
        };
        const prazo = window.setTimeout(() => concluir(null), 4000);
        map.once('render', () => {
          window.clearTimeout(prazo);
          try {
            const origem = map.getCanvas();
            const escala = Math.min(1, 1024 / Math.max(origem.width, 1));
            const largura = Math.max(1, Math.round(origem.width * escala));
            const altura = Math.max(1, Math.round(origem.height * escala));
            const tela = document.createElement('canvas');
            tela.width = largura; tela.height = altura;
            const ctx = tela.getContext('2d');
            if (!ctx) { concluir(null); return; }
            ctx.drawImage(origem, 0, 0, largura, altura);
            // Marcadores HTML por cima: ponto e rótulo da parada.
            const caixa = host.getBoundingClientRect();
            const fatorX = largura / Math.max(caixa.width, 1);
            const fatorY = altura / Math.max(caixa.height, 1);
            host.querySelectorAll('.maplibregl-marker').forEach((el) => {
              const r = (el as HTMLElement).getBoundingClientRect();
              const cx = (r.left + r.width / 2 - caixa.left) * fatorX;
              const cy = (r.top + r.height / 2 - caixa.top) * fatorY;
              if (cx < -40 || cy < -40 || cx > largura + 40 || cy > altura + 40) return;
              ctx.beginPath();
              ctx.arc(cx, cy, Math.max(3, 4 * fatorX), 0, Math.PI * 2);
              ctx.fillStyle = '#b45309';
              ctx.fill();
              ctx.lineWidth = 1.5;
              ctx.strokeStyle = '#ffffff';
              ctx.stroke();
              const rotulo = (el.textContent ?? '').trim().slice(0, 40);
              if (rotulo) {
                ctx.font = `600 ${Math.max(10, 12 * fatorX)}px sans-serif`;
                ctx.lineWidth = 3;
                ctx.strokeStyle = 'rgba(255,255,255,0.9)';
                ctx.strokeText(rotulo, cx + 7 * fatorX, cy + 4 * fatorY);
                ctx.fillStyle = '#1f2937';
                ctx.fillText(rotulo, cx + 7 * fatorX, cy + 4 * fatorY);
              }
            });
            // Crédito do fundo, como na tela.
            const credito = BASEMAP_CREDITS[basemapRef.current];
            ctx.font = `${Math.max(9, 10 * fatorX)}px sans-serif`;
            const larguraCredito = ctx.measureText(credito).width + 12;
            ctx.fillStyle = 'rgba(255,255,255,0.85)';
            ctx.fillRect(largura - larguraCredito, altura - 20 * fatorY, larguraCredito, 20 * fatorY);
            ctx.fillStyle = '#374151';
            ctx.fillText(credito, largura - larguraCredito + 6, altura - 7 * fatorY);
            const jornada = animJourneyRef.current;
            const parada = animParadaPrintRef.current;
            // Informações detalhadas da posição do print (pedido
            // de Genildo, 23 dez 2026): centro, zoom, era, rota,
            // lugar selecionado e lugares/paradas visíveis no
            // enquadramento, com referências exatas e crédito.
            const centro = map.getCenter();
            const zoom = map.getZoom();
            const limites = map.getBounds();
            const dentro = (lat: number, lon: number) =>
              lat >= limites.getSouth() && lat <= limites.getNorth() &&
              lon >= limites.getWest() && lon <= limites.getEast();
            const paradasVisiveis = visibleJourneysRef.current
              .flatMap((rota) =>
                rota.stops
                  .filter((stop) => dentro(stop.lat, stop.lon))
                  .map((stop) => ({ rota, stop })),
              )
              .slice(0, 24);
            const lugaresVisiveis = BIBLE_PLACES
              .filter((lugar) => dentro(lugar.lat, lugar.lng))
              .slice(0, 24);
            const selecionada = selectedRef.current;
            const lugarSelecionado = selectedPlaceRef.current;
            const referenciasMap = new Map<string, { bookId: string; chapter: number; verse: number; rotulo: string }>();
            const juntarRef = (bookId: string, chapter: number, verse: number, rotulo: string) => {
              referenciasMap.set(`${bookId}:${chapter}:${verse}`, { bookId, chapter, verse, rotulo });
            };
            if (selecionada) juntarRef(selecionada.stop.bookId, selecionada.stop.chapter, selecionada.stop.verse, selecionada.stop.refLabel);
            if (parada) juntarRef(parada.bookId, parada.chapter, parada.verse, parada.refLabel);
            paradasVisiveis.forEach(({ stop }) => juntarRef(stop.bookId, stop.chapter, stop.verse, stop.refLabel));
            lugarSelecionado?.refs.forEach((r) => juntarRef(r.bookId, r.chapter, r.verse, `${lugarSelecionado.name} — ${r.chapter}:${r.verse}`));
            lugaresVisiveis.forEach((lugar) => lugar.refs.slice(0, 1).forEach((r) => juntarRef(r.bookId, r.chapter, r.verse, `${lugar.name} — ${r.chapter}:${r.verse}`)));
            const eraAtual = ATLAS_ERAS.find((e) => e.id === eraIdRef.current) ?? ATLAS_ERAS[5];
            concluir({
              dados: tela.toDataURL('image/jpeg', 0.82),
              titulo: jornada
                ? `Mapa — ${jornada.title}`
                : selecionada
                  ? `Mapa — ${selecionada.stop.name}`
                  : lugarSelecionado
                    ? `Mapa — ${lugarSelecionado.name}`
                    : `Mapa — ${eraAtual.label}`,
              detalhe: [
                `Era: ${eraAtual.label} (${eraAtual.dateLabel}).`,
                `Posição do print: centro ${centro.lat.toFixed(4)}, ${centro.lng.toFixed(4)} · zoom ${zoom.toFixed(1)}.`,
                jornada ? `Rota: ${jornada.title} — ${jornada.subtitle}.` : '',
                !jornada && visibleJourneysRef.current.length
                  ? `Rota em vista: ${visibleJourneysRef.current.map((rota) => rota.title).join('; ')}.`
                  : '',
                parada ? `Parada: ${parada.name} (${parada.refLabel}). ${parada.note}` : '',
                selecionada
                  ? `Lugar selecionado: ${selecionada.stop.name} (${selecionada.stop.refLabel}), ${selecionada.stop.lat.toFixed(4)}, ${selecionada.stop.lon.toFixed(4)}. ${selecionada.stop.note}`
                  : '',
                lugarSelecionado
                  ? `Lugar selecionado: ${lugarSelecionado.name}${lugarSelecionado.modernName ? ` (hoje ${lugarSelecionado.modernName})` : ''}, ${lugarSelecionado.lat.toFixed(4)}, ${lugarSelecionado.lng.toFixed(4)}.`
                  : '',
                paradasVisiveis.length
                  ? `Paradas visíveis: ${paradasVisiveis.map(({ stop }) => `${stop.name} (${stop.refLabel})`).join('; ')}.`
                  : '',
                lugaresVisiveis.length
                  ? `Lugares visíveis: ${lugaresVisiveis.map((lugar) => lugar.name).join('; ')}.`
                  : '',
                `Fundo: ${credito}. Lugares: OpenBible.info (CC BY 4.0). Traçado das rotas esquemático, ligando as paradas na ordem do relato.`,
              ].filter(Boolean).join('\n'),
              referencias: [...referenciasMap.values()].slice(0, 24),
              lugares: [
                ...(lugarSelecionado
                  ? [{
                      id: lugarSelecionado.id,
                      nome: lugarSelecionado.name,
                      tipo: lugarSelecionado.kind,
                      nomeModerno: lugarSelecionado.modernName,
                      lat: lugarSelecionado.lat,
                      lng: lugarSelecionado.lng,
                      totalReferencias: lugarSelecionado.refCount,
                    }]
                  : []),
                ...lugaresVisiveis
                  .filter((lugar) => lugar.id !== lugarSelecionado?.id)
                  .map((lugar) => ({
                    id: lugar.id,
                    nome: lugar.name,
                    tipo: lugar.kind,
                    nomeModerno: lugar.modernName,
                    lat: lugar.lat,
                    lng: lugar.lng,
                    totalReferencias: lugar.refCount,
                  })),
              ].slice(0, 12),
            });
          } catch {
            concluir(null);
          }
        });
        map.triggerRepaint();
      });
    registrarCapturaMapa(capturar);
    return () => registrarCapturaMapa(null);
  }, [registrarCapturaMapa]);

  const era = ATLAS_ERAS.find((e) => e.id === eraId) ?? ATLAS_ERAS[5];
  const eraRef = useRef<AtlasEra>(era);
  eraRef.current = era;
  const visibleJourneys = useMemo<JourneyMap[]>(() => {
    // Linha do Tempo: as rotas da era no mapa, cada uma na sua cor.
    // Com as rotas novas (18 dez 2026) são vinte e uma ao todo; desenhar
    // todas de uma vez sujaria o mapa e pesaria no aparelho fraco,
    // então a era mostra as dela e o painel lista todas para
    // animar — escolher uma rota de outra era leva a era junto.
    if (modoLinhaTempo) {
      const ids = rotasAnimaveisDaEra(era);
      return ALL_JOURNEYS.filter((journey) => ids.includes(journey.id));
    }
    if (era.status === 'em-preparacao') return [];
    if (selectedMapId === 'paulo') return PAUL_JOURNEYS;
    const found = ALL_JOURNEYS.find((m) => m.id === selectedMapId);
    return found ? [found] : PAUL_JOURNEYS;
  }, [selectedMapId, era, modoLinhaTempo]);
  const visibleJourneysRef = useRef(visibleJourneys);
  visibleJourneysRef.current = visibleJourneys;

  const activeTitle =
    era.status === 'em-preparacao'
      ? era.label
      : selectedMapId === 'paulo'
        ? 'Viagens missionárias de Paulo'
        : visibleJourneys[0].title;
  const activeSubtitle =
    era.status === 'em-preparacao'
      ? era.dateLabel
      : selectedMapId === 'paulo'
        ? 'Atos 13–28 · As quatro viagens, cada uma na sua cor'
        : visibleJourneys[0].subtitle;

  /* --- Animação da rota no próprio mapa (linha do tempo) --- */
  // Só anima rota que pertence à era atual: era sem rota animável
  // não mostra a rota anterior como se fosse dela.
  const animJourney =
    modoLinhaTempo && animRotaId && rotasAnimaveisDaEra(era).includes(animRotaId)
      ? (ALL_JOURNEYS.find((journey) => journey.id === animRotaId) ?? null)
      : null;
  const animGeometria = useMemo(() => {
    if (!animJourney) return null;
    const pontos = smoothRoutePoints(animJourney.stops);
    const acumuladas: number[] = [0];
    for (let i = 1; i < pontos.length; i += 1) {
      const [lonA, latA] = pontos[i - 1].coord;
      const [lonB, latB] = pontos[i].coord;
      const escalaLon = Math.max(Math.cos(((latA + latB) / 2) * (Math.PI / 180)), 0.3);
      acumuladas.push(
        acumuladas[i - 1] + Math.hypot((lonB - lonA) * escalaLon, latB - latA),
      );
    }
    const total = acumuladas[acumuladas.length - 1] || 1;
    const fracoesParadas = animJourney.stops.map((_, i) => {
      const indicePonto = Math.min(i * 18, pontos.length - 1);
      return acumuladas[indicePonto] / total;
    });
    return { pontos, acumuladas, total, fracoesParadas };
  }, [animJourney]);
  const animParadaIdx = useMemo(() => {
    if (!animGeometria) return 0;
    let idx = 0;
    animGeometria.fracoesParadas.forEach((fracao, i) => {
      if (fracao <= animProgresso + 1e-9) idx = i;
    });
    return idx;
  }, [animGeometria, animProgresso]);
  const animParada = animJourney?.stops[animParadaIdx] ?? null;
  const animJourneyRef = useRef<JourneyMap | null>(null);
  animJourneyRef.current = animJourney;
  const animParadaPrintRef = useRef<MapStop | null>(null);
  animParadaPrintRef.current = animParada;

  const desenharAnimacao = useCallback(
    (progresso: number) => {
      const map = mapRef.current;
      if (!map || !styleLoadedRef.current || !animJourney || !animGeometria) return;
      const { pontos, acumuladas, total } = animGeometria;
      const alvo = Math.min(Math.max(progresso, 0), 1) * total;
      const porTrecho = new Map<number, Array<[number, number]>>();
      const empurrar = (trecho: number, coord: [number, number]) => {
        const lista = porTrecho.get(trecho) ?? [];
        lista.push(coord);
        porTrecho.set(trecho, lista);
      };
      empurrar(pontos[0].trecho, pontos[0].coord);
      let viajante: [number, number] = pontos[0].coord;
      for (let i = 1; i < pontos.length; i += 1) {
        if (acumuladas[i] <= alvo) {
          empurrar(pontos[i].trecho, pontos[i].coord);
          viajante = pontos[i].coord;
        } else {
          const anterior = acumuladas[i - 1];
          const t =
            acumuladas[i] > anterior ? (alvo - anterior) / (acumuladas[i] - anterior) : 0;
          const [lonA, latA] = pontos[i - 1].coord;
          const [lonB, latB] = pontos[i].coord;
          viajante = [lonA + (lonB - lonA) * t, latA + (latB - latA) * t];
          empurrar(pontos[i].trecho, viajante);
          break;
        }
      }
      const features = [...porTrecho.entries()]
        .filter(([, coords]) => coords.length >= 2)
        .map(([trecho, coords]) => ({
          type: 'Feature' as const,
          properties: {
            color: animJourney.color,
            trecho: animJourney.stops[trecho]?.trecho === 'mar' ? 'mar' : 'terra',
          },
          geometry: { type: 'LineString' as const, coordinates: coords },
        }));
      // Rapidez: redesenhar a fonte GeoJSON e mandar a câmera a
      // cada quadro pesava no aparelho fraco. A linha atualiza a
      // ~20 quadros/s e a câmera a cada ~160ms; o marcador do
      // viajante continua suave a cada quadro.
      const agoraMs = performance.now();
      if (agoraMs - animUltimoDesenhoRef.current >= 50 || progresso >= 1) {
        animUltimoDesenhoRef.current = agoraMs;
        const source = map.getSource('dalet-animacao') as
          | { setData: (d: unknown) => void }
          | undefined;
        source?.setData({ type: 'FeatureCollection', features });
      }
      viajanteMarkerRef.current?.setLngLat(viajante);
      if (
        animTocandoRef.current &&
        animCameraRef.current &&
        agoraMs - animUltimaCameraRef.current >= 160
      ) {
        animUltimaCameraRef.current = agoraMs;
        map.easeTo({
          center: viajante,
          // Desloca o centro para a direita/baixo: o viajante e os
          // rótulos das paradas não ficam sob o painel de animação.
          offset:
            animPainelAberto && window.innerWidth >= 640 ? [150, 40] : [0, 70],
          zoom: Math.max(map.getZoom(), 5.4),
          duration: 210,
          easing: (t: number) => t,
        });
      }
    },
    [animJourney, animGeometria, animPainelAberto],
  );
  const desenharAnimacaoRef = useRef(desenharAnimacao);
  desenharAnimacaoRef.current = desenharAnimacao;

  const animJourneyId = animJourney?.id ?? null;
  useEffect(() => {
    setAnimTocando(false);
    animProgressoRef.current = 0;
    setAnimProgresso(0);
    animParadaRef.current = -1;
    setAnimCameraSeguindo(true);
  }, [animJourneyId]);

  useEffect(() => {
    if (!modoLinhaTempo || !mapReady || !animJourney) return;
    const map = mapRef.current;
    if (!map) return;
    let cancelado = false;
    let marker: Marker | null = null;
    void import('maplibre-gl').then((maplibregl) => {
      if (cancelado) return;
    const el = document.createElement('div');
    el.setAttribute('aria-hidden', 'true');
    el.style.width = '26px';
    el.style.height = '26px';
    el.style.pointerEvents = 'none';
    const anel = document.createElement('div');
    anel.className = 'dalet-viajante-anel';
    anel.style.cssText = `position:absolute;inset:0;border-radius:9999px;border:3px solid ${animJourney.color};opacity:0.55;`;
    const nucleo = document.createElement('div');
    nucleo.style.cssText = `position:absolute;inset:6px;border-radius:9999px;background:${animJourney.color};border:2.5px solid #ffffff;box-shadow:0 2px 8px rgba(0,0,0,0.45);`;
    el.append(anel, nucleo);
      marker = new maplibregl.Marker({ element: el })
        .setLngLat([animJourney.stops[0].lon, animJourney.stops[0].lat])
        .addTo(map);
      viajanteMarkerRef.current = marker;
      desenharAnimacaoRef.current(animProgressoRef.current);
    });
    return () => {
      cancelado = true;
      marker?.remove();
      if (viajanteMarkerRef.current === marker) viajanteMarkerRef.current = null;
    };
  }, [modoLinhaTempo, mapReady, animJourney]);

  useEffect(() => {
    if (!animTocando) desenharAnimacao(animProgresso);
  }, [animProgresso, animTocando, basemap, mapReady, desenharAnimacao]);

  // Era sem rota animável: apaga o traço e o viajante da rota
  // anterior, para o mapa não fingir uma animação daquela era.
  useEffect(() => {
    if (!modoLinhaTempo || animJourney) return;
    setAnimTocando(false);
    const source = mapRef.current?.getSource('dalet-animacao') as
      | { setData: (d: unknown) => void }
      | undefined;
    source?.setData({ type: 'FeatureCollection', features: [] });
  }, [modoLinhaTempo, animJourney, mapReady, basemap]);

  useEffect(() => {
    if (!animJourney || animParadaRef.current === animParadaIdx) return;
    animParadaRef.current = animParadaIdx;
    const stop = animJourney.stops[animParadaIdx];
    if (stop) setSelected({ stop, journey: animJourney });
  }, [animJourney, animParadaIdx]);

  useEffect(() => {
    if (!animTocando || !animJourney || !animGeometria) return;
    const reduzido = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduzido) {
      const timer = window.setInterval(() => {
        const fracoes = animGeometria.fracoesParadas;
        const proxima = fracoes.find((f) => f > animProgressoRef.current + 1e-6);
        if (proxima === undefined) {
          setAnimTocando(false);
          return;
        }
        animProgressoRef.current = proxima;
        setAnimProgresso(proxima);
        const stop = animJourney.stops[fracoes.indexOf(proxima)];
        const map = mapRef.current;
        if (stop && map && animCameraRef.current) {
          map.jumpTo({ center: [stop.lon, stop.lat], zoom: Math.max(map.getZoom(), 5.4) });
        }
      }, 1800 / animVelocidadeRef.current);
      return () => window.clearInterval(timer);
    }
    let raf = 0;
    let ultimo = performance.now();
    const duracaoTotal = Math.max(animJourney.stops.length - 1, 1) * 2600;
    const passo = (agora: number) => {
      const dt = Math.min(agora - ultimo, 120);
      ultimo = agora;
      const novo = Math.min(
        animProgressoRef.current + (dt * animVelocidadeRef.current) / duracaoTotal,
        1,
      );
      animProgressoRef.current = novo;
      // O estado (slider, parada, painel) atualiza ~7x por
      // segundo: a cada quadro ele re-renderizava a vista inteira
      // do mapa, causa principal da lentidão na animação.
      if (agora - animUltimoEstadoRef.current >= 150 || novo >= 1) {
        animUltimoEstadoRef.current = agora;
        setAnimProgresso(novo);
      }
      desenharAnimacaoRef.current(novo);
      if (novo >= 1) {
        setAnimTocando(false);
        return;
      }
      raf = window.requestAnimationFrame(passo);
    };
    raf = window.requestAnimationFrame(passo);
    return () => window.cancelAnimationFrame(raf);
  }, [animTocando, animJourney, animGeometria]);

  useEffect(() => {
    const aoEsconder = () => {
      if (document.hidden) setAnimTocando(false);
    };
    document.addEventListener('visibilitychange', aoEsconder);
    return () => document.removeEventListener('visibilitychange', aoEsconder);
  }, []);

  useEffect(() => {
    if (!controleNonce) return;
    // Pedido de fora (filtro de era, evento com rota, "Ver no
    // mapa"): era e rota aplicadas juntas, sempre combinando.
    const rotaPedida =
      rotaControladaId &&
      (rotaControladaId === 'paulo' ||
        ALL_JOURNEYS.some((m) => m.id === rotaControladaId))
        ? rotaControladaId === 'paulo'
          ? 'paulo-1'
          : rotaControladaId
        : null;
    const eraPedida =
      eraControladaId && ATLAS_ERAS.some((e) => e.id === eraControladaId)
        ? (eraControladaId as AtlasEraId)
        : null;
    if (rotaPedida) {
      // Rota pedida manda na era — salvo quando ela já pertence à
      // era pedida (o Êxodo dentro de Conquista, por exemplo).
      const eraDestino =
        eraPedida &&
        rotasAnimaveisDaEra(
          ATLAS_ERAS.find((e) => e.id === eraPedida) ?? ATLAS_ERAS[12],
        ).includes(rotaPedida)
          ? eraPedida
          : eraForMapId(rotaPedida);
      const reconciliada = reconciliarEraRota(eraDestino, rotaPedida);
      setEraId(reconciliada.eraId);
      setAnimRotaId(reconciliada.rotaId);
      setSelectedMapId(rotaControladaId as string);
    } else if (eraPedida) {
      const reconciliada = reconciliarEraRota(eraPedida, animRotaId);
      setEraId(reconciliada.eraId);
      setAnimRotaId(reconciliada.rotaId);
      const eraDestino = ATLAS_ERAS.find((e) => e.id === eraPedida);
      if (eraDestino?.mapIds[0]) setSelectedMapId(eraDestino.mapIds[0]);
      if (!reconciliada.rotaId) setAnimTocando(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [controleNonce]);

  const fitToJourneys = useCallback((journeys: JourneyMap[], animate = true) => {
    const map = mapRef.current;
    if (!map || journeys.length === 0) return;
    const stops = journeys.flatMap((j) => j.stops);
    const lons = stops.map((s) => s.lon);
    const lats = stops.map((s) => s.lat);
    const wide = window.innerWidth >= 640;
    map.fitBounds(
      [
        [Math.min(...lons), Math.min(...lats)],
        [Math.max(...lons), Math.max(...lats)],
      ],
      {
        // Espaço para os controles de cima e o cartão inferior.
        padding: modoLinhaTempo
          ? animPainelAberto
            ? wide
              ? { top: 180, bottom: 64, left: 316, right: 84 }
              : { top: 200, bottom: 64, left: 36, right: 84 }
            : // Painel recolhido e pequeno: enquadramento quase
              // centrado, sem reservar a faixa do painel expandido.
              { top: 84, bottom: 64, left: 36, right: 84 }
          : wide
            ? { top: 64, bottom: 96, left: 56, right: 72 }
            : { top: 64, bottom: 96, left: 32, right: 72 },
        maxZoom: 7.8,
        duration: animate ? 650 : 0,
      },
    );
  }, [modoLinhaTempo, animPainelAberto]);

  const applyBasemap = useCallback((mode: BasemapMode) => {
    const map = mapRef.current;
    if (!map || !styleLoadedRef.current) return;
    const antigo = mode === 'antigo';

    // Mapa antigo: a fonte de altura e as camadas de relevo/costa só
    // nascem na primeira escolha do fundo — nada baixa nos outros.
    if (antigo && !map.getSource('dalet-antigo-dem')) {
      map.addSource('dalet-antigo-dem', {
        type: 'raster-dem',
        url: ANTIGO_DEM_TILEJSON,
        tileSize: 1024,
        encoding: 'terrarium',
        maxzoom: 9,
        attribution:
          '<a href="https://mapterhorn.com/attribution">© Mapterhorn</a>',
      });
    }
    if (antigo && !map.getLayer('dalet-antigo-relevo')) {
      const firstSymbol = map
        .getStyle()
        .layers?.find((layer) => layer.type === 'symbol')?.id;
      map.addLayer(
        {
          id: 'dalet-antigo-relevo',
          type: 'hillshade',
          source: 'dalet-antigo-dem',
          layout: { visibility: 'none' },
          paint: {
            'hillshade-exaggeration': 0.5,
            'hillshade-shadow-color': '#5a3d1e',
            'hillshade-highlight-color': '#fff2d0',
            'hillshade-accent-color': '#8a6a35',
            'hillshade-illumination-direction': 315,
          },
        },
        firstSymbol,
      );
      if (map.getSource('openmaptiles')) {
        // Costa destacada em dourado, como na referência.
        map.addLayer(
          {
            id: 'dalet-antigo-costa',
            type: 'line',
            source: 'openmaptiles',
            'source-layer': 'water',
            layout: { visibility: 'none', 'line-join': 'round' },
            paint: {
              'line-color': '#d9b96a',
              'line-opacity': 0.85,
              'line-width': ['interpolate', ['linear'], ['zoom'], 4, 1, 7, 2, 10, 3],
            },
          },
          firstSymbol,
        );
      }
    }

    const visibility: Array<[string, boolean]> = [
      ['dalet-relevo', mode === 'relevo'],
      ['dalet-satelite', mode === 'satelite'],
      // Nomes/divisas da EOX só nos fundos de imagem; no Mapa antigo
      // os nomes são os do estilo vetorial, recoloridos.
      ['dalet-nomes', mode === 'relevo' || mode === 'satelite'],
      ['dalet-antigo-relevo', antigo],
      ['dalet-antigo-costa', antigo],
    ];
    for (const [layerId, visible] of visibility) {
      if (map.getLayer(layerId)) {
        map.setLayoutProperty(layerId, 'visibility', visible ? 'visible' : 'none');
      }
    }

    // Terreno 3D só no Mapa antigo; nos outros fundos, plano.
    try {
      if (antigo && map.getSource('dalet-antigo-dem')) {
        map.setTerrain({ source: 'dalet-antigo-dem', exaggeration: 1 });
      } else {
        map.setTerrain(null);
      }
    } catch {
      // Sem terreno neste aparelho: o relevo sombreado continua.
    }

    // Recolorir o estilo vetorial em pergaminho/mar profundo, ou
    // restaurar a pintura original guardada na montagem.
    // Correção de 18 dez 2026 (verificação ao vivo): a base da
    // terra é o background do estilo — ele estava azul-escuro e as
    // coberturas translúcidas (mata, grama, parque) deixavam o
    // norte ardósia, enquanto o deserto, opaco, ficava em areia.
    // Agora a base é pergaminho e toda cobertura veste tons de
    // areia quase opacos, com o relevo sombreado por cima.
    // E a restauração só grava propriedade válida para o tipo da
    // camada: gravar, por exemplo, background-color numa camada
    // fill faz o MapLibre lançar erro e a página ficava em branco
    // ao voltar do Mapa antigo para o Mapa.
    const propsPorTipo: Record<string, string[]> = {
      background: ['background-color', 'background-opacity'],
      raster: [
        'raster-opacity', 'raster-saturation', 'raster-brightness-min',
        'raster-brightness-max', 'raster-contrast', 'raster-hue-rotate',
      ],
      fill: [
        'fill-color', 'fill-opacity', 'fill-outline-color', 'fill-pattern',
        'fill-antialias',
      ],
      'fill-extrusion': [
        'fill-extrusion-color', 'fill-extrusion-opacity',
        'fill-extrusion-base', 'fill-extrusion-height',
      ],
      line: ['line-color', 'line-opacity', 'line-width', 'line-gap-width'],
      symbol: [
        'text-color', 'text-halo-color', 'text-halo-width', 'text-halo-blur',
        'icon-color', 'icon-halo-color', 'icon-halo-width', 'icon-opacity',
      ],
      circle: ['circle-color', 'circle-opacity', 'circle-stroke-color'],
      heatmap: ['heatmap-opacity'],
      hillshade: ['hillshade-exaggeration'],
    };
    const fundoImagem = mode === 'relevo' || mode === 'satelite';
    // A lista de camadas é lida uma vez: getStyle() dentro do laço
    // clonava o estilo inteiro 111 vezes a cada troca de fundo.
    const camadasPorId = new Map(
      (map.getStyle().layers ?? []).map((l) => [l.id, l]),
    );
    for (const [layerId, original] of estiloOriginalRef.current) {
      const layer = camadasPorId.get(layerId);
      if (!layer) continue;
      const validas = propsPorTipo[layer.type] ?? [];
      const idCamada = layerId.toLowerCase();
      // Rapidez (medido em 18 dez 2026): o estilo tem 111 camadas.
      // Nos fundos de imagem, as 86 camadas vetoriais de desenho
      // continuavam sendo desenhadas por baixo da imagem, sem
      // aparecer — só os nomes de lugar/água ficam. No Mapa
      // antigo saem o relevo natural do estilo (o sombreado de
      // altura já faz esse papel), prédios/extrusão 3D, contornos
      // de rua duplicados, túneis/pontes e detalhe moderno.
      const ocultar =
        fundoImagem
          ? !(
              idCamada === 'background' ||
              idCamada.startsWith('label_') ||
              idCamada.startsWith('water_name')
            )
          : antigo
            ? idCamada === 'natural_earth' ||
              idCamada === 'building' ||
              idCamada === 'building-3d' ||
              idCamada === 'road_area_pattern' ||
              idCamada === 'boundary_3' ||
              idCamada === 'boundary_disputed' ||
              idCamada.includes('casing') ||
              idCamada.includes('hatching') ||
              idCamada.startsWith('tunnel_') ||
              idCamada.startsWith('bridge_') ||
              idCamada.startsWith('road_minor') ||
              idCamada.startsWith('road_service') ||
              idCamada.startsWith('road_path') ||
              idCamada.startsWith('road_track') ||
              idCamada.startsWith('landuse_pitch') ||
              idCamada.startsWith('landuse_track') ||
              idCamada.startsWith('landuse_cemetery') ||
              idCamada.startsWith('landuse_hospital') ||
              idCamada.startsWith('landuse_school') ||
              idCamada.startsWith('landuse_residential') ||
              idCamada.startsWith('poi') ||
              idCamada.includes('housenumber') ||
              idCamada.startsWith('aeroway') ||
              idCamada.startsWith('airport') ||
              idCamada.includes('shield') ||
              idCamada.includes('one_way') ||
              idCamada.startsWith('highway-name')
            : false;
      if (ocultar) {
        map.setLayoutProperty(layerId, 'visibility', 'none');
        continue;
      }
      if (!antigo) {
        for (const prop of validas) {
          map.setPaintProperty(
            layerId,
            prop as never,
            (original.paint[prop] ?? undefined) as never,
          );
        }
        map.setLayoutProperty(
          layerId,
          'visibility',
          (original.visibility ?? 'visible') as 'visible' | 'none',
        );
        continue;
      }
      const id = idCamada;
      map.setLayoutProperty(
        layerId,
        'visibility',
        (original.visibility ?? 'visible') as 'visible' | 'none',
      );
      if (layer.type === 'background') {
        // Base da terra em pergaminho; o mar vem da camada water.
        map.setPaintProperty(layerId, 'background-color', '#d8bd8a');
        map.setPaintProperty(layerId, 'background-opacity', 1);
      } else if (layer.type === 'raster') {
        // Relevo natural do estilo, bem lavado, só como textura.
        map.setPaintProperty(layerId, 'raster-opacity', 0.16);
        map.setPaintProperty(layerId, 'raster-saturation', -0.85);
        map.setPaintProperty(layerId, 'raster-brightness-min', 0.35);
        map.setPaintProperty(layerId, 'raster-contrast', -0.15);
      } else if (layer.type === 'fill') {
        // Padrão de desenho (pântano, área de pedestre) sai: a cor
        // de areia manda, sem textura moderna por cima.
        map.setPaintProperty(layerId, 'fill-pattern', undefined as never);
        if (id === 'water') {
          map.setPaintProperty(layerId, 'fill-color', '#0d3d5c');
          map.setPaintProperty(layerId, 'fill-opacity', 1);
          map.setPaintProperty(layerId, 'fill-outline-color', '#d9b96a');
        } else if (id.includes('wood') || id.includes('park')) {
          map.setPaintProperty(layerId, 'fill-color', '#c9ad74');
          map.setPaintProperty(layerId, 'fill-opacity', 0.85);
          map.setPaintProperty(layerId, 'fill-outline-color', '#a07c3f');
        } else if (id.includes('grass') || id.includes('cemetery') ||
                   id.includes('pitch') || id.includes('track')) {
          map.setPaintProperty(layerId, 'fill-color', '#d3b982');
          map.setPaintProperty(layerId, 'fill-opacity', 0.9);
        } else if (id.includes('ice') || id.includes('wetland')) {
          map.setPaintProperty(layerId, 'fill-color', '#e6d7b4');
          map.setPaintProperty(layerId, 'fill-opacity', 0.95);
        } else if (id.includes('sand')) {
          map.setPaintProperty(layerId, 'fill-color', '#e9d29c');
          map.setPaintProperty(layerId, 'fill-opacity', 1);
        } else if (id.includes('building')) {
          map.setPaintProperty(layerId, 'fill-color', '#c4a26d');
          map.setPaintProperty(layerId, 'fill-opacity', 0.95);
          map.setPaintProperty(layerId, 'fill-outline-color', '#8a6a35');
        } else {
          // Residencial, hospital, escola e qualquer outra
          // cobertura: pergaminho quase opaco, sem escapar.
          map.setPaintProperty(layerId, 'fill-color', '#dec491');
          map.setPaintProperty(layerId, 'fill-opacity', 0.92);
          map.setPaintProperty(layerId, 'fill-outline-color', '#b28c4e');
        }
      } else if (layer.type === 'fill-extrusion') {
        map.setPaintProperty(layerId, 'fill-extrusion-color', '#c4a26d');
        map.setPaintProperty(layerId, 'fill-extrusion-opacity', 0.85);
      } else if (layer.type === 'line') {
        if (id.startsWith('waterway')) {
          map.setPaintProperty(layerId, 'line-color', '#2a6b8a');
          map.setPaintProperty(layerId, 'line-opacity', 0.9);
        } else if (id.includes('boundary')) {
          map.setPaintProperty(layerId, 'line-color', '#8a6a35');
          map.setPaintProperty(layerId, 'line-opacity', 0.75);
        } else if (id.includes('park')) {
          map.setPaintProperty(layerId, 'line-color', '#a07c3f');
          map.setPaintProperty(layerId, 'line-opacity', 0.6);
        } else if (id.includes('casing')) {
          map.setPaintProperty(layerId, 'line-color', '#a07c3f');
          map.setPaintProperty(layerId, 'line-opacity', 0.55);
        } else if (id.startsWith('road')) {
          map.setPaintProperty(layerId, 'line-color', '#efe0ba');
          map.setPaintProperty(layerId, 'line-opacity', 0.8);
        } else {
          map.setPaintProperty(layerId, 'line-color', '#a07c3f');
          map.setPaintProperty(layerId, 'line-opacity', 0.7);
        }
      } else if (layer.type === 'symbol') {
        const agua = id.includes('water') || id.includes('marine') || id.includes('ocean');
        map.setPaintProperty(layerId, 'text-color', agua ? '#cfe6f2' : '#3d2c14');
        map.setPaintProperty(
          layerId,
          'text-halo-color',
          agua ? 'rgba(10,46,68,0.85)' : '#f3e2b8',
        );
        map.setPaintProperty(layerId, 'text-halo-width', 1.4);
        map.setPaintProperty(layerId, 'text-halo-blur', 0.4);
        map.setPaintProperty(layerId, 'icon-color', '#8a6a35');
        map.setPaintProperty(layerId, 'icon-halo-color', '#f3e2b8');
        map.setPaintProperty(layerId, 'icon-halo-width', 1);
      }
    }
    // Troca de fundo nunca deixa a tela sem desenho: pede um
    // redesenho imediato depois de recolorir/restaurar e do
    // terreno ligar/desligar, em qualquer ordem de troca.
    map.triggerRepaint();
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
    // Traço da animação da rota (linha do tempo): contorno, linha
    // principal e tracejado nos trechos de mar. Sem camada de
    // brilho com blur: ela redesenhava borrada a cada quadro da
    // animação e pesava no aparelho fraco (medido em 18 dez 2026).
    map.addSource('dalet-animacao', {
      type: 'geojson',
      data: { type: 'FeatureCollection', features: [] },
    });
    map.addLayer({
      id: 'dalet-animacao-contorno',
      type: 'line',
      source: 'dalet-animacao',
      layout: { 'line-cap': 'round', 'line-join': 'round' },
      paint: {
        'line-color': '#ffffff',
        'line-opacity': 0.95,
        'line-width': ['interpolate', ['linear'], ['zoom'], 4, 7.5, 7, 11, 10, 15],
      },
    });
    map.addLayer({
      id: 'dalet-animacao-linha',
      type: 'line',
      source: 'dalet-animacao',
      layout: { 'line-cap': 'round', 'line-join': 'round' },
      paint: {
        'line-color': ['get', 'color'],
        'line-width': ['interpolate', ['linear'], ['zoom'], 4, 4.2, 7, 6.8, 10, 9.5],
      },
    });
    map.addLayer({
      id: 'dalet-animacao-mar',
      type: 'line',
      source: 'dalet-animacao',
      filter: ['==', ['get', 'trecho'], 'mar'],
      layout: { 'line-cap': 'round', 'line-join': 'round' },
      paint: {
        'line-color': '#ffffff',
        'line-opacity': 0.9,
        'line-dasharray': [0.1, 1.6],
        'line-width': ['interpolate', ['linear'], ['zoom'], 4, 2, 7, 3.2, 10, 4.4],
      },
    });
  }, []);

  // Criação do mapa (MapLibre carregado sob demanda, só nesta tela).
  useEffect(() => {
    let cancelled = false;
    let map: MapLibreMap | null = null;
    let resizeObserver: ResizeObserver | null = null;
    styleLoadedRef.current = false;
    failedModesRef.current = new Set();
    tileErrorTimestampsRef.current = [];
    setMapReady(false);
    setTilesFailed(false);
    // Vigia com prazo máximo desde o início da tentativa (importação do
    // MapLibre + busca do estilo + criação do mapa): se o estilo não
    // carregar no prazo, o carregamento encerra com o contorno de
    // reserva e "Tentar de novo" — nunca giro infinito. Se o mapa
    // carregar depois disso, a montagem limpa a reserva.
    const startedAt = Date.now();
    const watchdog = window.setTimeout(() => {
      if (
        !cancelled &&
        shouldShowFallback(startedAt, Date.now(), styleLoadedRef.current)
      ) {
        setTilesFailed(true);
      }
    }, MAP_STYLE_DEADLINE_MS);
    (async () => {
      try {
        const [maplibregl, libertyStyle] = await Promise.all([
          import('maplibre-gl'),
          fetchMapStyle(),
        ]);
        if (cancelled || !mapHostRef.current) return;
        if (!libertyStyle) {
          // Sem o estilo vetorial, Mapa e Mapa antigo não desenham:
          // os dois caem para o Relevo, com aviso honesto.
          failedModesRef.current.add('mapa');
          failedModesRef.current.add('antigo');
          if (basemapRef.current === 'mapa' || basemapRef.current === 'antigo') {
            const rotulo =
              basemapRef.current === 'antigo' ? 'Mapa antigo' : 'Mapa';
            setBasemap('relevo');
            setNotice(
              `O fundo ${rotulo} não carregou agora — mostrando o Relevo. Toque no botão de camadas para tentar de novo.`,
            );
          }
        }
        // Worker emitido pelo Vite (ver import no topo): sem apontar,
        // o MapLibre procura o arquivo ao lado do chunk, não acha no
        // build e o mapa nunca carrega.
        maplibregl.setWorkerUrl(maplibreWorkerUrl);
        map = new maplibregl.Map({
          container: mapHostRef.current,
          style: libertyStyle ?? FALLBACK_STYLE,
          center: initialFocus
            ? [initialFocus.lon, initialFocus.lat]
            : [27, 37.5],
          // Zoom do foco veio da escala antiga (tiles de 256px); no MapLibre
          // (512px) o mesmo enquadramento é um nível abaixo.
          zoom: initialFocus ? initialFocus.zoom - 1 : 4.6,
          minZoom: MIN_ZOOM,
          maxZoom: MAX_ZOOM,
          attributionControl: false,
          // Teto de resolução do canvas por área da tela (medido
          // em 18 dez 2026): numa janela web de 1920×959 o teto
          // antigo de 1,5 desenhava 4,14 milhões de pixels por
          // quadro em todos os fundos. Área grande desenha em 1
          // (1,84 Mpx, −56%), média em 1,15 e pequena em 1,35 —
          // o mapa continua nítido e o arrastar fica fluido.
          pixelRatio: Math.min(
            window.devicePixelRatio || 1,
            (mapHostRef.current?.clientWidth ?? 0) *
                (mapHostRef.current?.clientHeight ?? 0) >
              1400000
              ? 1
              : (mapHostRef.current?.clientWidth ?? 0) *
                    (mapHostRef.current?.clientHeight ?? 0) >
                  700000
                ? 1.15
                : 1.35,
          ),
          // Sem fade de ladrilho/rótulo: cada fade segura quadros
          // extras de desenho depois de arrastar ou trocar de fundo.
          fadeDuration: 0,
          // Rótulos não disputam colisão entre fontes diferentes:
          // menos trabalho de posicionamento a cada movimento.
          crossSourceCollisions: false,
          dragRotate: false,
          pitchWithRotate: false,
          touchPitch: false,
        });
        mapRef.current = map;
        // O CSS do MapLibre põe position:relative no recipiente e,
        // por não estar numa camada do Tailwind, vence o absolute da
        // tela: só com inset-0 a altura encolhia e o mapa desenhava
        // numa faixa no topo (confirmado em computador e no celular
        // de Genildo, 13 dez 2026). O recipiente tem largura/altura
        // explícitas abaixo; aqui o mapa recalcula ao montar e sempre
        // que a área mudar (rotação, barra do navegador, janela).
        map.resize();
        if (typeof ResizeObserver !== 'undefined' && mapHostRef.current) {
          resizeObserver = new ResizeObserver(() => map?.resize());
          resizeObserver.observe(mapHostRef.current);
        }
        map.touchZoomRotate.disableRotation();
        map.on('dragstart', () => {
          if (animTocandoRef.current) setAnimCameraSeguindo(false);
        });
        map.on('zoom', () => {
          const z = map!.getZoom();
          setZoomLevel((prev) => {
            const bucket = (v: number) => (v >= 5.2 ? 2 : v >= 5 ? 1 : 0);
            return bucket(prev) === bucket(z) ? prev : z;
          });
        });
        let ultimoMovePopup = 0;
        map.on('move', () => {
          if (!map) return;
          // O cartão ao lado do ponto acompanha a câmera, mas
          // atualizar o estado a cada evento de movimento
          // re-renderizava a vista inteira dezenas de vezes por
          // segundo ao arrastar. ~20x/s acompanha sem travar.
          const agoraMove = performance.now();
          if (agoraMove - ultimoMovePopup < 50) return;
          ultimoMovePopup = agoraMove;
          const track = (
            lon: number,
            lat: number,
            set: React.Dispatch<React.SetStateAction<{ x: number; y: number } | null>>,
          ) => {
            const point = map!.project([lon, lat]);
            set((prev) =>
              prev && Math.abs(prev.x - point.x) < 2 && Math.abs(prev.y - point.y) < 2
                ? prev
                : { x: point.x, y: point.y },
            );
          };
          const current = selectedRef.current;
          if (current) track(current.stop.lon, current.stop.lat, setPopupAnchor);
          const place = selectedPlaceRef.current;
          if (place) track(place.lng, place.lat, setPlaceAnchor);
        });
        // Toque num ponto de lugar bíblico (área de toque grande, ver
        // biblePlacesLayer.ts). Os marcadores das cidades são HTML por
        // cima e param a propagação, então cidade da rota tem
        // prioridade; tocar no vazio não faz nada.
        map.on('click', (event) => {
          if (!map) return;
          // Toque que nasceu num marcador HTML (cidade da rota) é da
          // cidade, mesmo se houver um ponto de lugar por baixo.
          const target = event.originalEvent?.target;
          if (target instanceof Element && target.closest('.maplibregl-marker')) return;
          const place = findBiblePlaceAt(map, event.point);
          if (!place) return;
          const point = map.project([place.lng, place.lat]);
          setPlaceAnchor({ x: point.x, y: point.y });
          setSelected(null);
          setSelectedPlace(place);
          setOpenPanel(null);
        });
        map.on('error', (event) => {
          // Um ladrilho falhar não derruba o mapa. Só depois de muitas
          // falhas do fundo ativo dentro de uma janela curta é que
          // trocamos de fundo; o contorno de reserva é o último
          // recurso. A contagem NÃO zera a cada "idle" (era um dos
          // furos do giro infinito: falhas espaçadas nunca somavam).
          // Cada fundo que falha sai da fila nesta tentativa, então o
          // número de trocas é limitado — sem loop de troca.
          if (tilesFailedRef.current) return;
          const sourceId = (event as { sourceId?: string }).sourceId ?? '';
          const modeBySource: Record<string, BasemapMode> = {
            'dalet-relevo-fonte': 'relevo',
            'dalet-satelite-fonte': 'satelite',
            'dalet-nomes-fonte': basemapRef.current,
            'dalet-antigo-dem': 'antigo',
            openmaptiles: 'mapa',
            ne2_shaded: 'mapa',
          };
          const failedMode = modeBySource[sourceId];
          if (!failedMode || failedMode !== basemapRef.current) return;
          const recorded = recordTileError(
            tileErrorTimestampsRef.current,
            Date.now(),
          );
          tileErrorTimestampsRef.current = recorded.timestamps;
          if (!recorded.shouldFail) return;
          tileErrorTimestampsRef.current = [];
          failedModesRef.current.add(failedMode);
          const next = nextBasemapAfterFailure(
            BASEMAP_OPTIONS.map((o) => o.mode),
            failedModesRef.current,
          );
          if (next) {
            setBasemap(next);
            setNotice(
              `O fundo ${BASEMAP_OPTIONS.find((o) => o.mode === failedMode)?.label} não carregou — trocamos para ${BASEMAP_OPTIONS.find((o) => o.mode === next)?.label}.`,
            );
          } else {
            setTilesFailed(true);
          }
        });
        // Montagem em "style.load", não só em "load": o "load" espera a
        // primeira renderização completa (ladrilhos incluídos) e, se
        // algo travar antes disso, nunca dispara — foi o giro infinito
        // no celular. Com o estilo carregado já dá para montar fundos,
        // rotas e cidades; os ladrilhos continuam chegando por baixo.
        // Idempotente e também conferido na hora, caso o estilo já
        // esteja carregado antes de o ouvinte ser registrado.
        let setupDone = false;
        const setupMap = () => {
          if (cancelled || !map || setupDone) return;
          setupDone = true;
          styleLoadedRef.current = true;
          window.clearTimeout(watchdog);
          const rasterLayers: Array<{
            id: string;
            source: string;
            tiles: string;
            attribution: string;
            tileSize?: number;
          }> = [
            {
              id: 'dalet-relevo',
              source: 'dalet-relevo-fonte',
              tiles: TERRAIN_TILES,
              attribution: BASEMAP_CREDITS.relevo,
              // Declarar 512 pede os blocos um nível acima,
              // esticados: ~15 blocos por vista web em vez de ~45
              // (medido em 18 dez 2026; bloco de relevo ~26 KB).
              // Imagem de fundo um pouco mais macia, nomes nítidos
              // na camada de nomes, que continua em 256.
              tileSize: 512,
            },
            {
              id: 'dalet-satelite',
              source: 'dalet-satelite-fonte',
              tiles: SATELLITE_TILES,
              attribution: BASEMAP_CREDITS.satelite,
              tileSize: 512,
            },
            {
              id: 'dalet-nomes',
              source: 'dalet-nomes-fonte',
              tiles: OVERLAY_TILES,
              attribution: 'Nomes e divisas © EOX · dados OpenStreetMap',
            },
          ];
          const firstSymbol = map
            .getStyle()
            .layers?.find((layer) => layer.type === 'symbol')?.id;
          for (const layer of rasterLayers) {
            if (!map.getSource(layer.source)) {
              map.addSource(layer.source, {
                type: 'raster',
                tiles: [layer.tiles],
                tileSize: layer.tileSize ?? 256,
                maxzoom: 12,
                attribution: layer.attribution,
              });
              map.addLayer(
                {
                  id: layer.id,
                  type: 'raster',
                  source: layer.source,
                  layout: { visibility: 'none' },
                },
                firstSymbol,
              );
            }
          }
          // Pintura original do estilo, para o Mapa antigo
          // recolorir sem perder o desenho dos outros fundos.
          estiloOriginalRef.current = new Map(
            (map.getStyle().layers ?? [])
              .filter((layer) => !layer.id.startsWith('dalet-'))
              .map((layer) => [
                layer.id,
                {
                  paint: { ...((layer as { paint?: object }).paint ?? {}) },
                  visibility: (layer as { layout?: { visibility?: string } })
                    .layout?.visibility,
                },
              ]),
          );
          applyBasemap(basemapRef.current);
          drawRoutes();
          // Pontos dos lugares bíblicos, na mesma montagem das rotas:
          // a troca de fundo só liga/desliga imagens, sem recarregar o
          // estilo, então a camada sobrevive do mesmo jeito. Desenhada
          // no mapa, fica abaixo dos marcadores HTML das cidades.
          ensureBiblePlacesLayer(map);
          setSelectedBiblePlace(map, selectedPlaceRef.current?.id ?? null);
          // Se o vigia já tinha mostrado a reserva e o mapa carregou
          // depois, a reserva sai e o mapa de verdade aparece.
          setTilesFailed(false);
          setMapReady(true);
          fittedForRef.current = selectedMapId;
          if (!initialFocus) {
            if (eraRef.current.status === 'em-preparacao') {
              map.flyTo({ center: eraRef.current.center, zoom: eraRef.current.zoom, duration: 0 });
            } else {
              fitToJourneys(visibleJourneysRef.current, false);
            }
          }
        };
        map.on('style.load', setupMap);
        map.on('load', setupMap);
        if (map.isStyleLoaded()) setupMap();
      } catch {
        window.clearTimeout(watchdog);
        if (!cancelled) setTilesFailed(true);
      }
    })();
    return () => {
      cancelled = true;
      resizeObserver?.disconnect();
      window.clearTimeout(watchdog);
      if (eventTimerRef.current) window.clearTimeout(eventTimerRef.current);
      markersRef.current.forEach((marker) => marker.remove());
      markersRef.current = [];
      map?.remove();
      mapRef.current = null;
      styleLoadedRef.current = false;
    };
    // Mapa criado uma vez por tentativa; foco inicial e rotas nos efeitos.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [attempt]);

  // Troca de época/rota: redesenha e enquadra (linha do tempo ligada
  // ao mapa — arrastar a época muda rotas e enquadramento juntos).
  useEffect(() => {
    if (!mapReady) return;
    drawRoutes();
    const fitKey = `${eraId}:${selectedMapId}`;
    if (fittedForRef.current !== fitKey) {
      fittedForRef.current = fitKey;
      if (era.status === 'em-preparacao') {
        mapRef.current?.flyTo({ center: era.center, zoom: era.zoom, duration: 700 });
      } else if (modoLinhaTempo) {
        // Todas as linhas ficam no mapa; o enquadramento mira a
        // rota da era (ou a rota que anima), não o mapa inteiro.
        const alvo =
          ALL_JOURNEYS.filter((journey) => era.mapIds.includes(journey.id)) ||
          [];
        fitToJourneys(alvo.length > 0 ? alvo : visibleJourneys.slice(0, 1));
      } else {
        fitToJourneys(visibleJourneys);
      }
    }
  }, [eraId, era, selectedMapId, visibleJourneys, mapReady, drawRoutes, fitToJourneys, modoLinhaTempo]);

  useEffect(() => {
    try {
      window.localStorage.setItem(BASEMAP_STORAGE_KEY, basemap);
    } catch {
      // Sem armazenamento: a escolha vale só nesta visita.
    }
    applyBasemap(basemap);
    // Inclinação suave do Mapa antigo, como na referência; a
    // bússola volta ao plano e a escolha persiste. Nos outros
    // fundos o mapa volta ao plano.
    if (mapReady && mapRef.current) {
      const alvo = basemap === 'antigo' && !antigoPlano ? ANTIGO_PITCH : 0;
      if (Math.abs(mapRef.current.getPitch() - alvo) > 1) {
        mapRef.current.easeTo({ pitch: alvo, duration: 700 });
      }
    }
  }, [basemap, antigoPlano, applyBasemap, mapReady]);

  // Anel do lugar bíblico escolhido.
  useEffect(() => {
    if (mapReady && mapRef.current) {
      setSelectedBiblePlace(mapRef.current, selectedPlace?.id ?? null);
    }
  }, [selectedPlace, mapReady]);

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
      markerDotsRef.current.clear();
      const satellite = basemap === 'satelite';
      const antigo = basemap === 'antigo';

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
          satellite || antigo
            ? `font-size:${label.size}px;color:${antigo ? '#f3d27a' : 'rgba(255,255,255,0.9)'};`
            : `font-size:${label.size}px;color:#3f6d96;`,
        );
      }
      if ((satellite || antigo) && zoomLevel >= 5) {
        for (const label of REGION_LABELS) {
          addLabel(
            label.name,
            label.lat,
            label.lon,
            antigo
              ? 'font-size:11px;color:#5a4318;'
              : 'font-size:11px;color:rgba(255,255,255,0.85);',
          );
        }
      }

      for (const { stop, journey } of uniqueStops) {
        const showLabel = stop.major || zoomLevel >= 5.2;
        const isSelected =
          selectedRef.current?.stop.name === stop.name &&
          selectedRef.current?.stop.lat === stop.lat;
        const el = document.createElement('button');
        el.type = 'button';
        el.setAttribute('aria-label', `${stop.name}, ${stop.refLabel}`);
        // Sem position aqui: o MapLibre prende o marcador com
        // position:absolute;top:0;left:0 e o move por transform até a
        // coordenada. Um position:relative inline vencia isso, os
        // botões de 34px entravam em fileira e cada cidade empurrava
        // as seguintes para leste (Roma sobre a Turquia, 13 dez 2026).
        // O marcador absoluto já serve de âncora para o ponto/rótulo.
        el.style.cssText =
          'width:34px;height:34px;padding:0;border:0;background:transparent;cursor:pointer;';
        const dotSize = isSelected ? 17 : 13;
        el.innerHTML =
          `<span aria-hidden="true" data-dalet-dot="1" style="position:absolute;left:50%;top:50%;width:${dotSize}px;height:${dotSize}px;transform:translate(-50%,-50%);border-radius:999px;${
            antigo
              ? `background:radial-gradient(circle at 35% 30%,#ffe9a8,#d9a83c 70%);border:2.5px solid ${journey.color};box-shadow:0 1px 5px rgba(40,26,4,0.6)${isSelected ? `,0 0 0 5px ${journey.color}55` : ''}`
              : `background:${journey.color};border:2.5px solid #fff;box-shadow:0 1px 5px rgba(15,35,55,0.45)${isSelected ? `,0 0 0 5px ${journey.color}33` : ''}`
          };"></span>` +
          (showLabel
            ? `<span aria-hidden="true" style="position:absolute;left:26px;top:50%;transform:translateY(-50%);white-space:nowrap;font-size:12.5px;font-weight:650;line-height:1;padding:3px 8px;border-radius:999px;${
                antigo
                  ? 'color:#f3d27a;background:rgba(10,32,48,0.82);border:1px solid rgba(217,168,60,0.65);'
                  : satellite
                    ? 'color:#fff;background:rgba(8,22,34,0.48);'
                    : 'color:#243447;background:rgba(255,255,255,0.88);'
              }">${escapeHtml(stop.name)}</span>`
            : '');
        el.addEventListener('click', (event) => {
          event.stopPropagation();
          const point = mapRef.current?.project([stop.lon, stop.lat]);
          if (point) setPopupAnchor({ x: point.x, y: point.y });
          setSelectedPlace(null);
          setSelected({ stop, journey });
          sincronizarAnimacaoComParada(stop, journey);
          if (modoLinhaTempo && onParadaLinhaTempo) {
            onParadaLinhaTempo(stop, journey);
          } else {
            setCartaoEstado('expandida');
          }
        });
        const marker = new maplibregl.Marker({ element: el, anchor: 'center' })
          .setLngLat([stop.lon, stop.lat])
          .addTo(mapRef.current!);
        markersRef.current.push(marker);
        const dot = el.querySelector<HTMLElement>('[data-dalet-dot]');
        if (dot) {
          markerDotsRef.current.set(`${stop.name}:${stop.lat}:${stop.lon}`, {
            dot,
            color: journey.color,
          });
        }
      }
    })();
    return () => {
      cancelled = true;
    };
    // Sem `selected`: trocar a parada só muda o destaque do ponto
    // (efeito abaixo), não recria os ~80 marcadores HTML.
  }, [uniqueStops, basemap, mapReady, zoomLevel, modoLinhaTempo, onParadaLinhaTempo]);

  // Destaque da parada escolhida direto no ponto do marcador.
  useEffect(() => {
    markerDotsRef.current.forEach(({ dot, color }, key) => {
      const ativo =
        selected !== null &&
        key === `${selected.stop.name}:${selected.stop.lat}:${selected.stop.lon}`;
      const tamanho = ativo ? 17 : 13;
      dot.style.width = `${tamanho}px`;
      dot.style.height = `${tamanho}px`;
      dot.style.boxShadow = `0 1px 5px rgba(15,35,55,0.45)${ativo ? `,0 0 0 5px ${color}33` : ''}`;
    });
  }, [selected, mapReady, uniqueStops]);

  /** Parada tocada vira o ponto atual da animação da rota dela. */
  const sincronizarAnimacaoComParada = (stop: MapStop, journey: JourneyMap) => {
    if (!modoLinhaTempo) return;
    setAnimRotaId(journey.id);
    // Era e rota andam juntas também ao tocar num ponto de outra
    // rota: a era do painel e o filtro acompanham a parada.
    const eraDaParada = rotasAnimaveisDaEra(era).includes(journey.id)
      ? era.id
      : eraForMapId(journey.id);
    setEraId(eraDaParada);
    setSelectedMapId(journey.id);
    onEraSelecionada?.(eraDaParada);
    const idx = journey.stops.findIndex(
      (item) => item.name === stop.name && item.lat === stop.lat && item.lon === stop.lon,
    );
    const fracao =
      journey.stops.length > 1 && idx >= 0 ? idx / (journey.stops.length - 1) : 0;
    setAnimTocando(false);
    animProgressoRef.current = fracao;
    setAnimProgresso(fracao);
    animParadaRef.current = idx;
  };

  // Lista de rotas agrupada por era, em ordem cronológica (print
  // da web de Genildo, 18 dez 2026 às 18:57: a lista abria com as
  // viagens de Paulo e só depois Abraão). Fonte única em
  // atlasTimeline: a lista da direita e os chips do painel da
  // cronologia mostram a mesma ordem, sem duplicar lista.
  const gruposRotas = agruparRotasPorEra(ALL_JOURNEYS);

  const focusStop = (stop: MapStop, journey: JourneyMap) => {
    setSelectedPlace(null);
    setSelected({ stop, journey });
    sincronizarAnimacaoComParada(stop, journey);
    if (modoLinhaTempo && onParadaLinhaTempo) {
      onParadaLinhaTempo(stop, journey);
    } else {
      setCartaoEstado('expandida');
    }
    const host = mapHostRef.current;
    if (host) setPopupAnchor({ x: host.clientWidth / 2, y: host.clientHeight / 2 });
    mapRef.current?.flyTo({
      center: [stop.lon, stop.lat],
      zoom: Math.max(mapRef.current.getZoom(), 6.6),
      duration: 700,
    });
  };

  /** Busca de lugar: leva o mapa até ele e abre o cartão. */
  const focusPlace = (place: BiblePlace) => {
    setSelected(null);
    setSelectedPlace(place);
    setOpenPanel(null);
    const host = mapHostRef.current;
    // No celular o cartão sobe de baixo: o lugar pousa acima do meio
    // da tela, para não ficar escondido atrás do cartão.
    const offsetY = isWeb ? 0 : -90;
    if (host) {
      setPlaceAnchor({ x: host.clientWidth / 2, y: host.clientHeight / 2 + offsetY });
    }
    mapRef.current?.flyTo({
      center: [place.lng, place.lat],
      zoom: place.detailOnly ? BIBLE_PLACE_DETAIL_FOCUS_ZOOM : BIBLE_PLACE_FOCUS_ZOOM,
      offset: [0, offsetY],
      duration: 900,
    });
  };

  /**
   * Resultado da busca: lugar novo abre o cartão simples; cidade das
   * rotas leva o mapa ao ponto e abre o raio-X que já existe. Se a
   * cidade não está na época/rota da tela, troca para a rota dela —
   * marcando o enquadramento como já feito, para o efeito de troca de
   * rota não reenquadrar a rota inteira por cima do voo até a cidade.
   */
  const focusSearchResult = (result: AtlasSearchResult) => {
    if (result.type === 'place') {
      focusPlace(result.place);
      return;
    }
    setOpenPanel(null);
    if (!visibleJourneys.some((journey) => journey.id === result.journey.id)) {
      const nextEraId = eraForMapId(result.journey.id);
      fittedForRef.current = `${nextEraId}:${result.journey.id}`;
      setEraId(nextEraId);
      setSelectedMapId(result.journey.id);
      setAnimRotaId(result.journey.id);
    }
    focusStop(result.stop, result.journey);
  };

  // Busca universal: `lugar:<placeId>` enquadra e abre o cartão do
  // lugar; `cidade:<nome codificado>` enquadra e abre o raio-X da
  // cidade da rota (trocando época/rota se preciso, via
  // focusSearchResult). Se o mapa ainda está carregando, o pedido
  // fica guardado no nonce não aplicado e este efeito reaplica
  // quando mapReady acender; reaplica também a cada novo pedido já
  // estando no Atlas. Não mexe em Marker nem no ciclo do MapLibre.
  const buscaAplicadaRef = useRef<number>(-1);
  useEffect(() => {
    if (!initialDestino) return;
    const nonce = destinoRequestNonce ?? 0;
    if (buscaAplicadaRef.current === nonce) return;
    const ehLugar = initialDestino.tipo === 'lugar';
    const ehCidade = initialDestino.tipo === 'cidade';
    if (!ehLugar && !ehCidade) return;
    if (!mapReady || !mapRef.current) return; // espera o mapa
    buscaAplicadaRef.current = nonce;
    // Impede o efeito de época/rota de reenquadrar a rota inteira
    // por cima do voo até o item pedido.
    fittedForRef.current = `${eraId}:${selectedMapId}`;
    if (ehLugar) {
      const placeId = initialDestino.tipo === 'lugar' ? initialDestino.id : '';
      const place = BIBLE_PLACES.find((item) => item.id === placeId);
      if (place) focusPlace(place);
      return;
    }
    const nome = initialDestino.tipo === 'cidade' ? initialDestino.nome.trim() : '';
    if (!nome) return;
    const resultados = searchAtlasPlaces(
      nome,
      visibleJourneys.map((journey) => journey.id),
    );
    const procurado = normalizePlaceName(nome);
    const cidade =
      resultados.find(
        (result) =>
          result.type === 'route-city' &&
          normalizePlaceName(result.name) === procurado,
      ) ?? resultados.find((result) => result.type === 'route-city');
    if (cidade) {
      focusSearchResult(cidade);
    } else if (resultados[0]) {
      // Sem cidade de rota com esse nome: abre o lugar homônimo.
      focusSearchResult(resultados[0]);
    }
    // focusPlace/focusSearchResult usam o estado atual da tela.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialDestino, destinoRequestNonce, mapReady]);

  const selectEra = (next: AtlasEra) => {
    setEraId(next.id);
    onEraSelecionada?.(next.id);
    setSelected(null);
    setSelectedPlace(null);
    setOpenPanel(null);
    // Era escolhida aponta a rota dela (mantendo a atual quando ela
    // já pertence à era, como uma viagem de Paulo em Atos); era
    // sem rota animável pausa e limpa a rota do painel.
    const reconciliada = reconciliarEraRota(next.id, animRotaId);
    setAnimRotaId(reconciliada.rotaId);
    if (!reconciliada.rotaId) setAnimTocando(false);
    if (next.mapIds[0]) {
      setSelectedMapId(next.mapIds[0]);
    }
  };

  const selectRoute = (mapId: string) => {
    setSelectedMapId(mapId);
    const rotaId = mapId === 'paulo' ? 'paulo-1' : mapId;
    setAnimRotaId(rotaId);
    onRotaSelecionada?.(mapId);
    // Rota escolhida aponta a era dela — sem sair da era atual
    // quando a rota já pertence a ela (Êxodo em Conquista). A era
    // volta para o filtro da vista: uma escolha só.
    const eraDestino = rotasAnimaveisDaEra(era).includes(rotaId)
      ? era.id
      : eraForMapId(mapId);
    setEraId(eraDestino);
    if (modoLinhaTempo) onEraSelecionada?.(eraDestino);
    setSelected(null);
    setSelectedPlace(null);
    setOpenPanel(null);
  };

  /** Evento da linha do tempo: enquadra o mapa e abre a passagem. */
  const openTimelineEvent = (event: AtlasTimelineEvent) => {
    setEraId(event.eraId);
    setSelectedMapId(event.mapId);
    setAnimRotaId(
      reconciliarEraRota(
        event.eraId,
        event.mapId === 'paulo' ? 'paulo-1' : event.mapId,
      ).rotaId,
    );
    setSelectedPlace(null);
    setOpenPanel(null);
    mapRef.current?.flyTo({
      center: [event.lon, event.lat],
      zoom: Math.max(mapRef.current.getZoom(), 6.4),
      duration: 750,
    });
    const journey = ALL_JOURNEYS.find((j) => j.id === event.mapId);
    const stop = journey?.stops.find(
      (st) => st.bookId === event.bookId && st.chapter === event.chapter && st.verse === event.verse,
    );
    if (journey && stop) setSelected({ stop, journey });
    if (eventTimerRef.current) window.clearTimeout(eventTimerRef.current);
    eventTimerRef.current = window.setTimeout(() => {
      onOpenPassage(
        stop ?? {
          name: event.title,
          lat: event.lat,
          lon: event.lon,
          refLabel: event.refLabel,
          bookId: event.bookId,
          chapter: event.chapter,
          verse: event.verse,
          note: event.note,
        },
      );
    }, 900);
  };

  const eraEvents = ATLAS_EVENTS.filter((event) => event.eraId === eraId);
  const cityProfile = selected ? getCityProfile(selected.stop.name) : null;
  const cityMoments = selected
    ? ALL_JOURNEYS.flatMap((journey) =>
        journey.stops
          .filter((stop) => stop.name === selected.stop.name)
          .map((stop) => ({ stop, journey })),
      )
    : [];

  const selectedIndex = selected
    ? selected.journey.stops.findIndex(
        (s) => s.name === selected.stop.name && s.lat === selected.stop.lat,
      )
    : -1;
  const stepStop = (delta: number) => {
    if (!selected || selectedIndex < 0) return;
    const next = selected.journey.stops[selectedIndex + delta];
    if (next) focusStop(next, selected.journey);
  };

  const alternarAnimacao = () => {
    if (!animJourney) return;
    if (!animTocando && animProgressoRef.current >= 1) {
      animProgressoRef.current = 0;
      setAnimProgresso(0);
    }
    setAnimCameraSeguindo(true);
    setAnimTocando(!animTocando);
  };

  const retry = () => {
    setNotice(null);
    setAttempt((value) => value + 1);
  };

  const basemapIcons: Record<BasemapMode, React.ReactNode> = {
    mapa: <MapIcon size={18} />,
    antigo: <Scroll size={18} />,
    relevo: <Mountain size={18} />,
    satelite: <Satellite size={18} />,
  };

  return (
    <div className="h-full w-full">
      <div
        ref={mapaWrapRef}
        className={
          mapaExpandidoPagina && !mapaTelaCheia
            ? 'fixed inset-0 z-40 h-dvh w-full select-none overflow-hidden'
            : `relative ${alturaClassName ?? 'h-[calc(100dvh-120px)] min-h-[400px] lg:h-[calc(100dvh-16px)]'} w-full select-none overflow-hidden`
        }
        style={{
          background:
            basemap === 'antigo'
              ? '#0a2e44'
              : basemap === 'satelite'
                ? '#173f52'
                : basemap === 'relevo'
                  ? '#dfe8d8'
                  : '#e8f0e9',
        }}
        role="application"
        aria-label={`Atlas Bíblico: ${activeTitle}`}
        onClick={() => setOpenPanel(null)}
      >
        <div ref={mapHostRef} className="absolute inset-0 h-full w-full" />

        {!modoLinhaTempo && onAbrirLinhaTempo ? (
          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation();
              onAbrirLinhaTempo({
                eraId: selected ? eraForMapId(selected.journey.id) : eraId,
                rotaId:
                  selected?.journey.id ??
                  (selectedMapId === 'paulo' ? 'paulo-1' : selectedMapId),
                parada: selected?.stop ?? null,
              });
            }}
            aria-label="Abrir a Linha do Tempo Bíblica neste mapa, na era e rota atuais"
            className="absolute left-3 top-3 z-30 flex min-h-[44px] items-center gap-1.5 rounded-full border px-3 text-[13px] font-bold shadow"
            style={{
              background: 'var(--dalet-surface)',
              borderColor: 'var(--dalet-border)',
              color: 'var(--dalet-ink)',
            }}
          >
            <Clock3 size={16} aria-hidden />
            Linha do Tempo
          </button>
        ) : null}

        {modoLinhaTempo ? (
          <div
            className={`absolute left-2 top-2 z-30 rounded-2xl border border-black/10 bg-white/95 p-1.5 shadow-xl backdrop-blur sm:left-3 sm:top-3 ${
              animPainelAberto ? 'w-[min(288px,calc(100%-84px))] p-2' : 'w-auto'
            }`}
            onClick={(event) => event.stopPropagation()}
          >
            <style>{`@keyframes dalet-viajante-pulso{0%{transform:scale(0.55);opacity:0.7}70%{transform:scale(1.5);opacity:0}100%{transform:scale(1.5);opacity:0}}.dalet-viajante-anel{animation:dalet-viajante-pulso 1.6s ease-out infinite}@media (prefers-reduced-motion: reduce){.dalet-viajante-anel{animation:none}}`}</style>
            {/* Um controle só, bem discreto (verificação ao vivo,
                18 dez 2026): abre recolhido e pequeno — só
                tocar/pausar e abrir o controle — e expande só
                quando o usuário toca, com a escolha persistida.
                Expandido: era, rotas, progresso, velocidade e
                parada, sem o card de baixo e sem tapar o mapa.
                A ficha completa abre ao tocar no ponto. */}
            <div className="flex items-center gap-1.5">
              {!animPainelAberto && animJourney ? (
                <button
                  type="button"
                  aria-label={animTocando ? 'Pausar animação da rota' : 'Tocar animação da rota'}
                  onClick={alternarAnimacao}
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-white shadow"
                  style={{ backgroundColor: animJourney.color }}
                >
                  {animTocando ? <Pause size={16} /> : <Play size={16} />}
                </button>
              ) : null}
              {animPainelAberto ? (
                <>
                  <label className="sr-only" htmlFor="dalet-era-mapa">
                    Era no mapa
                  </label>
                  <select
                    id="dalet-era-mapa"
                    value={eraId}
                    onChange={(event) => {
                      const proxima = ATLAS_ERAS.find(
                        (item) => item.id === event.target.value,
                      );
                      if (proxima) selectEra(proxima);
                    }}
                    className="h-9 min-w-0 flex-1 rounded-full border border-stone-300 bg-white px-2 text-xs font-bold text-stone-800"
                  >
                    {ATLAS_ERAS_VISIVEIS.map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.label}
                      </option>
                    ))}
                  </select>
                </>
              ) : null}
              <button
                type="button"
                aria-expanded={animPainelAberto}
                aria-label={
                  animPainelAberto
                    ? 'Recolher o controle da rota'
                    : 'Abrir o controle da rota'
                }
                onClick={() => setAnimPainelAberto(!animPainelAberto)}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-stone-300 bg-white text-stone-800"
              >
                {animPainelAberto ? (
                  <ChevronUp size={16} aria-hidden />
                ) : (
                  <ChevronDown size={16} aria-hidden />
                )}
              </button>
            </div>
            {animPainelAberto ? (
              <>
                {/* Rotas agrupadas por era, em ordem cronológica,
                    mesma fonte da lista da direita. Chips quebrando
                    linha: nenhum cortado na borda do painel, em
                    nenhuma largura; a lista rola por dentro até a
                    última rota, com mouse, toque e teclado. */}
                <div
                  className="mt-1.5 max-h-[176px] overflow-y-auto overscroll-contain pr-0.5 [scrollbar-width:thin]"
                  role="group"
                  aria-label="Escolher a rota para animar, agrupada por era"
                >
                  {gruposRotas.map((grupo) => (
                    <div key={grupo.era.id} className="mb-1.5 last:mb-0">
                      <p className="px-0.5 text-[10px] font-black uppercase tracking-wide text-stone-500">
                        {grupo.era.shortLabel}
                      </p>
                      <div className="mt-0.5 flex flex-wrap gap-1">
                        {grupo.rotas.map((journey) => (
                          <button
                            key={journey.id}
                            type="button"
                            aria-pressed={journey.id === animJourney?.id}
                            onClick={() => selectRoute(journey.id)}
                            className="flex min-h-[32px] shrink-0 items-center gap-1.5 rounded-full border px-2 text-[11px] font-bold"
                            style={{
                              borderColor: journey.color,
                              background:
                                journey.id === animJourney?.id ? journey.color : '#ffffff',
                              color: journey.id === animJourney?.id ? '#ffffff' : '#292524',
                            }}
                          >
                            <span
                              aria-hidden="true"
                              className="inline-block h-[5px] w-3.5 rounded-full"
                              style={{
                                background:
                                  journey.id === animJourney?.id ? '#ffffff' : journey.color,
                              }}
                            />
                            {journey.shortTitle}
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
                {animJourney && animParada ? (
                  <>
                <div className="mt-1 flex items-center gap-1.5">
                  <button
                    type="button"
                    aria-label={animTocando ? 'Pausar animação da rota' : 'Tocar animação da rota'}
                    onClick={alternarAnimacao}
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-white shadow"
                    style={{ backgroundColor: animJourney.color }}
                  >
                    {animTocando ? <Pause size={16} /> : <Play size={16} />}
                  </button>
                  <input
                    type="range"
                    min={0}
                    max={1000}
                    value={Math.round(animProgresso * 1000)}
                    aria-label="Progresso da rota"
                    onChange={(event) => {
                      const valor = Number(event.target.value) / 1000;
                      setAnimTocando(false);
                      animProgressoRef.current = valor;
                      setAnimProgresso(valor);
                    }}
                    className="h-9 min-w-0 flex-1 accent-stone-700"
                  />
                  <button
                    type="button"
                    aria-label="Diminuir velocidade"
                    disabled={animVelocidadeIdx === 0}
                    onClick={() => setAnimVelocidadeIdx(Math.max(0, animVelocidadeIdx - 1))}
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-stone-300 bg-white text-stone-800 disabled:opacity-40"
                  >
                    <Minus size={15} />
                  </button>
                  <span className="min-w-[34px] shrink-0 text-center text-xs font-bold text-stone-900">
                    {VELOCIDADES_ANIMACAO[animVelocidadeIdx].toLocaleString('pt-BR')}×
                  </span>
                  <button
                    type="button"
                    aria-label="Aumentar velocidade"
                    disabled={animVelocidadeIdx === VELOCIDADES_ANIMACAO.length - 1}
                    onClick={() =>
                      setAnimVelocidadeIdx(
                        Math.min(VELOCIDADES_ANIMACAO.length - 1, animVelocidadeIdx + 1),
                      )
                    }
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-stone-300 bg-white text-stone-800 disabled:opacity-40"
                  >
                    <Plus size={15} />
                  </button>
                </div>
                <div className="flex min-w-0 items-center gap-1.5">
                  <p className="min-w-0 flex-1 truncate text-xs font-bold text-stone-900">
                    {animJourney.title} · {animParadaIdx + 1}/
                    {animJourney.stops.length} {animParada.name}
                    {animParada.trecho === 'mar' ? ' · mar' : ''}
                  </p>
                  {!animCameraSeguindo && animTocando ? (
                    <button
                      type="button"
                      onClick={() => setAnimCameraSeguindo(true)}
                      className="min-h-[32px] shrink-0 rounded-full bg-stone-900 px-2.5 text-[11px] font-bold text-white"
                    >
                      Retomar câmera
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onOpenPassage(animParada)}
                      className="min-h-[32px] shrink-0 rounded-full bg-emerald-800 px-2.5 text-[11px] font-bold text-white"
                    >
                      {animParada.refLabel} · Leitor
                    </button>
                  )}
                </div>
                  </>
                ) : (
                  <p className="mt-1.5 text-xs font-semibold leading-snug text-stone-700">
                    Nesta era o mapa enquadra a região do relato, sem
                    rota animável. Escolha uma rota acima para animar.
                  </p>
                )}
              </>
            ) : null}
          </div>
        ) : null}

        {tilesFailed ? (
          <FallbackCoastline
            journeys={visibleJourneys}
            center={era.center}
            onSelect={(value) => {
              const host = mapHostRef.current;
              if (host) setPopupAnchor({ x: host.clientWidth / 2, y: host.clientHeight / 2 });
              setSelectedPlace(null);
              setSelected(value);
              setCartaoEstado('expandida');
            }}
          />
        ) : null}

        {/* Controles mínimos, só símbolos (pedido de Genildo, 13 dez
            2026): camadas e rotas abrem painéis pequenos; fechados,
            são só os ícones e o mapa aparece. */}
        <div
          className="absolute right-3 top-3 z-30 flex flex-col items-end gap-2"
          onClick={(event) => event.stopPropagation()}
        >
          <div className="flex items-start gap-2">
            {openPanel === 'busca' ? (
              <BiblePlacesSearch
                visibleJourneyIds={visibleJourneys.map((journey) => journey.id)}
                onSelect={focusSearchResult}
                onClose={() => setOpenPanel(null)}
              />
            ) : null}
            {openPanel && openPanel !== 'busca' ? (
              <div
                className={
                  openPanel === 'rotas'
                    ? 'max-h-[min(72dvh,600px)] w-56 overflow-y-auto overscroll-contain rounded-2xl border p-1.5 shadow-lg [scrollbar-width:thin]'
                    : 'w-48 overflow-hidden rounded-2xl border p-1.5 shadow-lg'
                }
                style={{
                  background: 'var(--dalet-surface)',
                  borderColor: 'var(--dalet-border)',
                  color: 'var(--dalet-ink)',
                }}
                role={openPanel === 'camadas' ? 'group' : 'listbox'}
                aria-label={
                  openPanel === 'camadas' ? 'Modelo de fundo do mapa' : 'Escolher mapa'
                }
              >
                {openPanel === 'camadas'
                  ? BASEMAP_OPTIONS.map((option) => {
                      const active = basemap === option.mode;
                      return (
                        <button
                          key={option.mode}
                          type="button"
                          aria-pressed={active}
                          onClick={() => {
                            failedModesRef.current.delete(option.mode);
                            tileErrorTimestampsRef.current = [];
                            setNotice(null);
                            setBasemap(option.mode);
                            setOpenPanel(null);
                            if (tilesFailed) retry();
                          }}
                          className="flex min-h-[44px] w-full items-center gap-2.5 rounded-xl px-3 text-sm font-semibold"
                          style={{
                            background: active
                              ? 'var(--dalet-olive-800, #36472D)'
                              : 'transparent',
                            color: active ? '#fff' : 'var(--dalet-ink)',
                          }}
                        >
                          {basemapIcons[option.mode]}
                          {option.label}
                        </button>
                      );
                    })
                  : gruposRotas.map((grupo) => (
                      <div key={grupo.era.id} className="mb-1 last:mb-0">
                        <p
                          className="px-3 pb-0.5 pt-2 text-[10px] font-black uppercase tracking-wide"
                          style={{ color: 'var(--dalet-muted, #78716c)' }}
                        >
                          {grupo.era.label}
                        </p>
                        {grupo.rotas.flatMap((journey) => {
                          const itens =
                            journey.id === 'paulo-1'
                              ? [
                                  {
                                    id: 'paulo',
                                    label: 'Viagens de Paulo (as quatro)',
                                    color: undefined as string | undefined,
                                  },
                                ]
                              : [];
                          itens.push({
                            id: journey.id,
                            label: journey.shortTitle,
                            color: journey.color,
                          });
                          return itens.map((chip) => {
                            const active = chip.id === selectedMapId;
                            return (
                              <button
                                key={chip.id}
                                type="button"
                                role="option"
                                aria-selected={active}
                                onClick={() => selectRoute(chip.id)}
                                className="flex min-h-[44px] w-full items-center gap-2.5 rounded-xl px-3 text-left text-sm font-semibold"
                                style={{
                                  background: active
                                    ? 'var(--dalet-olive-800, #36472D)'
                                    : 'transparent',
                                  color: active ? '#fff' : 'var(--dalet-ink)',
                                }}
                              >
                                {chip.color ? (
                                  <span
                                    aria-hidden
                                    className="inline-block h-[5px] w-5 shrink-0 rounded-full"
                                    style={{ background: chip.color }}
                                  />
                                ) : (
                                  <RouteIcon size={16} aria-hidden className="shrink-0" />
                                )}
                                <span className="min-w-0 truncate">{chip.label}</span>
                              </button>
                            );
                          });
                        })}
                      </div>
                    ))}
              </div>
            ) : null}

            <div className="flex flex-col gap-2">
              {[
                {
                  id: 'busca' as const,
                  label: 'Buscar um lugar bíblico pelo nome',
                  icon: <Search size={20} aria-hidden />,
                },
                {
                  id: 'camadas' as const,
                  label: 'Tipos de mapa: Mapa, Mapa antigo, Relevo ou Satélite',
                  icon: <Layers size={20} aria-hidden />,
                },
                {
                  id: 'rotas' as const,
                  label: 'Escolher a rota bíblica',
                  icon: <RouteIcon size={20} aria-hidden />,
                },
              ]
                .filter((btn) => !modoLinhaTempo || btn.id !== 'rotas')
                .map((btn) => (
                <button
                  key={btn.id}
                  type="button"
                  aria-label={btn.label}
                  title={btn.label}
                  aria-expanded={openPanel === btn.id}
                  onClick={() =>
                    setOpenPanel((value) => (value === btn.id ? null : btn.id))
                  }
                  className="flex h-11 w-11 items-center justify-center rounded-full border shadow"
                  style={{
                    background:
                      openPanel === btn.id
                        ? 'var(--dalet-olive-800, #36472D)'
                        : 'var(--dalet-surface)',
                    borderColor: 'var(--dalet-border)',
                    color: openPanel === btn.id ? '#fff' : 'var(--dalet-ink)',
                  }}
                >
                  {btn.icon}
                </button>
              ))}

              <div
                className="flex flex-col overflow-hidden rounded-full border shadow"
                style={{
                  background: 'var(--dalet-surface)',
                  borderColor: 'var(--dalet-border)',
                }}
              >
                {[
                  {
                    label: 'Aproximar',
                    icon: <Plus size={19} aria-hidden />,
                    action: () => mapRef.current?.zoomIn({ duration: 300 }),
                  },
                  {
                    label: 'Afastar',
                    icon: <Minus size={19} aria-hidden />,
                    action: () => mapRef.current?.zoomOut({ duration: 300 }),
                  },
                  {
                    label: 'Enquadrar o mapa inteiro',
                    icon: <Crosshair size={18} aria-hidden />,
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
                      borderTop:
                        index > 0 ? '1px solid var(--dalet-border)' : undefined,
                    }}
                  >
                    {btn.icon}
                  </button>
                ))}
              </div>

              {/* Bússola do Mapa antigo: alterna a inclinação 3D e
                  o plano, guardando a escolha. O norte fica para
                  cima (o mapa não gira), como na referência. */}
              {basemap === 'antigo' ? (
                <button
                  type="button"
                  aria-pressed={!antigoPlano}
                  aria-label={
                    antigoPlano
                      ? 'Inclinar o Mapa antigo em 3D'
                      : 'Voltar o Mapa antigo ao plano'
                  }
                  title={
                    antigoPlano
                      ? 'Inclinar o Mapa antigo em 3D'
                      : 'Voltar o Mapa antigo ao plano'
                  }
                  onClick={() => setAntigoPlano(!antigoPlano)}
                  className="relative flex h-11 w-11 items-center justify-center rounded-full border shadow"
                  style={{
                    background: 'rgba(10,32,48,0.88)',
                    borderColor: 'rgba(217,168,60,0.75)',
                    color: '#f3d27a',
                  }}
                >
                  <Compass size={21} aria-hidden />
                  <span
                    aria-hidden="true"
                    className="absolute right-1 top-0.5 text-[8px] font-black leading-none"
                  >
                    N
                  </span>
                </button>
              ) : null}

              {/* Print do mapa na posição e no zoom atuais, para
                  copiar nas Anotações (pedido de Genildo, 23 dez
                  2026): símbolo no canto, como os demais. */}
              {!modoLinhaTempo && onCapturarPrint ? (
                <button
                  type="button"
                  aria-label="Print do mapa nesta posição, para copiar nas Anotações"
                  title="Print do mapa nesta posição, para copiar nas Anotações"
                  onClick={onCapturarPrint}
                  className="flex h-11 w-11 items-center justify-center rounded-full border shadow"
                  style={{
                    background: 'var(--dalet-surface)',
                    borderColor: 'var(--dalet-border)',
                    color: 'var(--dalet-ink)',
                  }}
                >
                  <Camera size={19} aria-hidden />
                </button>
              ) : null}

              {/* Tela cheia do mapa do texto/Atlas, na mesma coluna
                  da direita e acima da aba de baixo (z-30): visível
                  e tocável com a aba aberta ou fechada, nos quatro
                  fundos. Na Linha do Tempo o botão é do hospedeiro,
                  para não duplicar. */}
              {!modoLinhaTempo ? (
                <button
                  type="button"
                  aria-label={
                    mapaTelaCheia || mapaExpandidoPagina
                      ? 'Sair da tela cheia do mapa'
                      : 'Mapa em tela cheia'
                  }
                  title={
                    mapaTelaCheia || mapaExpandidoPagina
                      ? 'Sair da tela cheia do mapa'
                      : 'Mapa em tela cheia'
                  }
                  onClick={() => void alternarTelaCheiaMapa()}
                  className="flex h-11 w-11 items-center justify-center rounded-full border shadow"
                  style={{
                    background: 'var(--dalet-surface)',
                    borderColor: 'var(--dalet-border)',
                    color: 'var(--dalet-ink)',
                  }}
                >
                  {mapaTelaCheia || mapaExpandidoPagina ? (
                    <Minimize2 size={19} aria-hidden />
                  ) : (
                    <Maximize2 size={19} aria-hidden />
                  )}
                </button>
              ) : null}
            </div>
          </div>
        </div>

        {/* Crédito do fundo ativo: pequeno, no canto, sempre visível
            (o crédito completo fica no cartão inferior). */}
        <span
          className={`absolute max-w-[calc(100%-24px)] whitespace-normal break-words rounded px-1.5 py-0.5 text-[9.5px] leading-tight ${
            modoLinhaTempo
              ? 'bottom-2 left-2 text-left'
              : `left-2 text-left sm:left-auto sm:right-2 sm:text-right ${
                  cartaoEstado === 'oculta'
                    ? 'bottom-[52px] sm:bottom-2'
                    : cartaoEstado === 'resumo'
                      ? 'bottom-[204px] sm:bottom-2'
                      : 'hidden sm:block sm:bottom-2'
                }`
          }`}
          style={{
            background:
              basemap === 'satelite' || basemap === 'antigo'
                ? 'rgba(0,0,0,0.4)'
                : 'rgba(255,255,255,0.8)',
            color:
              basemap === 'satelite' || basemap === 'antigo'
                ? 'rgba(255,255,255,0.92)'
                : '#44566b',
          }}
        >
          {basemap === 'mapa' ? (
            <>
              ©{' '}
              <a
                href="https://www.openstreetmap.org/copyright"
                target="_blank"
                rel="noreferrer"
                className="underline"
              >
                OpenStreetMap
              </a>{' '}
              · OpenFreeMap
            </>
          ) : basemap === 'antigo' ? (
            <>
              ©{' '}
              <a
                href="https://www.openstreetmap.org/copyright"
                target="_blank"
                rel="noreferrer"
                className="underline"
              >
                OpenStreetMap
              </a>{' '}
              · Relevo ©{' '}
              <a
                href="https://mapterhorn.com/attribution"
                target="_blank"
                rel="noreferrer"
                className="underline"
              >
                Mapterhorn
              </a>
            </>
          ) : basemap === 'relevo' ? (
            '© OpenStreetMap · EOX'
          ) : (
            'Sentinel-2 · EOX CC BY 4.0'
          )}
        </span>

        {notice && !tilesFailed ? (
          <div
            className="absolute left-3 right-[68px] top-[64px] flex items-center gap-2 rounded-2xl px-3 py-2 text-[12.5px] leading-snug text-white shadow sm:right-auto sm:max-w-md"
            style={{ background: 'rgba(20,32,24,0.85)' }}
            role="status"
            onClick={(event) => event.stopPropagation()}
          >
            <span className="min-w-0 flex-1">{notice}</span>
            <button
              type="button"
              onClick={retry}
              className="flex shrink-0 items-center gap-1 rounded-full bg-white/15 px-2.5 py-1.5 font-semibold"
            >
              <RotateCcw size={13} aria-hidden />
              Tentar de novo
            </button>
            <button
              type="button"
              aria-label="Fechar aviso"
              onClick={() => setNotice(null)}
              className="shrink-0 rounded-full p-1"
            >
              <X size={14} aria-hidden />
            </button>
          </div>
        ) : null}

        {tilesFailed ? (
          <div
            className="absolute left-3 right-[68px] top-3 flex items-center gap-2 rounded-2xl px-3 py-2 text-[12.5px] leading-snug text-white shadow sm:right-auto sm:max-w-md"
            style={{ background: 'rgba(20,32,24,0.85)' }}
            role="status"
            onClick={(event) => event.stopPropagation()}
          >
            <span className="min-w-0 flex-1">
              Sem conexão com os fundos do mapa — mostrando o contorno da
              costa. As rotas e cidades continuam no lugar certo.
            </span>
            <button
              type="button"
              onClick={retry}
              className="flex shrink-0 items-center gap-1 rounded-full bg-white/15 px-2.5 py-1.5 font-semibold"
            >
              <RotateCcw size={13} aria-hidden />
              Tentar de novo
            </button>
          </div>
        ) : null}

        {!mapReady && !tilesFailed ? (
          <span
            role="status"
            aria-label="Carregando o mapa"
            className="pointer-events-none absolute left-1/2 top-3 flex h-9 w-9 -translate-x-1/2 items-center justify-center rounded-full shadow"
            style={{ background: 'var(--dalet-surface)', color: 'var(--dalet-ink)' }}
          >
            <Loader2 size={18} aria-hidden className="animate-spin" />
          </span>
        ) : null}

        {/* Celular: aba de baixo para cima. Web com cidade tocada:
            pop-up ao lado do ponto clicado, sobre o mapa visível, sem
            borrão e sem escurecer a tela (pedido de Genildo). No modo
            Linha do Tempo a folha não existe: o card de baixo
            duplicava o controle da rota e tapava o mapa (print da
            web, 18 dez 2026) — a era fica no controle discreto e
            nos chips da vista, e a ficha abre ao tocar no ponto. */}
        {!modoLinhaTempo ? (
        <section
          key={selected && isWeb ? `popup-${selected.stop.name}` : 'sheet'}
          aria-label={selected ? `Raio-X da cidade: ${selected.stop.name}` : `Rota: ${activeTitle}`}
          className={
            selected && isWeb && !modoLinhaTempo
              ? 'dalet-atlas-popup absolute z-20 flex w-[400px] flex-col rounded-[24px] border shadow-[0_18px_50px_rgba(15,35,55,0.35)]'
              : 'absolute inset-x-0 bottom-0 z-10 flex flex-col rounded-t-[28px] border-t shadow-[0_-8px_30px_rgba(15,35,55,0.25)] transition-[max-height] duration-300 sm:inset-x-auto sm:bottom-3 sm:left-3 sm:w-[410px] sm:rounded-[28px] sm:border'
          }
          style={{
            background: 'var(--dalet-surface)',
            borderColor: 'var(--dalet-border)',
            color: 'var(--dalet-ink)',
            ...(selected && isWeb && !modoLinhaTempo
              ? (() => {
                  const host = mapHostRef.current;
                  const w = host?.clientWidth ?? 1200;
                  const h = host?.clientHeight ?? 800;
                  const anchor = popupAnchor ?? { x: w / 2, y: h / 2 };
                  const width = 400;
                  const left =
                    anchor.x > w / 2
                      ? Math.max(12, anchor.x - width - 20)
                      : Math.min(anchor.x + 20, Math.max(12, w - width - 12));
                  const top = Math.min(
                    Math.max(12, anchor.y - 110),
                    Math.max(12, h - 600),
                  );
                  return { left, top, maxHeight: 'min(78%, 640px)' };
                })()
              :
                cartaoEstado === 'oculta'
                  ? { maxHeight: '48px' }
                  : cartaoEstado === 'resumo'
                    ? { maxHeight: '220px' }
                    : { maxHeight: selected ? '78%' : '58%' }),
          }}
          onClick={(event) => event.stopPropagation()}
        >
          {/* Alça da aba no TOPO, sempre visível e tocável (print
              do celular, 18 dez 2026): antes ela ficava abaixo do
              cabeçalho de eras e o teto de altura a cortava, com a
              aba travada aberta e o botão de tela cheia escondido.
              Tocar alterna oculta/resumo/expandida; arrastar para
              baixo esconde um nível e para cima mostra um nível.
              O estado persiste como o usuário deixar. */}
          {!(selected && isWeb) ? (
            <button
              type="button"
              aria-expanded={cartaoEstado !== 'oculta'}
              aria-label={
                cartaoEstado === 'oculta'
                  ? 'Mostrar a aba de eras do mapa'
                  : cartaoEstado === 'resumo'
                    ? 'Expandir a aba do mapa; arrastar para baixo esconde'
                    : 'Recolher a aba do mapa; arrastar para baixo esconde'
              }
              onClick={alternarCartao}
              onPointerDown={(event) => {
                alcaArrasteRef.current = { y: event.clientY, arrastou: false };
              }}
              onPointerUp={(event) => aoSoltarAlca(event.clientY)}
              onPointerCancel={() => {
                alcaArrasteRef.current = null;
              }}
              className="flex min-h-[48px] w-full shrink-0 touch-none select-none flex-col items-center justify-center gap-0.5 px-4"
            >
              <span
                aria-hidden
                className="h-1.5 w-12 rounded-full"
                style={{ background: 'var(--dalet-border-strong, var(--dalet-border))' }}
              />
              <span
                className="flex items-center gap-1 text-[11px] font-bold uppercase tracking-[0.12em]"
                style={{ color: 'var(--dalet-ink-muted)' }}
              >
                {cartaoEstado === 'expandida' ? (
                  <ChevronDown size={14} aria-hidden />
                ) : (
                  <ChevronUp size={14} aria-hidden />
                )}
                {cartaoEstado === 'oculta'
                  ? 'Eras e época'
                  : cartaoEstado === 'resumo'
                    ? selected
                      ? `${selected.stop.name} · ${selected.stop.refLabel}`
                      : 'Sobre esta época'
                    : 'Recolher'}
              </span>
            </button>
          ) : null}
          {!(selected && isWeb) && cartaoEstado !== 'oculta' ? (
            <div className="shrink-0 px-4" aria-label="Linha do tempo">
              <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5">
                <span className="min-w-0 text-[13px] font-bold">
                  {era.label}
                </span>
                <span
                  className="text-[11px] font-medium"
                  style={{ color: 'var(--dalet-ink-muted)' }}
                >
                  {era.dateLabel}
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={ATLAS_ERAS_VISIVEIS.length - 1}
                step={1}
                value={Math.max(0, ATLAS_ERAS_VISIVEIS.findIndex((e) => e.id === eraId))}
                onChange={(event) => selectEra(ATLAS_ERAS_VISIVEIS[Number(event.target.value)])}
                aria-label="Arrastar a linha do tempo por época"
                className="mt-1 h-8 w-full accent-[#8B6B2B]"
              />
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  aria-label="Eras anteriores"
                  disabled={faixaErasBordas.inicio}
                  onClick={() => rolarFaixaEras(-1)}
                  className="flex h-8 w-7 shrink-0 items-center justify-center rounded-full border disabled:opacity-30"
                  style={{ borderColor: 'var(--dalet-border)', color: 'var(--dalet-ink-muted)' }}
                >
                  <ChevronLeft size={16} aria-hidden />
                </button>
                <div
                  ref={faixaErasRef}
                  onScroll={atualizarBordasFaixa}
                  tabIndex={0}
                  aria-label="Eras do mapa; use as setas ou role para ver todas"
                  className="flex min-w-0 flex-1 gap-1 overflow-x-auto pb-1.5 [scrollbar-width:thin]"
                >
                {ATLAS_ERAS_VISIVEIS.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={item.id === eraId}
                    onClick={() => selectEra(item)}
                    className="min-h-[32px] shrink-0 rounded-full border px-2.5 text-[11.5px] font-semibold"
                    style={{
                      borderColor: 'var(--dalet-border)',
                      background:
                        item.id === eraId ? 'var(--dalet-olive-800, #36472D)' : 'transparent',
                      color: item.id === eraId ? '#fff' : 'var(--dalet-ink-muted)',
                      opacity: 1,
                    }}
                  >
                    {item.shortLabel}
                  </button>
                ))}
                </div>
                <button
                  type="button"
                  aria-label="Próximas eras"
                  disabled={faixaErasBordas.fim}
                  onClick={() => rolarFaixaEras(1)}
                  className="flex h-8 w-7 shrink-0 items-center justify-center rounded-full border disabled:opacity-30"
                  style={{ borderColor: 'var(--dalet-border)', color: 'var(--dalet-ink-muted)' }}
                >
                  <ChevronRight size={16} aria-hidden />
                </button>
              </div>
            </div>
          ) : null}
          <div ref={conteudoCartaoRef} className={`min-h-0 min-w-0 overflow-y-auto overscroll-contain break-words px-4 pb-4 pt-2 ${!modoLinhaTempo && (sheetExpanded || (selected && isWeb)) ? '' : 'hidden'}`}>
            {selected && !modoLinhaTempo ? (
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p
                      className="text-[11px] font-bold uppercase tracking-[0.14em]"
                      style={{ color: selected.journey.color }}
                    >
                      {selected.journey.title} · parada {selectedIndex + 1} de{' '}
                      {selected.journey.stops.length}
                    </p>
                    <h2
                      className="text-[22px] font-semibold leading-tight"
                      style={{ fontFamily: 'var(--dalet-font-display)' }}
                    >
                      {selected.stop.name}
                    </h2>
                    <p className="text-sm font-medium" style={{ color: 'var(--dalet-ink-muted)' }}>
                      {selected.stop.refLabel} · {selected.journey.subtitle}
                    </p>
                  </div>
                  <button
                    type="button"
                    aria-label="Fechar cidade e voltar à rota"
                    onClick={() => setSelected(null)}
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border"
                    style={{ borderColor: 'var(--dalet-border)', color: 'var(--dalet-ink-muted)' }}
                  >
                    <X size={16} />
                  </button>
                </div>
                <p className="mt-2 text-[15px] leading-relaxed">{selected.stop.note}</p>
                {cityProfile ? (
                  <div className="mt-3">
                    {cityProfile.image ? (
                      <figure>
                        <img
                          src={cityProfile.image.src}
                          alt={cityProfile.image.caption}
                          loading="lazy"
                          decoding="async"
                          width={500}
                          height={313}
                          className="aspect-[16/10] w-full rounded-2xl object-cover"
                        />
                        <figcaption
                          className="mt-1.5 text-[11.5px] leading-snug"
                          style={{ color: 'var(--dalet-ink-muted)' }}
                        >
                          {cityProfile.image.caption}{' '}
                          <span className="font-medium">{cityProfile.image.credit}</span>
                        </figcaption>
                      </figure>
                    ) : null}
                    <p className="mt-3 text-[13px] font-semibold">
                      Hoje: <span className="font-medium">{cityProfile.modernName}</span>
                    </p>
                    <p className="mt-1.5 text-[15px] leading-relaxed">{cityProfile.summary}</p>
                    <div className="mt-2.5 flex flex-wrap gap-1.5" aria-label="Personagens ligados">
                      {cityProfile.people.map((person) => (
                        <span
                          key={person}
                          className="rounded-full border px-2.5 py-1 text-[12px] font-semibold"
                          style={{ borderColor: 'var(--dalet-border)' }}
                        >
                          {person}
                        </span>
                      ))}
                    </div>
                    <h3 className="mt-4 text-[15px] font-semibold">
                      Linha do tempo de {selected.stop.name}
                    </h3>
                    <ol className="mt-1.5 grid gap-1.5">
                      {cityMoments.map(({ stop, journey }, index) => (
                        <li key={`${journey.id}-${stop.refLabel}-${index}`}>
                          <button
                            type="button"
                            onClick={() => onOpenPassage(stop)}
                            className="flex w-full items-start gap-2.5 rounded-2xl border px-3 py-2 text-left"
                            style={{ borderColor: 'var(--dalet-border)' }}
                          >
                            <span
                              aria-hidden
                              className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full"
                              style={{ background: journey.color }}
                            />
                            <span className="min-w-0">
                              <span className="block text-sm font-semibold leading-tight">
                                {stop.refLabel} · {journey.shortTitle}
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
                    <p
                      className="mt-3 text-[11px] font-medium"
                      style={{ color: 'var(--dalet-ink-muted)' }}
                    >
                      Toque numa referência para abrir a passagem no Leitor.
                    </p>
                  </div>
                ) : null}
                <button
                  type="button"
                  onClick={() => onOpenPassage(selected.stop)}
                  className="mt-3 flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl px-4 py-2 text-[15px] font-semibold text-white"
                  style={{ background: 'var(--dalet-olive-800, #36472D)' }}
                >
                  <BookOpen size={17} />
                  Abrir {selected.stop.refLabel} no Leitor
                </button>
                <div className="mt-2 flex gap-2">
                  <button
                    type="button"
                    disabled={selectedIndex <= 0}
                    onClick={() => stepStop(-1)}
                    className="flex min-h-[44px] flex-1 items-center justify-center gap-1 rounded-2xl border px-3 text-sm font-semibold disabled:opacity-40"
                    style={{ borderColor: 'var(--dalet-border)' }}
                  >
                    <ChevronLeft size={16} aria-hidden />
                    Parada anterior
                  </button>
                  <button
                    type="button"
                    disabled={selectedIndex >= selected.journey.stops.length - 1}
                    onClick={() => stepStop(1)}
                    className="flex min-h-[44px] flex-1 items-center justify-center gap-1 rounded-2xl border px-3 text-sm font-semibold disabled:opacity-40"
                    style={{ borderColor: 'var(--dalet-border)' }}
                  >
                    Próxima parada
                    <ChevronRight size={16} aria-hidden />
                  </button>
                </div>
              </div>
            ) : (
              <div>
                <p
                  className="text-[11px] font-bold uppercase tracking-[0.14em]"
                  style={{ color: 'var(--dalet-gold-700, #8B6B2B)' }}
                >
                  Atlas Bíblico
                </p>
                <h2
                  className="text-[22px] font-semibold leading-tight"
                  style={{ fontFamily: 'var(--dalet-font-display)' }}
                >
                  {activeTitle}
                </h2>
                <p className="mt-0.5 text-sm" style={{ color: 'var(--dalet-ink-muted)' }}>
                  {activeSubtitle}.{' '}
                  {era.status === 'em-preparacao'
                    ? era.summary
                    : 'Arraste a linha do tempo para mudar de época; toque numa cidade para o raio-X dela.'}
                </p>
                {era.status === 'pronto' ? (
                  <p className="mt-1 text-[13px]" style={{ color: 'var(--dalet-ink-muted)' }}>
                    {era.summary}
                  </p>
                ) : null}
                {eraEvents.length > 0 ? (
                  <div className="mt-3">
                    <h3 className="text-[15px] font-semibold">Eventos da época</h3>
                    <ol className="mt-1.5 grid gap-1.5">
                      {eraEvents.map((event) => (
                        <li key={event.id}>
                          <button
                            type="button"
                            onClick={() => openTimelineEvent(event)}
                            className="w-full rounded-2xl border px-3 py-2 text-left"
                            style={{ borderColor: 'var(--dalet-border)' }}
                          >
                            <span className="block text-sm font-semibold leading-tight">
                              {event.title}{' '}
                              <span className="font-medium" style={{ color: 'var(--dalet-ink-muted)' }}>
                                · {event.dateLabel} · {event.refLabel}
                              </span>
                            </span>
                            <span
                              className="mt-0.5 block text-[13px] leading-snug"
                              style={{ color: 'var(--dalet-ink-muted)' }}
                            >
                              {event.note} Toque para enquadrar no mapa e abrir a passagem.
                            </span>
                          </button>
                        </li>
                      ))}
                    </ol>
                  </div>
                ) : null}

                <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1" aria-label="Legenda das rotas">
                  {visibleJourneys.map((journey) => (
                    <button
                      key={journey.id}
                      type="button"
                      onClick={() => selectRoute(journey.id)}
                      className="flex min-h-[32px] items-center gap-2 text-[13px] font-medium"
                    >
                      <span
                        aria-hidden
                        className="inline-block h-[5px] w-6 rounded-full"
                        style={{ background: journey.color }}
                      />
                      {journey.shortTitle}
                    </button>
                  ))}
                </div>

                {visibleJourneys.map((journey) => (
                  <div key={journey.id} className="mt-3">
                    <h3 className="flex items-center gap-2 text-[15px] font-semibold">
                      <span
                        aria-hidden
                        className="inline-block h-[5px] w-6 rounded-full"
                        style={{ background: journey.color }}
                      />
                      {journey.title}
                    </h3>
                    <ol className="mt-1.5 grid gap-1.5">
                      {journey.stops.map((stop, index) => (
                        <li key={`${stop.name}-${index}`}>
                          <button
                            type="button"
                            onClick={() => focusStop(stop, journey)}
                            className="flex w-full items-start gap-2.5 rounded-2xl border px-3 py-2 text-left"
                            style={{
                              background: 'var(--dalet-surface)',
                              borderColor: 'var(--dalet-border)',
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
                                <span
                                  className="font-medium"
                                  style={{ color: 'var(--dalet-ink-muted)' }}
                                >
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
                  </div>
                ))}
              </div>
            )}

            <p
              className="mt-4 text-[11px] leading-relaxed"
              style={{ color: 'var(--dalet-ink-muted)' }}
            >
              {MAP_CREDIT}
            </p>
          </div>
        </section>
        ) : null}

        {selectedPlace ? (
          <BiblePlaceCard
            place={selectedPlace}
            isWeb={isWeb}
            anchor={placeAnchor}
            hostWidth={mapHostRef.current?.clientWidth}
            hostHeight={mapHostRef.current?.clientHeight}
            onClose={() => setSelectedPlace(null)}
            onOpenPassage={onOpenPassage}
          />
        ) : null}
      </div>
    </div>
  );
}

/**
 * Fundo de reserva sem rede: contorno de costa + rotas suaves + cidades,
 * projetados de forma simples para caber na tela. Só aparece quando
 * nenhum fundo carrega; o aviso honesto fica sobre o mapa.
 */
function FallbackCoastline({
  journeys,
  center,
  onSelect,
}: {
  journeys: JourneyMap[];
  center: [number, number];
  onSelect: (selected: SelectedStop) => void;
}) {
  const stops = journeys.flatMap((j) => j.stops);
  const minLon = stops.length ? Math.min(...stops.map((s) => s.lon)) - 4 : center[0] - 18;
  const maxLon = stops.length ? Math.max(...stops.map((s) => s.lon)) + 4 : center[0] + 18;
  const minLat = stops.length ? Math.min(...stops.map((s) => s.lat)) - 3 : center[1] - 10;
  const maxLat = stops.length ? Math.max(...stops.map((s) => s.lat)) + 3 : center[1] + 10;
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
