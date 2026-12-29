/**
 * Contratos puros e isolados do micronúcleo Enciclopédia de Personagens.
 * Sem dependências diretas do CORE ou de outros módulos da plataforma.
 */

export type CharacterCategory =
  | 'todas'
  | 'patriarcas'
  | 'profetas'
  | 'reis'
  | 'sacerdotes'
  | 'juizes'
  | 'apostolos'
  | 'discipulos'
  | 'mulheres'
  | 'governantes_estrangeiros'
  | 'personagens_historicos';

export interface CharacterBiblicalRef {
  bookId: string;
  bookName: string;
  chapter: number;
  verse: number;
  note: string;
}

export interface CharacterOriginalName {
  script: string;
  transliteration: string;
  language: 'Hebraico' | 'Aramaico' | 'Grego' | 'Latim / Grego' | 'Acádio / Hebraico' | 'Persa / Hebraico';
  strongCode?: string;
}

export interface CharacterFamilyMemberLink {
  name: string;
  role: string;
  linkedCharacterId?: string;
}

export interface CharacterLifelineMilestone {
  orderLabel: string;
  title: string;
  description: string;
  reference: string;
}

export interface CharacterRelatedPerson {
  name: string;
  relationship: string;
  linkedCharacterId?: string;
}

export interface CharacterSimilarName {
  name: string;
  distinction: string;
  reference: string;
  linkedCharacterId?: string;
}

export interface BiblicalCharacterEntry {
  id: string;
  name: string;
  categories: Array<Exclude<CharacterCategory, 'todas'>>;
  originalName: CharacterOriginalName;
  nameMeaning: string;
  nameMeaningDocumented: boolean;
  historicalPeriod: string;
  locations: string[];
  summary: string;
  historicalContext: string;
  genealogySummary: string;
  family: {
    parents: CharacterFamilyMemberLink[];
    spouses: CharacterFamilyMemberLink[];
    siblings: CharacterFamilyMemberLink[];
    children: CharacterFamilyMemberLink[];
  };
  lifeline: CharacterLifelineMilestone[];
  relatedEvents: string[];
  relatedCharacters: CharacterRelatedPerson[];
  similarNames: CharacterSimilarName[];
  references: CharacterBiblicalRef[];
}

export interface CharacterQueryParams {
  searchQuery: string;
  category: CharacterCategory;
  page: number;
  pageSize: number;
}

export interface CharacterPaginatedResult {
  items: BiblicalCharacterEntry[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
  supabaseConnected: boolean;
  notice: string;
}

export interface CharacterDataProvider {
  isSupabaseConfigured: () => boolean;
  queryCharacters: (params: CharacterQueryParams) => Promise<CharacterPaginatedResult>;
  getCharacterById: (id: string) => Promise<BiblicalCharacterEntry | undefined>;
}

export interface CharacterHostBridge {
  openVerseInReader: (payload: {
    bookId: string;
    bookName: string;
    chapter: number;
    verse: number;
    characterName: string;
  }) => void;
  openInGenealogies?: (characterName: string) => void;
  openInChronology?: (characterName: string) => void;
}
