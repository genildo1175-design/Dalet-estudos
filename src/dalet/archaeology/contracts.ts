/**
 * Contratos puros e isolados do micronúcleo Arqueologia Bíblica.
 * Sem dependências diretas do CORE ou de outros módulos da plataforma.
 */

export type ArchaeologyArtifactCategory =
  | 'todos'
  | 'inscricao'
  | 'manuscrito'
  | 'ceramica'
  | 'moeda'
  | 'monumento'
  | 'ruina'
  | 'objeto';

export type ArchaeologyTestamentScope = 'todos' | 'AT' | 'NT';

export type ArchaeologyRegionFilter =
  | 'todas'
  | 'Egito'
  | 'Israel'
  | 'Judá'
  | 'Babilônia'
  | 'Assíria'
  | 'Pérsia'
  | 'Grécia'
  | 'Roma';

export type ArchaeologyRelationDegree = 'direto' | 'contextual' | 'convergente';

export interface ArchaeologyBiblicalRef {
  bookId: string;
  bookName: string;
  chapter: number;
  verse: number;
  note: string;
}

export interface ArchaeologyArtifactRecord {
  id: string;
  catalogCode: string;
  title: string;
  originalOrTechnicalName?: string;
  category: Exclude<ArchaeologyArtifactCategory, 'todos'>;
  categoryLabel: string;
  testament: Exclude<ArchaeologyTestamentScope, 'todos'>;
  regions: Array<Exclude<ArchaeologyRegionFilter, 'todas'>>;
  datingLabel: string;
  datingYearSort: number; // Negativo para a.C., positivo para d.C.
  periodLabel: string;
  discoveryLocation: string;
  museumOrInstitution: string;
  imageUrl?: string;
  imageCaption: string;
  materialAndDimensions: string;
  description: string;
  relationDegree: ArchaeologyRelationDegree;
  relationDegreeSummary: string;
  /** Separação epistêmica estrita */
  archaeologicalEvidence: string;
  academicHypothesis: string;
  religiousInterpretation: string;
  biblicalReferences: ArchaeologyBiblicalRef[];
  scientificReferences: string[];
}

export interface ArchaeologyQueryParams {
  searchQuery: string;
  testament: ArchaeologyTestamentScope;
  region: ArchaeologyRegionFilter;
  category: ArchaeologyArtifactCategory;
  page: number;
  pageSize: number;
}

export interface ArchaeologyPagedResult {
  items: ArchaeologyArtifactRecord[];
  timelineItems: ArchaeologyArtifactRecord[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
  fromCache: boolean;
  supabaseConnected: boolean;
  notice: string;
}

export interface ArchaeologyDataProvider {
  isSupabaseConfigured: () => boolean;
  queryArtifacts: (params: ArchaeologyQueryParams) => Promise<ArchaeologyPagedResult>;
  clearCache: () => void;
}

export interface ArchaeologyHostBridge {
  openVerseInReader: (payload: {
    bookId: string;
    bookName: string;
    chapter: number;
    verse: number;
    artifactTitle: string;
  }) => void;
}
