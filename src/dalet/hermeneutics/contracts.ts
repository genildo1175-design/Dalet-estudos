/**
 * Contratos puros e independentes do micronúcleo Laboratório de Hermenêutica.
 * Sem dependências diretas do CORE ou de outros módulos da plataforma.
 */

export type EpistemicTier =
  | 'text_affirms'
  | 'can_be_inferred'
  | 'theological_interpretation'
  | 'remains_controversial';

export type LiteraryDeviceType =
  | 'linguagem_figurada'
  | 'metafora'
  | 'parabola'
  | 'simbolismo'
  | 'tipologia'
  | 'profecia';

export interface HermeneuticsBookOption {
  id: string;
  order: number;
  name: string;
  abbr: string;
  testament: 'AT' | 'NT';
  chapters: number;
}

export interface HermeneuticsContextLayers {
  immediateContext: string;
  historicalContext: string;
  culturalContext: string;
  literaryContext: string;
  literaryGenre: string;
  genrePrinciples: string;
}

export interface HermeneuticsLiteraryDevice {
  id: string;
  deviceType: LiteraryDeviceType;
  termOrMotif: string;
  literalSense: string;
  hermeneuticFunction: string;
  caution: string;
}

export interface TestamentRelationItem {
  id: string;
  directionLabel: string;
  targetBookId: string;
  targetBookName: string;
  targetChapter: number;
  targetVerse: number;
  relationCategory: string;
  continuityNote: string;
  fulfillmentOrContrastNote: string;
}

export interface HistoricalInterpretationEntry {
  id: string;
  eraLabel: string;
  periodRange: string;
  representativeSource: string;
  summary: string;
  methodologicalBasis: string;
}

export interface InterpretiveSchoolEntry {
  id: string;
  schoolName: string;
  corePrinciple: string;
  applicationToPassage: string;
  strengthsAndLimits: string;
}

export interface HermeneuticsPossibilityItem {
  id: string;
  title: string;
  description: string;
  epistemicTier: EpistemicTier;
  textualBasis: string;
  origin: 'specimen' | 'researcher' | 'ai_suggested';
}

export interface HermeneuticsPassageDossier {
  bookId: string;
  bookName: string;
  chapter: number;
  verse: number;
  reference: string;
  testament: 'AT' | 'NT';
  isDemonstrativeSpecimen: boolean;
  supabaseConnected: boolean;
  passageText: string;
  textNotice: string;
  contextLayers: HermeneuticsContextLayers;
  literaryDevices: HermeneuticsLiteraryDevice[];
  testamentRelations: TestamentRelationItem[];
  historicalInterpretations: HistoricalInterpretationEntry[];
  interpretiveSchools: InterpretiveSchoolEntry[];
  initialPossibilities: HermeneuticsPossibilityItem[];
}

export interface HermeneuticsConclusionsNotes {
  immediateContextNotes: string;
  literaryDevicesNotes: string;
  testamentRelationsNotes: string;
  synthesisAffirms: string;
  synthesisInferred: string;
  synthesisTheological: string;
  synthesisControversial: string;
  finalConclusion: string;
  updatedAt: string;
}

export interface HermeneuticsGeminiEpistemicSuggestion {
  tier: EpistemicTier;
  statement: string;
  textualGrounding: string;
  whyThisTier: string;
}

export interface HermeneuticsGeminiSchoolPrompt {
  schoolOrMethod: string;
  guidingQuestion: string;
  interpretiveRisk: string;
}

export interface HermeneuticsGeminiAssistResult {
  model: string;
  provenance: 'ai_assisted';
  seal?: string;
  methodologicalCaution: string;
  epistemicSuggestions: HermeneuticsGeminiEpistemicSuggestion[];
  schoolComparisonPrompts: HermeneuticsGeminiSchoolPrompt[];
}

export interface HermeneuticsDataProvider {
  isSupabaseConfigured: () => boolean;
  loadPassageDossier: (
    book: HermeneuticsBookOption,
    chapter: number,
    verse: number,
  ) => Promise<HermeneuticsPassageDossier>;
  requestGeminiAssist: (payload: {
    dossier: HermeneuticsPassageDossier;
    possibilities: HermeneuticsPossibilityItem[];
    notes: HermeneuticsConclusionsNotes;
    focus: string;
  }) => Promise<HermeneuticsGeminiAssistResult>;
}

export interface HermeneuticsHostBridge {
  openVerseInReader: (payload: {
    bookId: string;
    bookName: string;
    chapter: number;
    verse: number;
  }) => void;
  openExegesisModule: (reference: string) => void;
}
