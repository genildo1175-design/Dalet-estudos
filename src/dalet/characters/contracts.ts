/**
 * Contratos da Enciclopédia de Personagens. Os tipos do catálogo
 * moram no core (core/catalogoPessoas.ts, lote 1 da arquitetura,
 * 1 jan 2027) e são reexportados aqui para os importadores atuais;
 * provedor e ponte com a tela continuam desta ferramenta.
 */
import type {
  BiblicalCharacterEntry,
  CharacterCategory,
} from '../core/catalogoPessoas';

export type {
  BiblicalCharacterEntry,
  CharacterBiblicalRef,
  CharacterCategory,
  CharacterFamilyMemberLink,
  CharacterLifelineMilestone,
  CharacterOriginalName,
  CharacterRelatedPerson,
  CharacterSimilarName,
} from '../core/catalogoPessoas';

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
