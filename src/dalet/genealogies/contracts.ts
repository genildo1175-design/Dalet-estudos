/**
 * Contratos puros e isolados do micronúcleo Genealogias Bíblicas.
 * Sem dependências diretas do CORE ou de outros módulos da plataforma.
 */

export type GenealogyLineageSection =
  | 'todas'
  | 'adao_sete'
  | 'caim'
  | 'noe_sem'
  | 'abraao_isaque_jaco'
  | 'doze_tribos'
  | 'casa_davi'
  | 'mateus_jesus'
  | 'lucas_jesus';

export interface GenealogyBiblicalRef {
  bookId: string;
  bookName: string;
  chapter: number;
  verse: number;
  note: string;
}

export interface GenealogyAgeRecord {
  ageAtBirthOfNamedSon?: string; // ex: "130 anos (TM) / 230 anos (LXX)"
  totalLifespan?: string;        // ex: "930 anos" ou undefined quando não informada
  note?: string;
}

export interface GenealogyPersonNode {
  id: string;
  name: string;
  alternateNames?: string[];
  lineageSections: Array<Exclude<GenealogyLineageSection, 'todas'>>;
  generationLabel: string;
  fatherId?: string;
  motherId?: string;
  spouseNames?: string[];
  childrenIds: string[];
  ages?: GenealogyAgeRecord;
  summary: string;
  textualOmissionsOrDivergences?: string;
  references: GenealogyBiblicalRef[];
}

export interface GenealogyComparisonEntry {
  id: string;
  title: string;
  scopeLabel: string;
  leftSourceTitle: string;
  leftSummary: string;
  rightSourceTitle: string;
  rightSummary: string;
  omissionsAndVariants: string[];
  interpretiveApproaches: string[];
  references: GenealogyBiblicalRef[];
}

export interface GenealogyQueryFilter {
  searchQuery: string;
  section: GenealogyLineageSection;
  /** Pesquisa acadêmica (lote 9): período e tribo/família. */
  periodo?: string;
  grupo?: string;
}

export interface GenealogyDatasetSlice {
  people: GenealogyPersonNode[];
  comparisons: GenealogyComparisonEntry[];
  supabaseConnected: boolean;
  notice: string;
}

export interface GenealogyDataProvider {
  isSupabaseConfigured: () => boolean;
  loadGenealogySlice: (filter: GenealogyQueryFilter) => Promise<GenealogyDatasetSlice>;
}

export interface GenealogyHostBridge {
  openVerseInReader: (payload: {
    bookId: string;
    bookName: string;
    chapter: number;
    verse: number;
    personName: string;
  }) => void;
  /** Nota de pesquisa na base única do Caderno (lote 9). */
  anotarNoCaderno?: (nota: {
    titulo: string;
    corpo: string;
    etiqueta: string;
  }) => boolean;
}
