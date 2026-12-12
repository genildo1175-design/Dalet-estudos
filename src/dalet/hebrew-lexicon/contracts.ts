/**
 * Contratos puros e independentes do micronúcleo de Léxico Hebraico.
 * Zero dependências internas do CORE ou de outros módulos da plataforma.
 */

export type HebrewLexiconSearchMode =
  | 'all'
  | 'hebrew'
  | 'transliteration'
  | 'portuguese'
  | 'strong';

export type HebrewPartOfSpeechFilter =
  | 'ALL'
  | 'Verbo'
  | 'Substantivo'
  | 'Adjetivo'
  | 'Partícula'
  // A base Strong real (Supabase, strong_entries) não traz classe
  // gramatical: a RPC devolve 'Não classificado' quando pos_category é
  // NULL. Aceito aqui para que o TypeScript não rejeite os verbetes
  // reais; 'Não classificado' nunca é enviado como filtro à RPC
  // (o provedor o trata como 'ALL'). Ver AJUSTE-BASE-NOVA.md.
  | 'Não classificado';

export interface HebrewRootInfo {
  consonants: string;
  transliteration: string;
  status: 'attested' | 'debated' | 'primary';
  note: string;
}

export interface HebrewContextualSense {
  id: string;
  contextLabel: string;
  meaning: string;
  usageNote: string;
  exampleReference: string;
}

export interface HebrewVerbalFormInfo {
  applicable: boolean;
  binyanim: string[];
  aspectNotes: string;
}

export interface HebrewMorphologyInfo {
  singular: string;
  plural: string;
  gender: string;
  constructNotes: string;
}

export interface HebrewDerivedWordLink {
  hebrewWord: string;
  transliteration: string;
  strongNumber: string;
  partOfSpeech: string;
  relationNote: string;
}

export interface HebrewSenseComparisonItem {
  dimension: 'lexical' | 'contextual' | 'theological';
  title: string;
  summary: string;
  cautionNote: string;
}

export interface HebrewVerseReference {
  id: string;
  bookId: string;
  bookName: string;
  chapter: number;
  verse: number;
  contextExcerpt: string;
}

export interface HebrewLexicalSourceInfo {
  sourceName: string;
  licenseType: string;
  isDemonstrativeSpecimen: boolean;
  verificationNote: string;
}

export interface HebrewLexiconEntry {
  id: string;
  hebrewWord: string;
  unpointedWord: string;
  transliteration: string;
  pronunciation: string;
  root: HebrewRootInfo;
  lexicalDefinitions: string[];
  /** Fase 1-PT: 'ia' | 'revisada' quando a definição está em português. */
  definitionPtStatus?: 'ia' | 'revisada' | null;
  contextualMeanings: HebrewContextualSense[];
  partOfSpeech: string;
  partOfSpeechCategory: Exclude<HebrewPartOfSpeechFilter, 'ALL'>;
  verbalForm: HebrewVerbalFormInfo;
  morphology: HebrewMorphologyInfo;
  otOccurrencesCount: number;
  otOccurrencesScopeNote: string;
  derivedWords: HebrewDerivedWordLink[];
  strongNumbers: string[];
  senseComparison: HebrewSenseComparisonItem[];
  verseReferences: HebrewVerseReference[];
  lexicalSource: HebrewLexicalSourceInfo;
}

export interface HebrewLexiconQuery {
  term: string;
  mode: HebrewLexiconSearchMode;
  partOfSpeech: HebrewPartOfSpeechFilter;
  page: number;
  pageSize: number;
}

export interface HebrewLexiconSearchResponse {
  status: 'ready' | 'demonstrative_only' | 'error';
  supabaseConnected: boolean;
  totalCount: number;
  page: number;
  pageSize: number;
  totalPages: number;
  fromCache: boolean;
  items: HebrewLexiconEntry[];
  notice: string;
}

export interface HebrewLexiconHistoryItem {
  id: string;
  query: HebrewLexiconQuery;
  summary: string;
  timestamp: string;
  resultCount: number;
}

/**
 * Contrato de provedor de dados do Léxico Hebraico (Supabase paginado ou base demonstrativa licenciada).
 */
export interface HebrewLexiconProvider {
  readonly providerName: string;
  isSupabaseConfigured: () => boolean;
  searchEntries: (query: HebrewLexiconQuery) => Promise<HebrewLexiconSearchResponse>;
  getEntryById: (idOrStrong: string) => Promise<HebrewLexiconEntry | null>;
}

/**
 * Contrato de comunicação com a aplicação hospedeira (sem importação direta de outros módulos).
 */
export interface HebrewLexiconHostBridge {
  openStrongEntry: (strongCode: string, hebrewWord: string) => void;
  openVerseInReader: (payload: {
    bookId: string;
    bookName: string;
    chapter: number;
    verse: number;
    hebrewWord: string;
    strongCode?: string;
  }) => void;
  openConcordanceForWord: (payload: {
    hebrewWord: string;
    strongCode?: string;
  }) => void;
}
