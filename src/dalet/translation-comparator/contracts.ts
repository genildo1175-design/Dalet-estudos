/**
 * Contratos puros e independentes do micronúcleo Comparador de Traduções.
 * Sem dependências diretas do CORE ou de outros módulos da plataforma.
 */

export type ComparatorViewMode =
  | 'lado_a_lado'
  | 'por_versiculo'
  | 'diferencas'
  | 'interlinear';

export type TranslationLicenseType =
  | 'dominio_publico'
  | 'licenca_aberta'
  | 'licenca_restrita_catalogo';

export interface ComparatorBookOption {
  id: string;
  order: number;
  name: string;
  abbr: string;
  testament: 'AT' | 'NT';
  chapters: number;
}

export interface TranslationEditionInfo {
  id: string;
  code: string;
  name: string;
  tradition: string;
  year: string;
  licenseType: TranslationLicenseType;
  licenseLabel: string;
  hasLocalDemoText: boolean;
}

export interface TranslationVerseSegment {
  translationId: string;
  translationCode: string;
  translationName: string;
  licenseLabel: string;
  text: string | null; // null quando a edição requer base licenciada conectada no Supabase
  unavailableReason?: string;
  isDemonstrative: boolean;
}

export interface ContextVerseEntry {
  verseNumber: number;
  reference: string;
  segments: TranslationVerseSegment[];
}

export interface AlignedInterlinearToken {
  id: string;
  position: number;
  originalForm: string;
  transliteration: string;
  lemma: string;
  strongCode: string;
  morphologyTag: string;
  lexicalGloss: string;
  renderingsByTranslation: Record<string, string>;
}

export interface VocabularyDifferenceItem {
  id: string;
  originalTermOrConcept: string;
  strongCode?: string;
  variantsByTranslation: Record<string, string>;
  linguisticReason: string;
}

export interface TranslationComparisonQuery {
  bookId: string;
  chapter: number;
  verse: number;
  translationIds: string[];
  includeContext: boolean;
}

export interface TranslationComparisonSlice {
  bookId: string;
  bookName: string;
  chapter: number;
  verse: number;
  reference: string;
  originalLanguage: 'hebraico' | 'grego';
  selectedTranslations: TranslationEditionInfo[];
  mainSegments: TranslationVerseSegment[];
  previousVerse: ContextVerseEntry | null;
  nextVerse: ContextVerseEntry | null;
  alignedTokens: AlignedInterlinearToken[];
  vocabularyDifferences: VocabularyDifferenceItem[];
  fromCache: boolean;
  supabaseConnected: boolean;
  notice: string;
}

export interface TranslationComparatorProvider {
  getAvailableTranslations: () => TranslationEditionInfo[];
  isSupabaseConfigured: () => boolean;
  fetchComparisonSlice: (
    book: ComparatorBookOption,
    query: TranslationComparisonQuery,
  ) => Promise<TranslationComparisonSlice>;
}

export interface TranslationComparatorHostBridge {
  openStrongEntry: (strongCode: string, surfaceForm: string) => void;
  openVerseInReader: (payload: {
    bookId: string;
    bookName: string;
    chapter: number;
    verse: number;
  }) => void;
}
