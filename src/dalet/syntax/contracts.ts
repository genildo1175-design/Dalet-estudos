/**
 * Contratos puros e independentes do micronúcleo de Análise Sintática.
 * Zero dependências diretas com o CORE ou outros micronúcleos da plataforma.
 */

export type SyntaxLanguage = 'hebraico' | 'grego';

export type SyntacticRole =
  | 'Sujeito'
  | 'Predicado Verbal'
  | 'Predicado Nominal'
  | 'Objeto Direto'
  | 'Objeto Indireto'
  | 'Complemento'
  | 'Conectivo'
  | 'Marcador Gramatical';

export type SyntaxClauseKind =
  | 'Oração Principal'
  | 'Oração Coordenada'
  | 'Oração Subordinada';

export type SyntaxProvenanceType =
  | 'attested_treebank'
  | 'ai_assisted_distinction';

export interface SyntaxTokenNode {
  id: string;
  clauseId: string;
  originalOrder: number;
  portugueseOrder: number;
  surfaceForm: string;
  transliteration: string;
  portugueseGloss: string;
  syntacticRole: SyntacticRole;
  morphTag: string;
  strongCode: string;
  contextualExplanation: string;
}

export interface SyntaxRelationEdge {
  id: string;
  fromTokenId: string;
  toTokenId: string;
  relationLabel: string;
  description: string;
}

export interface SyntaxClauseUnit {
  id: string;
  code: string;
  kind: SyntaxClauseKind;
  title: string;
  verbalConstruction: string;
  clauseRelationNote: string;
  explanation: string;
}

export interface SyntaxOrderComparisonItem {
  position: number;
  originalToken: string;
  originalRole: string;
  portugueseEquivalent: string;
  shiftNote: string;
}

export interface SyntaxPassageAnalysis {
  id: string;
  language: SyntaxLanguage;
  reference: string;
  bookId: string;
  bookName: string;
  chapter: number;
  verse: number;
  clauseStructureSummary: string;
  wordOrderPattern: string;
  provenanceType: SyntaxProvenanceType;
  sourceName: string;
  classificationSystem: string;
  aiDistinctionNote: string;
  isDemonstrativeSpecimen: boolean;
  connectivesSummary: string[];
  verbalConstructionsSummary: string[];
  clauses: SyntaxClauseUnit[];
  tokens: SyntaxTokenNode[];
  relations: SyntaxRelationEdge[];
  orderComparison: SyntaxOrderComparisonItem[];
  portugueseTranslationNote: string;
}

export interface SyntaxQuery {
  referenceOrTerm: string;
  language: SyntaxLanguage | 'ALL';
}

export interface SyntaxQueryResponse {
  status: 'ready' | 'demonstrative_only' | 'error';
  supabaseConnected: boolean;
  fromCache: boolean;
  passages: SyntaxPassageAnalysis[];
  notice: string;
}

export interface SyntaxDataProvider {
  readonly providerName: string;
  isSupabaseConfigured: () => boolean;
  queryPassages: (query: SyntaxQuery) => Promise<SyntaxQueryResponse>;
}

export interface SyntaxHostBridge {
  openInterlinearPassage: (reference: string, language: SyntaxLanguage) => void;
  openVerseInReader: (payload: {
    bookId: string;
    bookName: string;
    chapter: number;
    verse: number;
    strongCode?: string;
  }) => void;
  openMorphologyForToken: (surfaceForm: string, strongCode: string) => void;
}
