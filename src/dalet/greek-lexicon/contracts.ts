/**
 * Contratos puros e independentes do micronúcleo de Léxico Grego (Novo Testamento).
 * Zero dependências internas do CORE ou de outros módulos da plataforma.
 */

export type GreekLexiconSearchMode =
  | 'all'
  | 'greek'
  | 'transliteration'
  | 'portuguese'
  | 'strong';

export type GreekPartOfSpeechFilter =
  | 'ALL'
  | 'Substantivo'
  | 'Verbo'
  | 'Adjetivo'
  | 'Partícula'
  // A base Strong real (Supabase, strong_entries) não traz classe
  // gramatical: a RPC devolve 'Não classificado' quando pos_category é
  // NULL. Aceito aqui para que o TypeScript não rejeite os verbetes
  // reais; 'Não classificado' nunca é enviado como filtro à RPC
  // (o provedor o trata como 'ALL'). Ver AJUSTE-BASE-NOVA.md.
  | 'Não classificado';

export interface GreekRootInfo {
  identifiable: boolean;
  rootForm: string;
  transliteration: string;
  note: string;
}

export interface GreekSenseItem {
  id: string;
  label: string;
  definition: string;
  contextualNote: string;
  exampleReference: string;
}

export interface GreekInflectionItem {
  label: string;
  form: string;
  notes: string;
}

export interface GreekDerivedWordLink {
  greekWord: string;
  transliteration: string;
  strongNumber: string;
  partOfSpeech: string;
  relationNote: string;
}

export interface GreekTranslationComparison {
  id: string;
  approachLabel: string;
  rendering: string;
  rationale: string;
  reference: string;
}

export interface GreekUsageContextInfo {
  ntCorpusDistribution: string;
  lxxBackground: string;
  syntacticPatterns: string;
  verseReferences: {
    id: string;
    bookId: string;
    bookName: string;
    chapter: number;
    verse: number;
    excerptNote: string;
  }[];
}

export interface GreekLexicalSourceRecord {
  id: string;
  sourceName: string;
  authorOrEdition: string;
  licenseStatus: string;
  integrationState: 'demonstrative_reference' | 'licensed_slot_ready';
  summaryNote: string;
}

export interface GreekLexiconEntry {
  id: string;
  greekWord: string;
  normalizedGreek: string;
  transliteration: string;
  pronunciation: string;
  lexicalForm: string;
  root: GreekRootInfo;
  lexicalDefinitions: string[];
  /** Fase 1-PT: 'ia' | 'revisada' quando a definição está em português. */
  definitionPtStatus?: 'ia' | 'revisada' | null;
  senses: GreekSenseItem[];
  partOfSpeech: string;
  partOfSpeechCategory: Exclude<GreekPartOfSpeechFilter, 'ALL'>;
  inflectionsSummary: string;
  inflections: GreekInflectionItem[];
  ntOccurrencesCount: number;
  ntOccurrencesScopeNote: string;
  strongNumbers: string[];
  derivedWords: GreekDerivedWordLink[];
  translationComparisons: GreekTranslationComparison[];
  usageContext: GreekUsageContextInfo;
  lexicalSources: GreekLexicalSourceRecord[];
}

export interface GreekLexiconQuery {
  term: string;
  mode: GreekLexiconSearchMode;
  partOfSpeech: GreekPartOfSpeechFilter;
  page: number;
  pageSize: number;
}

export interface GreekLexiconSearchResponse {
  status: 'ready' | 'demonstrative_only' | 'error';
  supabaseConnected: boolean;
  totalCount: number;
  page: number;
  pageSize: number;
  totalPages: number;
  fromCache: boolean;
  items: GreekLexiconEntry[];
  notice: string;
}

export interface GreekLexiconHistoryItem {
  id: string;
  query: GreekLexiconQuery;
  summary: string;
  timestamp: string;
  resultCount: number;
}

/**
 * Contrato de provedor do Léxico Grego (Supabase paginado ou acervo demonstrativo aberto).
 */
export interface GreekLexiconProvider {
  readonly providerName: string;
  isSupabaseConfigured: () => boolean;
  searchEntries: (query: GreekLexiconQuery) => Promise<GreekLexiconSearchResponse>;
  getEntryById: (idOrStrong: string) => Promise<GreekLexiconEntry | null>;
}

/**
 * Contrato de comunicação com a aplicação hospedeira (zero acoplamento direto a módulos).
 */
export interface GreekLexiconHostBridge {
  openStrongEntry: (strongCode: string, greekWord: string) => void;
  openVerseInReader: (payload: {
    bookId: string;
    bookName: string;
    chapter: number;
    verse: number;
    greekWord: string;
    strongCode?: string;
  }) => void;
  openConcordanceForWord: (payload: {
    greekWord: string;
    strongCode?: string;
  }) => void;
}
