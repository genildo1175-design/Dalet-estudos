/**
 * Tipos do acervo compartilhado de Povos e Civilizações Bíblicas
 * (arquitetura lote 5, 1 jan 2027). Moram em data/povos/ porque
 * Biblioteca, busca e a tela de Povos leem o mesmo catálogo, e
 * ferramenta não importa ferramenta. O lugar antigo
 * (civilizations/contracts) reexporta daqui.
 */

export type CivilizationMacroRegion =
  | 'todas'
  | 'mesopotamia_iran'
  | 'egito_norte_africa'
  | 'levante_anatolia'
  | 'mediterraneo_greco_romano';

export interface CivilizationBiblicalRef {
  bookId: string;
  bookName: string;
  chapter: number;
  verse: number;
  note: string;
}

export interface CivilizationTimelineStep {
  periodLabel: string;
  title: string;
  description: string;
  sourceKind: 'Bíblico' | 'Histórico' | 'Arqueológico';
}

export interface BiblicalCivilizationEntry {
  id: string;
  name: string;
  macroRegion: Exclude<CivilizationMacroRegion, 'todas'>;
  regionLabel: string;
  keyCapitalsOrCenters: string[];
  centerLat: number;
  centerLon: number;
  /** Polígono geográfico aproximado (lat, lon) da área de influência histórica */
  territoryPolygon: Array<[number, number]>;
  territoryColor: string;
  existencePeriod: string;
  historicalOrigin: string;
  geographicLocation: string;
  politicalOrganization: string;
  customs: string;
  religion: string;
  economy: string;
  knownRulers: string[];
  relationsWithIsrael: string;
  biblicalEvents: string[];
  biblicalReferences: CivilizationBiblicalRef[];
  archaeologicalSources: string[];
  timeline: CivilizationTimelineStep[];
  imageUrl: string;
  imageCaption: string;
  epistemicDistinction: {
    biblicalData: string;
    historicalRecords: string;
    academicHypotheses: string;
  };
}

export interface CivilizationQueryFilter {
  searchQuery: string;
  region: CivilizationMacroRegion;
}

export interface CivilizationDatasetSlice {
  items: BiblicalCivilizationEntry[];
  supabaseConnected: boolean;
  notice: string;
}

export interface CivilizationDataProvider {
  isSupabaseConfigured: () => boolean;
  loadCivilizations: (filter: CivilizationQueryFilter) => Promise<CivilizationDatasetSlice>;
}

export interface CivilizationHostBridge {
  openVerseInReader: (payload: {
    bookId: string;
    bookName: string;
    chapter: number;
    verse: number;
    civilizationName: string;
  }) => void;
}
