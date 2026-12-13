import type { Map as MapLibreMap } from 'maplibre-gl';
import { BIBLE_PLACES, type BiblePlace } from './biblePlacesData';
import {
  ABRAHAM_MAP,
  EXODUS_MAP,
  JESUS_MAP,
  PAUL_JOURNEYS,
  type JourneyMap,
  type MapStop,
} from './journeyMaps';

/**
 * Camada de pontos dos lugares bíblicos (primeiro lote) sobre o Atlas.
 *
 * São círculos desenhados pelo próprio MapLibre a partir de uma única
 * fonte — nada de centenas de marcadores HTML, que pesariam no celular.
 * Como vivem na tela de desenho do mapa, ficam naturalmente abaixo dos
 * marcadores HTML das cidades das rotas.
 *
 * Os pontos só aparecem ao aproximar, para o mapa afastado continuar
 * limpo (só as rotas): lugares comuns a partir do zoom 5,5 e os pontos
 * de detalhe dentro de uma cidade (Jerusalém, Atenas) só em zoom alto,
 * a partir de 10,5 — duas camadas simples sobre a mesma fonte, separadas
 * pela propriedade detailOnly.
 *
 * A troca de fundo do Atlas não recarrega o estilo (só liga/desliga as
 * camadas de imagem), então basta montar esta camada uma vez na mesma
 * montagem em que as rotas são desenhadas: ela sobrevive à troca de
 * fundo do mesmo jeito que as rotas. A montagem é idempotente.
 */

export const BIBLE_PLACES_MIN_ZOOM = 5.5;
export const BIBLE_PLACES_DETAIL_MIN_ZOOM = 10.5;
/** Zoom para onde a busca leva: região do lugar, ou dentro da cidade. */
export const BIBLE_PLACE_FOCUS_ZOOM = 8.2;
export const BIBLE_PLACE_DETAIL_FOCUS_ZOOM = 11.5;

const SOURCE_ID = 'dalet-lugares';
const LAYER_ID = 'dalet-lugares-pontos';
const DETAIL_LAYER_ID = 'dalet-lugares-detalhe';
const SELECTED_LAYER_ID = 'dalet-lugares-selecionado';

/** Tolerância do toque: meia caixa de 22px = área de 44px, boa para o dedo. */
const TOUCH_TOLERANCE_PX = 22;

const placeById = new Map(BIBLE_PLACES.map((place) => [place.id, place]));

// Dourado escuro do Atlas com contorno branco: legível no Mapa claro, no
// Relevo e no Satélite, e diferente das cores das rotas.
const PLACE_COLOR = '#7a5a14';

/** Monta a fonte e as camadas de lugares, se ainda não existirem. */
export function ensureBiblePlacesLayer(map: MapLibreMap): void {
  if (!map.getSource(SOURCE_ID)) {
    map.addSource(SOURCE_ID, {
      type: 'geojson',
      data: {
        type: 'FeatureCollection',
        features: BIBLE_PLACES.map((place) => ({
          type: 'Feature' as const,
          // Só o necessário para desenhar e achar o lugar no toque; os
          // dados completos continuam em BIBLE_PLACES, sem duplicar.
          properties: { id: place.id, detailOnly: place.detailOnly === true },
          geometry: {
            type: 'Point' as const,
            coordinates: [place.lng, place.lat],
          },
        })),
      },
    });
  }
  if (!map.getLayer(LAYER_ID)) {
    map.addLayer({
      id: LAYER_ID,
      type: 'circle',
      source: SOURCE_ID,
      minzoom: BIBLE_PLACES_MIN_ZOOM,
      filter: ['!=', ['get', 'detailOnly'], true],
      paint: {
        'circle-color': PLACE_COLOR,
        'circle-stroke-color': '#ffffff',
        'circle-stroke-width': 1.6,
        'circle-radius': ['interpolate', ['linear'], ['zoom'], 5.5, 3.2, 8, 4.6, 11, 6, 12, 6.5],
        // Entra suave entre 5,5 e 6, em vez de pipocar de uma vez.
        'circle-opacity': ['interpolate', ['linear'], ['zoom'], 5.5, 0, 6, 1],
        'circle-stroke-opacity': ['interpolate', ['linear'], ['zoom'], 5.5, 0, 6, 1],
      },
    });
  }
  if (!map.getLayer(DETAIL_LAYER_ID)) {
    map.addLayer({
      id: DETAIL_LAYER_ID,
      type: 'circle',
      source: SOURCE_ID,
      minzoom: BIBLE_PLACES_DETAIL_MIN_ZOOM,
      filter: ['==', ['get', 'detailOnly'], true],
      paint: {
        'circle-color': PLACE_COLOR,
        'circle-stroke-color': '#ffffff',
        'circle-stroke-width': 1.6,
        'circle-radius': ['interpolate', ['linear'], ['zoom'], 10.5, 5, 12, 6.5],
      },
    });
  }
  if (!map.getLayer(SELECTED_LAYER_ID)) {
    // Anel do lugar escolhido. Sem zoom mínimo: se a pessoa afastar o
    // mapa com o cartão aberto, o anel continua mostrando onde é.
    map.addLayer({
      id: SELECTED_LAYER_ID,
      type: 'circle',
      source: SOURCE_ID,
      filter: ['==', ['get', 'id'], ''],
      paint: {
        'circle-color': 'rgba(139, 107, 43, 0.18)',
        'circle-stroke-color': PLACE_COLOR,
        'circle-stroke-width': 2.2,
        'circle-radius': 12,
      },
    });
  }
}

/** Marca (ou limpa) o anel do lugar escolhido. */
export function setSelectedBiblePlace(map: MapLibreMap, placeId: string | null): void {
  if (map.getLayer(SELECTED_LAYER_ID)) {
    map.setFilter(SELECTED_LAYER_ID, ['==', ['get', 'id'], placeId ?? '']);
  }
}

/**
 * Lugar mais perto de um toque/clique no mapa, dentro de uma área de
 * toque grande (44px). Só considera as camadas visíveis no zoom atual:
 * ponto que não está na tela não é tocável. Devolve null se não houver
 * lugar por perto — tocar no vazio não faz nada, como nas rotas.
 */
export function findBiblePlaceAt(
  map: MapLibreMap,
  point: { x: number; y: number },
): BiblePlace | null {
  const zoom = map.getZoom();
  const layers = [
    ...(zoom >= BIBLE_PLACES_MIN_ZOOM ? [LAYER_ID] : []),
    ...(zoom >= BIBLE_PLACES_DETAIL_MIN_ZOOM ? [DETAIL_LAYER_ID] : []),
  ].filter((id) => map.getLayer(id));
  if (layers.length === 0) return null;
  const features = map.queryRenderedFeatures(
    [
      [point.x - TOUCH_TOLERANCE_PX, point.y - TOUCH_TOLERANCE_PX],
      [point.x + TOUCH_TOLERANCE_PX, point.y + TOUCH_TOLERANCE_PX],
    ],
    { layers },
  );
  let nearest: BiblePlace | null = null;
  let nearestDistance = Infinity;
  for (const feature of features) {
    const place = placeById.get(String(feature.properties?.id ?? ''));
    if (!place) continue;
    const projected = map.project([place.lng, place.lat]);
    const distance = Math.hypot(projected.x - point.x, projected.y - point.y);
    if (distance < nearestDistance) {
      nearestDistance = distance;
      nearest = place;
    }
  }
  return nearest;
}

/** Nome sem acento e sem caixa, para a busca achar "jerusalem". */
export function normalizePlaceName(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

/**
 * Busca do Atlas inteiro, não só do lote novo: os lugares novos e as
 * cidades das rotas atuais (procurar Jerusalém ou Corinto não pode dar
 * vazio, pois o dado existe). O lote já foi gerado fora das paradas das
 * rotas, então as duas listas não se repetem — Jericó e "Jericó (Novo
 * Testamento)", por exemplo, são sítios diferentes, a mais de 2 km.
 */
export type AtlasSearchResult =
  | { type: 'place'; name: string; place: BiblePlace }
  | { type: 'route-city'; name: string; stop: MapStop; journey: JourneyMap };

// Ordem cronológica das rotas: cidade em mais de uma rota e em nenhuma
// visível (Jerusalém em Jesus e em Paulo) abre pela rota mais antiga.
const ROUTES_CHRONOLOGICAL: JourneyMap[] = [
  ABRAHAM_MAP,
  EXODUS_MAP,
  JESUS_MAP,
  ...PAUL_JOURNEYS,
];

/**
 * Cidades das rotas agrupadas por coordenada: uma entrada por lugar,
 * mesmo que ele apareça em várias rotas (Jerusalém) ou com dois nomes
 * no mesmo ponto (Siquém / Sicar (Siquém)) — sem duplicar na busca.
 */
const ROUTE_CITIES: Array<Array<{ stop: MapStop; journey: JourneyMap }>> = (() => {
  const byPoint = new Map<string, Array<{ stop: MapStop; journey: JourneyMap }>>();
  for (const journey of ROUTES_CHRONOLOGICAL) {
    for (const stop of journey.stops) {
      const key = `${stop.lat}:${stop.lon}`;
      const entries = byPoint.get(key) ?? [];
      // Mesma parada repetida na mesma rota (ida e volta) entra uma vez.
      if (!entries.some((e) => e.journey.id === journey.id && e.stop.name === stop.name)) {
        entries.push({ stop, journey });
      }
      byPoint.set(key, entries);
    }
  }
  return [...byPoint.values()];
})();

/** 0 = nome exato, 1 = começa com o digitado, 2 = só contém. */
function matchRank(name: string, wanted: string): number {
  const normalized = normalizePlaceName(name);
  if (normalized === wanted) return 0;
  return normalized.startsWith(wanted) ? 1 : 2;
}

/**
 * Busca pelo nome em português, sem acento nem caixa. Nome exato e
 * quem começa com o digitado vêm primeiro; o resto, em ordem
 * alfabética. `visibleJourneyIds` são as rotas na tela: cidade que já
 * está visível abre pela rota visível, sem trocar época nem rota.
 */
export function searchAtlasPlaces(
  query: string,
  visibleJourneyIds: string[],
): AtlasSearchResult[] {
  const wanted = normalizePlaceName(query);
  if (!wanted) return [];
  const results: AtlasSearchResult[] = BIBLE_PLACES.filter((place) =>
    normalizePlaceName(place.name).includes(wanted),
  ).map((place) => ({ type: 'place' as const, name: place.name, place }));

  for (const entries of ROUTE_CITIES) {
    const matching = entries.filter((entry) =>
      normalizePlaceName(entry.stop.name).includes(wanted),
    );
    if (matching.length === 0) continue;
    // Rota visível primeiro (não mexe na tela à toa); depois o nome que
    // casa melhor ("Siquém" exato antes de "Sicar (Siquém)"); a ordem
    // cronológica da lista decide o empate.
    const chosen = [...matching].sort(
      (a, b) =>
        Number(!visibleJourneyIds.includes(a.journey.id)) -
          Number(!visibleJourneyIds.includes(b.journey.id)) ||
        matchRank(a.stop.name, wanted) - matchRank(b.stop.name, wanted),
    )[0];
    results.push({
      type: 'route-city',
      name: chosen.stop.name,
      stop: chosen.stop,
      journey: chosen.journey,
    });
  }

  return results.sort(
    (a, b) =>
      matchRank(a.name, wanted) - matchRank(b.name, wanted) ||
      a.name.localeCompare(b.name, 'pt-BR'),
  );
}
