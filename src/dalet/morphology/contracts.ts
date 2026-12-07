/**
 * Contratos puros e independentes do micronúcleo de Análise Morfológica.
 * Sem dependências internas do CORE ou de outros módulos da plataforma.
 */

export type MorphologyLanguage = 'hebraico' | 'grego';

export type MorphologyPosFilter =
  | 'ALL'
  | 'Substantivo'
  | 'Verbo'
  | 'Adjetivo'
  | 'Pronome'
  | 'Artigo'
  | 'Preposição / Partícula';

export interface HebrewAffixPart {
  segment: string;
  role: 'prefixo' | 'sufixo';
  label: string;
}

export interface HebrewMorphologyBreakdown {
  partOfSpeech: string;
  posCategory: Exclude<MorphologyPosFilter, 'ALL' | 'Pronome' | 'Artigo'>;
  gender: string;
  number: string;
  person: string;
  tenseAspect: string;
  voice: string;
  conjugationPattern: string;
  state: string;
  prefixes: HebrewAffixPart[];
  suffixes: HebrewAffixPart[];
}

export interface GreekMorphologyBreakdown {
  partOfSpeech: string;
  posCategory: Exclude<MorphologyPosFilter, 'ALL'>;
  gender: string;
  number: string;
  grammaticalCase: string;
  person: string;
  tense: string;
  voice: string;
  mood: string;
}

export interface MorphologicalAnalysisRecord {
  id: string;
  language: MorphologyLanguage;
  reference: string;
  bookId: string;
  bookName: string;
  chapter: number;
  verse: number;
  surfaceForm: string;
  transliteration: string;
  lemma: string;
  lemmaTransliteration: string;
  strongCode: string;
  portugueseGloss: string;
  grammaticalCode: string;
  classificationSystem: string;
  sourceName: string;
  isDemonstrativeSpecimen: boolean;
  grammaticalIdentification: string;
  explanation: string;
  hebrew?: HebrewMorphologyBreakdown;
  greek?: GreekMorphologyBreakdown;
}

export interface MorphologyPassageSpecimen {
  id: string;
  language: MorphologyLanguage;
  reference: string;
  sourceName: string;
  classificationSystem: string;
  sourceNote: string;
  tokens: MorphologicalAnalysisRecord[];
}

export interface MorphologyQuery {
  term: string;
  language: MorphologyLanguage | 'ALL';
  posFilter: MorphologyPosFilter;
  page: number;
  pageSize: number;
}

export interface MorphologySearchResponse {
  status: 'ready' | 'demonstrative_only' | 'error';
  supabaseConnected: boolean;
  totalCount: number;
  page: number;
  pageSize: number;
  totalPages: number;
  fromCache: boolean;
  items: MorphologicalAnalysisRecord[];
  notice: string;
}

/**
 * Contrato de provedor de dados morfológicos (Supabase paginado ou amostras tagueadas abertas).
 */
export interface MorphologyDataProvider {
  readonly providerName: string;
  isSupabaseConfigured: () => boolean;
  getInterlinearPassages: () => Promise<MorphologyPassageSpecimen[]>;
  searchMorphology: (query: MorphologyQuery) => Promise<MorphologySearchResponse>;
  findBySurfaceOrStrong: (
    queryText: string,
    language?: MorphologyLanguage,
  ) => Promise<MorphologicalAnalysisRecord | null>;
}

/**
 * Contrato de comunicação com a aplicação hospedeira (sem acoplamento direto a módulos).
 */
export interface MorphologyHostBridge {
  openStrongEntry: (strongCode: string, surfaceForm: string) => void;
  openLexiconEntry: (language: MorphologyLanguage, lemma: string, strongCode: string) => void;
  openVerseInReader: (payload: {
    bookId: string;
    bookName: string;
    chapter: number;
    verse: number;
    surfaceForm: string;
    strongCode: string;
  }) => void;
}
