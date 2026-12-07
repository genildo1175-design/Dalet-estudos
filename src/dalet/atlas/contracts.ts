/**
 * Contratos puros e independentes do micronúcleo Atlas Bíblico Interativo.
 * Sem dependências diretas do CORE ou de outros módulos da plataforma.
 */

export type AtlasHistoricalPeriod =
  | 'todos'
  | 'patriarcas'
  | 'exodo_conquista'
  | 'monarquia_dividida'
  | 'exilio_imperios'
  | 'novo_testamento';

export type AtlasFeatureCategory =
  | 'cidade'
  | 'monte'
  | 'rio_mar'
  | 'batalha'
  | 'acontecimento';

export type AtlasLayerId =
  | 'cidades'
  | 'hidrografia_relevo'
  | 'reinos_fronteiras'
  | 'rotas'
  | 'batalhas_eventos';

export interface AtlasBiblicalReference {
  bookId: string;
  bookName: string;
  chapter: number;
  verse: number;
  note: string;
}

export interface AtlasPlaceNode {
  id: string;
  name: string;
  ancientOrAlternateName?: string;
  category: AtlasFeatureCategory;
  regionName: string;
  periods: Exclude<AtlasHistoricalPeriod, 'todos'>[];
  lat: number;
  lon: number;
  elevationOrTypeNote: string;
  historicalSummary: string;
  eventOrBattleDetail?: string;
  references: AtlasBiblicalReference[];
  sourceCitation: string;
}

export interface AtlasKingdomTerritory {
  id: string;
  name: string;
  period: Exclude<AtlasHistoricalPeriod, 'todos'>;
  periodLabel: string;
  fillColor: string;
  strokeColor: string;
  labelLat: number;
  labelLon: number;
  polygonCoords: Array<[number, number]>; // [lat, lon]
  description: string;
  references: AtlasBiblicalReference[];
  sourceCitation: string;
}

export interface AtlasHydrographyFeature {
  id: string;
  name: string;
  kind: 'rio' | 'mar';
  coords: Array<[number, number]>; // [lat, lon]
  closed?: boolean;
  labelLat: number;
  labelLon: number;
  description: string;
  references: AtlasBiblicalReference[];
}

export interface AtlasRouteWaypoint {
  label: string;
  placeId?: string;
  lat: number;
  lon: number;
  biblicalRef: string;
}

export interface AtlasJourneyRoute {
  id: string;
  title: string;
  characterOrEvent: string;
  period: Exclude<AtlasHistoricalPeriod, 'todos'>;
  periodLabel: string;
  strokeColor: string;
  waypoints: AtlasRouteWaypoint[];
  documentedDistanceNote: string;
  historicalSummary: string;
  sourceCitation: string;
}

export interface AtlasSearchFilter {
  searchQuery: string;
  period: AtlasHistoricalPeriod;
  categoryFilter: AtlasFeatureCategory | 'todos';
}

export interface AtlasDatasetSlice {
  places: AtlasPlaceNode[];
  territories: AtlasKingdomTerritory[];
  hydrography: AtlasHydrographyFeature[];
  routes: AtlasJourneyRoute[];
  supabaseConnected: boolean;
  notice: string;
}

export interface AtlasDataProvider {
  isSupabaseConfigured: () => boolean;
  loadAtlasSlice: (filter: AtlasSearchFilter) => Promise<AtlasDatasetSlice>;
}

export interface AtlasHostBridge {
  openVerseInReader: (payload: {
    bookId: string;
    bookName: string;
    chapter: number;
    verse: number;
    placeName: string;
  }) => void;
}
