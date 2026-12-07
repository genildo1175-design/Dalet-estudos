/**
 * Contratos puros e isolados do micronúcleo Calendário e Festas Bíblicas.
 * Sem dependências diretas do CORE ou de outros módulos da plataforma.
 */

export type FeastCategory =
  | 'todas'
  | 'levitico_primavera'
  | 'levitico_outono'
  | 'ciclo_semanal_anual';

export interface CalendarBiblicalRef {
  bookId: string;
  bookName: string;
  chapter: number;
  verse: number;
  note: string;
}

export interface BiblicalMonthEntry {
  sacredOrder: number; // 1 (Abibe/Nisã) a 12 (Adar)
  civilOrder: number;  // 7 (Abibe/Nisã) no cômputo civil outonal posterior
  preExilicName?: string;
  postExilicName: string;
  hebrewScript: string;
  gregorianApprox: string;
  seasonLabel: 'Primavera / Colheita de Grãos' | 'Verão / Colheita de Frutos' | 'Outono / Primeiras Chuvas' | 'Inverno / Chuvas e Semeadura';
  agriculturalCycle: string;
  naturalCycleNote: string;
  feastIds: string[];
  references: CalendarBiblicalRef[];
}

export interface BiblicalFeastEntry {
  id: string;
  name: string;
  hebrewName: string;
  transliteration: string;
  meaning: string;
  category: Exclude<FeastCategory, 'todas'>;
  categoryLabel: string;
  biblicalTiming: string;
  monthSacredOrder?: number;
  seasonAndAgriculture: string;
  historicalContext: string;
  scripturalPractices: string[];
  relatedPassagesSummary: string;
  jewishInterpretations: string;
  christianInterpretations: string;
  divergencesAndNotes: string;
  references: CalendarBiblicalRef[];
}

export interface CalendarSystemComparison {
  id: 'biblico' | 'rabinico' | 'gregoriano';
  title: string;
  basisLabel: string;
  yearStart: string;
  monthStructure: string;
  leapAdjustment: string;
  keyDistinctions: string[];
}

export interface CalendarQueryFilter {
  searchQuery: string;
  category: FeastCategory;
}

export interface CalendarDatasetSlice {
  months: BiblicalMonthEntry[];
  feasts: BiblicalFeastEntry[];
  systemComparisons: CalendarSystemComparison[];
  supabaseConnected: boolean;
  notice: string;
}

export interface CalendarDataProvider {
  isSupabaseConfigured: () => boolean;
  loadCalendarData: (filter: CalendarQueryFilter) => Promise<CalendarDatasetSlice>;
}

export interface CalendarHostBridge {
  openVerseInReader: (payload: {
    bookId: string;
    bookName: string;
    chapter: number;
    verse: number;
    feastName: string;
  }) => void;
}
