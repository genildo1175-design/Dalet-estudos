/**
 * Contratos puros e independentes do micronúcleo Assistente de Investigação Bíblica.
 * Comunicação com os demais módulos da plataforma feita exclusivamente por contratos.
 */

/** Pergunta trazida da busca comum ("Perguntar à IA"), consumida uma vez. */
export const ASSISTANT_PREFILL_KEY = 'dalet_assistant_prefill_v1';

export type InvestigationModeId =
  | 'passagens'
  | 'hebraico'
  | 'grego'
  | 'strong'
  | 'traducoes'
  | 'referencias'
  | 'historia'
  | 'arqueologia'
  | 'genealogias'
  | 'cronologia'
  | 'organizacao'
  | 'esboco'
  | 'tematico'
  | 'comentarios'
  | 'perguntas';

export interface InvestigationModeOption {
  id: InvestigationModeId;
  numberLabel: string;
  label: string;
  shortLabel: string;
  group: 'texto_linguas' | 'historia_estrutura' | 'producao_estudo';
  description: string;
  placeholder: string;
  suggestedReference?: string;
  suggestedStrong?: string;
  suggestedQuery: string;
  sourcesLabel: string;
}

export interface GroundedSourceSnippet {
  id: string;
  moduleSource: string;
  title: string;
  referenceLabel: string;
  excerpt: string;
  verificationStatus: 'verificada' | 'demonstrativa' | 'nao_encontrada';
  strongCodes?: string[];
}

export interface RetrievedSourcesBundle {
  snippets: GroundedSourceSnippet[];
  serializedContext: string;
  fromCache: boolean;
  consultedModuleNames: string[];
}

export interface AssistantBiblicalReference {
  bookName: string;
  chapter: number;
  verse: number;
  relevanceNote: string;
}

export interface AssistantConsultedSource {
  sourceName: string;
  scopeOrEntry: string;
  status: string;
}

export interface AssistantStudyOutlineSection {
  sectionTitle: string;
  keyPoints: string[];
  supportingRefs: string;
}

export interface AssistantInvestigationRequest {
  mode: InvestigationModeId;
  query: string;
  reference: string;
  strongCode: string;
  researcherNotes: string;
  forceRefresh?: boolean;
}

export interface AssistantInvestigationResult {
  model: string;
  provenance: string;
  /** Selo honesto exibido na resposta (Fase 7). */
  seal?: string;
  fromCache: boolean;
  summaryTitle: string;
  directSynthesis: string;
  hasSufficientData: boolean;
  insufficientDataNotice: string;
  nonAuthoritativeNotice: string;
  biblicalReferences: AssistantBiblicalReference[];
  consultedSources: AssistantConsultedSource[];
  textualAndHistoricalFacts: string[];
  hypotheses: string[];
  interpretations: string[];
  studyOutline: AssistantStudyOutlineSection[];
  investigationQuestions: string[];
  groundedSnippets: GroundedSourceSnippet[];
}

export interface SavedInvestigationStudy {
  id: string;
  title: string;
  createdAt: string;
  updatedAt: string;
  mode: InvestigationModeId;
  modeLabel: string;
  reference: string;
  strongCode: string;
  query: string;
  researcherNotes: string;
  result: AssistantInvestigationResult;
}

export interface AssistantHostBridge {
  openVerseInReader: (payload: {
    bookId: string;
    bookName: string;
    chapter: number;
    verse: number;
    investigationTitle: string;
  }) => void;
  openStrongEntry: (strongCode: string, contextTerm: string) => void;
}
