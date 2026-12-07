/**
 * Contratos puros e independentes do micronúcleo Cronologia Bíblica.
 * Sem dependências diretas do CORE ou de outros módulos da plataforma.
 */

export type ChronologyTestamentScope = 'todos' | 'AT' | 'INTER' | 'NT';

export type ChronologyEraId =
  | 'todas'
  | 'criacao_patriarcal'
  | 'diluvio'
  | 'patriarcas'
  | 'exodo'
  | 'juizes'
  | 'monarquia_unida'
  | 'divisao_reinos'
  | 'exilio_babilonico'
  | 'retorno_exilio'
  | 'intertestamentario'
  | 'nascimento_jesus'
  | 'ministerio_jesus'
  | 'igreja_primitiva'
  | 'viagens_paulo';

export type ChronologyCertaintyLevel =
  | 'ancorada_epigrafia'
  | 'consenso_aproximado'
  | 'intervalo_debatido'
  | 'narrativa_pre_datacao';

export interface ChronologyProposalOption {
  systemName: string;
  dateEstimate: string;
  basisNote: string;
}

export interface ChronologyBiblicalRef {
  bookId: string;
  bookName: string;
  chapter: number;
  verse: number;
  note: string;
}

export interface ChronologyEventRecord {
  id: string;
  code: string;
  eraId: Exclude<ChronologyEraId, 'todas'>;
  eraLabel: string;
  testament: Exclude<ChronologyTestamentScope, 'todos'>;
  title: string;
  keyCharacters: string[];
  estimatedDateDisplay: string;
  historicalIntervalDisplay: string;
  sortOrderYear: number; // Negativo para a.C., positivo para d.C. (apenas para ordenação relativa)
  certaintyLevel: ChronologyCertaintyLevel;
  certaintyNote: string;
  summary: string;
  /** Comparação explícita entre propostas cronológicas e divergências */
  hasDivergence: boolean;
  divergenceSummary: string;
  proposals: ChronologyProposalOption[];
  biblicalReferences: ChronologyBiblicalRef[];
  externalSynchronism?: string;
}

export interface ChronologyQueryFilter {
  searchQuery: string;
  testament: ChronologyTestamentScope;
  eraId: ChronologyEraId;
  characterFilter: string;
  onlyDivergent: boolean;
}

export interface ChronologyDatasetSlice {
  events: ChronologyEventRecord[];
  availableCharacters: string[];
  supabaseConnected: boolean;
  notice: string;
}

export interface ChronologyDataProvider {
  isSupabaseConfigured: () => boolean;
  loadChronology: (filter: ChronologyQueryFilter) => Promise<ChronologyDatasetSlice>;
}

export interface ChronologyHostBridge {
  openVerseInReader: (payload: {
    bookId: string;
    bookName: string;
    chapter: number;
    verse: number;
    eventTitle: string;
  }) => void;
}
