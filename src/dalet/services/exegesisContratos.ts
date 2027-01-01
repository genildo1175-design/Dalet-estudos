/**
 * Contratos da consulta de exegese (arquitetura lote 7, 1 jan 2027):
 * moram no núcleo antigo (services/), junto do provedor, porque a
 * ficha do versículo do Leitor (núcleo) também os lê — mesmo desenho
 * do dono único do interlinear (lote 3). A ferramenta exegesis/
 * reexporta daqui; importador novo importa daqui direto.
 */

export type ExegesisLanguage = 'hebraico' | 'grego';

export interface ExegesisBookOption {
  id: string;
  order: number;
  name: string;
  abbr: string;
  testament: 'AT' | 'NT';
  chapters: number;
}

export interface ExegesisOriginalWordItem {
  id: string;
  surfaceForm: string;
  transliteration: string;
  lemma: string;
  strongCode: string;
  partOfSpeech: string;
  morphologySummary: string;
  gloss: string;
}

export interface ExegesisTranslationComparison {
  id: string;
  approachLabel: string;
  rendering: string;
  note: string;
}

export interface ExegesisCrossReference {
  id: string;
  bookId: string;
  bookName: string;
  chapter: number;
  verse: number;
  relationType: string;
  note: string;
}

export interface ExegesisBibliographicSource {
  id: string;
  citation: string;
  category: string;
}

export interface ExegesisPassageDossier {
  bookId: string;
  bookName: string;
  chapter: number;
  verse: number;
  reference: string;
  language: ExegesisLanguage;
  isDemonstrativeSpecimen: boolean;
  supabaseConnected: boolean;
  passageText: string;
  textNotice: string;
  literaryGenre: string;
  genreGuidelines: string;
  literaryContext: string;
  historicalContext: string;
  culturalContext: string;
  textualObservations: string;
  syntacticOverview: string;
  originalWords: ExegesisOriginalWordItem[];
  translationComparisons: ExegesisTranslationComparison[];
  crossReferences: ExegesisCrossReference[];
  bibliographicSources: ExegesisBibliographicSource[];
}

export interface ExegesisResearcherNotes {
  textoBiblico: string;
  observacao: string;
  contexto: string;
  investigacaoLinguistica: string;
  interpretacao: string;
  relacoesBiblicas: string;
  conclusao: string;
  updatedAt: string;
}

export interface ExegesisGeminiQuestion {
  category: string;
  question: string;
  methodologicalPurpose: string;
}

export interface ExegesisGeminiHypothesis {
  hypothesisTitle: string;
  supportingClues: string;
  limitsAndCautions: string;
}

export interface ExegesisGeminiAssistResult {
  model: string;
  provenance: 'ai_assisted';
  seal?: string;
  documentedBoundaryNote: string;
  guidingQuestions: ExegesisGeminiQuestion[];
  interpretiveHypotheses: ExegesisGeminiHypothesis[];
}

import type { BibleTranslationId } from './biblicalTextService';

export interface ExegesisDataProvider {
  isSupabaseConfigured: () => boolean;
  loadPassageDossier: (
    book: ExegesisBookOption,
    chapter: number,
    verse: number,
    translationId?: BibleTranslationId,
  ) => Promise<ExegesisPassageDossier>;
  requestGeminiAssist: (payload: {
    dossier: ExegesisPassageDossier;
    notes: ExegesisResearcherNotes;
    focus: string;
  }) => Promise<ExegesisGeminiAssistResult>;
}

export interface ExegesisHostBridge {
  openVerseInReader: (payload: {
    bookId: string;
    bookName: string;
    chapter: number;
    verse: number;
    strongCode?: string;
  }) => void;
  openStrongEntry: (strongCode: string, surfaceForm: string) => void;
  openLexicon: (language: ExegesisLanguage, lemma: string, strongCode: string) => void;
  openMorphology: (surfaceForm: string, strongCode: string) => void;
  openSyntax: (reference: string) => void;
}
