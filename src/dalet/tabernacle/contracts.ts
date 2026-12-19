/**
 * Contratos puros e isolados do micronúcleo Tabernáculo e Templo.
 * Sem dependências diretas do CORE ou de outros módulos da plataforma.
 */

export type SanctuaryElementCategory =
  | 'todas'
  | 'ambientes'
  | 'objetos'
  | 'templos';

export type SanctuaryComplexId =
  | 'tabernaculo'
  | 'salomao'
  | 'pos_exilico'
  | 'herodes';

export interface TabernacleBiblicalRef {
  bookId: string;
  bookName: string;
  chapter: number;
  verse: number;
  note: string;
}

export interface SanctuaryElementEntry {
  id: string;
  orderNumber: number; // 1 a 13 conforme catálogo
  name: string;
  hebrewTerm: string;
  transliteration: string;
  category: Exclude<SanctuaryElementCategory, 'todas'>;
  categoryLabel: string;
  complexIds: SanctuaryComplexId[];
  zoneLabel: string;
  biblicalDimensions: string;
  metricApprox: string;
  materials: string[];
  liturgicalFunction: string;
  textualData: string;
  archaeologicalAndHistoricalContext: string;
  hypotheticalReconstructions: string;
  didacticImageUrl?: string;
  /** Miniatura leve (480px) da mesma imagem, para o card do índice. */
  cardImageUrl?: string;
  didacticImageCaption?: string;
  references: TabernacleBiblicalRef[];
}

export interface TempleComparisonRow {
  criterion: string;
  tabernacle: string;
  solomonTemple: string;
  postExilicTemple: string;
  herodTemple: string;
}

export interface ConstructionHistoryEntry {
  id: string;
  periodLabel: string;
  complexId: SanctuaryComplexId;
  title: string;
  textualAndHistoricalSummary: string;
  epistemicNote: string;
  references: TabernacleBiblicalRef[];
}

export interface TabernacleQueryFilter {
  searchQuery: string;
  category: SanctuaryElementCategory;
}

export interface TabernacleDatasetSlice {
  elements: SanctuaryElementEntry[];
  comparisons: TempleComparisonRow[];
  historyTimeline: ConstructionHistoryEntry[];
  supabaseConnected: boolean;
  notice: string;
}

export interface TabernacleDataProvider {
  isSupabaseConfigured: () => boolean;
  loadTabernacleData: (filter: TabernacleQueryFilter) => Promise<TabernacleDatasetSlice>;
}

export interface TabernacleHostBridge {
  openVerseInReader: (payload: {
    bookId: string;
    bookName: string;
    chapter: number;
    verse: number;
    elementName: string;
  }) => void;
  /** Nota de pesquisa na base única do Caderno (lote 6). */
  anotarNoCaderno?: (nota: {
    titulo: string;
    corpo: string;
    etiqueta: string;
  }) => boolean;
}
