/**
 * Contratos puros e isolados do micronúcleo Simbolismo e Tipologia Bíblica.
 * Sem dependências diretas do CORE ou de outros módulos da plataforma.
 */

export type SymbolCategoryId =
  | 'todas'
  | 'luz-trevas'
  | 'agua'
  | 'fogo'
  | 'montanhas'
  | 'jardins'
  | 'arvores'
  | 'pedras'
  | 'animais'
  | 'cordeiro'
  | 'serpente'
  | 'pao'
  | 'vinho'
  | 'alianca'
  | 'sacrificio'
  | 'tabernaculo'
  | 'numeros-biblicos'
  | 'tipologia-at-nt';

export type CanonicalStage =
  | 'Pentateuco'
  | 'Históricos e Poéticos'
  | 'Profetas'
  | 'Evangelhos e Atos'
  | 'Epístolas'
  | 'Apocalipse';

export interface SymbolOccurrence {
  bookId: string;
  bookName: string;
  chapter: number;
  verse: number;
  stage: CanonicalStage;
  contextSummary: string;
  literalOrSymbolicNote: string;
}

export interface InterpretationPerspective {
  tradition: string;
  reading: string;
}

export interface BiblicalSymbolEntry {
  id: string;
  category: Exclude<SymbolCategoryId, 'todas'>;
  categoryLabel: string;
  title: string;
  hebrewAndGreekTerms: string;
  numericKeys?: string[]; // Permite pesquisa direta por número (ex: "7", "12", "40")
  summary: string;
  /** Nível 1: Simbolismo ou explicação explicitamente declarada pelo próprio texto bíblico */
  explicitTextualSymbolism: string;
  /** Nível 2: Padrões interpretativos e relações tipológicas AT/NT documentadas */
  interpretivePatterns: string;
  /** Nível 3: Especulações, alegorizações excessivas e aviso contra significado fixo universal */
  speculationsAndLimits: string;
  occurrences: SymbolOccurrence[];
  bookParallels: string[];
  relatedIds: string[];
  interpretations: InterpretationPerspective[];
}

export interface SymbolQueryFilter {
  searchQuery: string;
  numberQuery: string;
  category: SymbolCategoryId;
}

export interface SymbolismDatasetSlice {
  items: BiblicalSymbolEntry[];
  allCategories: { id: Exclude<SymbolCategoryId, 'todas'>; label: string }[];
  supabaseConnected: boolean;
  notice: string;
}

export interface SymbolismDataProvider {
  isSupabaseConfigured: () => boolean;
  loadSymbolismData: (filter: SymbolQueryFilter) => Promise<SymbolismDatasetSlice>;
}

export interface SymbolismHostBridge {
  openVerseInReader: (payload: {
    bookId: string;
    bookName: string;
    chapter: number;
    verse: number;
    symbolTitle: string;
  }) => void;
}
