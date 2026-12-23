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
  /** Ponte para o Atlas existente (Fase 2), sem duplicar o motor. */
  openInAtlas?: (destino: { tipo: 'lugar'; id: string } | { tipo: 'cidade'; nome: string }) => void;
}

/** Fase 2 (22 dez 2026): geografia e cidades como entidades próprias. */
export type ArchaeologyGeographyKind = 'regiao' | 'cidade' | 'sitio';
export type ArchaeologyGeographyKindFilter = 'todos' | ArchaeologyGeographyKind;

export interface ArchaeologyCoordinate {
  lat: number;
  lon: number;
  /** Fonte aberta creditada da coordenada (nunca coordenada sem fonte). */
  fonte: string;
}

export interface ArchaeologyGeographyEntity {
  id: string;
  kind: ArchaeologyGeographyKind;
  kindLabel: string;
  /** Nome bíblico em português. */
  nome: string;
  nomeHistorico: string;
  nomeAtual: string;
  paisAtual: string;
  regiaoHistorica: string;
  /** Região-mãe (id de entidade 'regiao'), quando houver nesta leva. */
  regiaoId?: string;
  testament: Array<Exclude<ArchaeologyTestamentScope, 'todos'>>;
  /** Regiões do filtro da Fase 1 a que a entidade pertence. */
  filterRegions: Array<Exclude<ArchaeologyRegionFilter, 'todas'>>;
  periodoLabel: string;
  resumo: string;
  historia: string;
  arqueologia: string;
  relacaoBiblica: string;
  evidenceLimits: string;
  evidenceMarker: ArchaeologyEvidenceMarker;
  biblicalReferences: ArchaeologyBiblicalRef[];
  /** Ids dos 16 registros da Fase 1 ligados a esta entidade. */
  artifactIds: string[];
  /** Ids de outras entidades geográficas ligadas. */
  relatedEntityIds: string[];
  coordinate?: ArchaeologyCoordinate;
  /** Ponte tipada para o Atlas existente, sem duplicar o motor. */
  atlasDestino?: { tipo: 'lugar'; id: string } | { tipo: 'cidade'; nome: string };
  imageCredit: ArchaeologyImageCredit;
  scientificReferences: string[];
}

/** Fase 3 (22 dez 2026): cultura material como entidades próprias. */
export type ArchaeologyMaterialKind =
  | 'inscricao' | 'manuscrito' | 'ceramica' | 'moeda' | 'monumento' | 'objeto';
export type ArchaeologyMaterialKindFilter = 'todos' | ArchaeologyMaterialKind;

export interface ArchaeologyMaterialEntity {
  id: string;
  kind: ArchaeologyMaterialKind;
  kindLabel: string;
  nome: string;
  nomeTecnico: string;
  testament: Array<Exclude<ArchaeologyTestamentScope, 'todos'>>;
  filterRegions: Array<Exclude<ArchaeologyRegionFilter, 'todas'>>;
  periodoLabel: string;
  datacaoLabel: string;
  localDescoberta: string;
  conservacao: string;
  material: string;
  resumo: string;
  /** Evidência material documentada. */
  evidencia: string;
  /** Informação histórica de fontes antigas/estudos. */
  historia: string;
  relacaoBiblica: string;
  /** Interpretação acadêmica e hipótese/debate, separados da evidência. */
  interpretacao: string;
  evidenceLimits: string;
  evidenceMarker: ArchaeologyEvidenceMarker;
  biblicalReferences: ArchaeologyBiblicalRef[];
  /** Ids dos 16 registros da Fase 1 ligados. */
  artifactIds: string[];
  /** Ids das entidades geográficas da Fase 2 ligadas. */
  geographyIds: string[];
  relatedMaterialIds: string[];
  imageCredit: ArchaeologyImageCredit;
  scientificReferences: string[];
}

/** Fase 4 (22 dez 2026): contexto histórico como entidades próprias. */
export type ArchaeologyContextKind = 'povo' | 'imperio' | 'personagem' | 'evento';
export type ArchaeologyContextKindFilter = 'todos' | ArchaeologyContextKind;

export interface ArchaeologyContextEntity {
  id: string;
  kind: ArchaeologyContextKind;
  kindLabel: string;
  nome: string;
  nomeHistorico: string;
  testament: Array<Exclude<ArchaeologyTestamentScope, 'todos'>>;
  filterRegions: Array<Exclude<ArchaeologyRegionFilter, 'todas'>>;
  periodoLabel: string;
  /** Datação com "cerca de" quando aproximada. */
  datacaoLabel: string;
  /** Ano para ordenar a cronologia (negativo a.C.). */
  anoOrdenacao: number;
  territorio: string;
  resumo: string;
  /** Evidência externa/material documentada, separada do texto bíblico. */
  evidencia: string;
  historia: string;
  relacaoBiblica: string;
  interpretacao: string;
  evidenceLimits: string;
  evidenceMarker: ArchaeologyEvidenceMarker;
  biblicalReferences: ArchaeologyBiblicalRef[];
  artifactIds: string[];
  geographyIds: string[];
  materialIds: string[];
  relatedContextIds: string[];
  /** Chave da ilustração padrão da aplicação (pintura da casa, nunca foto de achado). */
  imagemPadrao: string;
  imageCredit: ArchaeologyImageCredit;
  scientificReferences: string[];
}
