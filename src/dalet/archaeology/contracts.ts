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

/** Marcador de segurança da afirmação histórica (Fase 1, 22 dez 2026). */
export type ArchaeologyEvidenceMarker =
  | 'bem-documentado'
  | 'identificacao-provavel'
  | 'interpretacao-debatida'
  | 'hipotese'
  | 'evidencia-indireta'
  | 'relacao-contextual';

/**
 * Crédito e licença da imagem, conferidos um a um. Sem licença
 * segura conferida, o registro fica sem fotografia ('sem-foto')
 * e a tela mostra a placa editorial — nunca ilustração gerada
 * apresentada como foto do achado.
 */
export interface ArchaeologyImageCredit {
  status: 'licenciada' | 'sem-foto';
  titulo?: string;
  autor?: string;
  instituicao?: string;
  licenca?: string;
  fonteUrl?: string;
  acessadoEm?: string;
  alteracao?: string;
}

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
  imageCredit: ArchaeologyImageCredit;
  evidenceMarker: ArchaeologyEvidenceMarker;
  /** O que a evidência não permite afirmar com segurança. */
  evidenceLimits: string;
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

export type ArchaeologyRelationFilter = 'todas' | ArchaeologyRelationDegree;
export type ArchaeologySortOrder = 'datacao' | 'nome';

export interface ArchaeologyQueryParams {
  searchQuery: string;
  testament: ArchaeologyTestamentScope;
  region: ArchaeologyRegionFilter;
  category: ArchaeologyArtifactCategory;
  relation?: ArchaeologyRelationFilter;
  sort?: ArchaeologySortOrder;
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
