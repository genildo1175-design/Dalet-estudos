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
  verificationStatus: 'verificada' | 'exemplo' | 'não encontrada';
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

/** Comentário clássico interno realmente consultado pelo servidor. */
export interface AssistantClassicCommentary {
  authorName: string;
  authorYears: string;
  credit: string;
  seal: string;
  bookId: string;
  bookName: string;
  chapter: number;
  verseStart: number;
  verseEnd: number;
  label: string;
  excerpt: string;
}

/** Verbete Strong no original realmente consultado pelo servidor. */
export interface AssistantOriginalWord {
  code: string;
  original: string;
  transliteration: string;
  language: 'hebraico' | 'grego';
  definitionPt: string;
  occurrences: number | null;
}

/** Imagem/mapa curado (domínio público/licença aberta, com crédito). */
export interface AssistantMediaItem {
  id: string;
  kind: 'image' | 'map';
  title: string;
  caption: string;
  credit: string;
  src?: string;
  atlasFocus?: {
    mapId: string;
    lat: number;
    lon: number;
    zoom: number;
    label: string;
  };
}

export interface AssistantStudyOutlineSection {
  sectionTitle: string;
  keyPoints: string[];
  supportingRefs: string;
}

/**
 * Forma da pergunta anterior, devolvida pelo servidor para a
 * pergunta de seguimento ("e no Novo Testamento?", "mostra mais
 * 10"). Só a intenção/escopo — o servidor valida tudo de novo.
 */
export interface AssistantQuestionContext {
  query: string;
  kind: string;
  scope: {
    testament: 'AT' | 'NT' | null;
    bookId: string | null;
    chapter: number | null;
    verse: number | null;
    label: string;
  };
  maxWords: number;
  maxChars: number | null;
  term: string | null;
  themeTerm: string | null;
  structureUnit: string | null;
  listCount: number | null;
  listOffset: number;
  order: string | null;
  metric: string;
  comparison: unknown;
  measure: string | null;
}

export interface AssistantInvestigationRequest {
  mode: InvestigationModeId;
  query: string;
  reference: string;
  strongCode: string;
  researcherNotes: string;
  forceRefresh?: boolean;
  /** Pergunta anterior da conversa (seguimento), se houver. */
  previousQuery?: string;
  previousContext?: AssistantQuestionContext | null;
}

export interface AssistantInvestigationResult {
  model: string;
  provenance: string;
  /** Selo honesto exibido na resposta (Fase 7). */
  seal?: string;
  fromCache: boolean;
  summaryTitle: string;
  directSynthesis: string;
  /** Critério medido da contagem/lista, quando houve (linha na tela). */
  measuredCriterion?: string;
  /** Tempo/cache da medição, declarado na tela. */
  measuredTiming?: string;
  /** "Entendi assim: ..." do cérebro de respostas. */
  understoodAs?: string;
  /** Contexto para a próxima pergunta de seguimento. */
  questionContext?: AssistantQuestionContext | null;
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
  /** Seção "Nos comentários clássicos" (vazia = não aparece). */
  classicCommentaries?: AssistantClassicCommentary[];
  /** Seção "No original" (vazia = não aparece). */
  originalWords?: AssistantOriginalWord[];
  /** Seção "Imagem e mapa" (vazia = não aparece). */
  media?: AssistantMediaItem[];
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
  /** Abre o Atlas bíblico enquadrado na região do mapa curado. */
  openAtlas: (focus: {
    mapId: string;
    lat: number;
    lon: number;
    zoom: number;
    label: string;
  }) => void;
}
