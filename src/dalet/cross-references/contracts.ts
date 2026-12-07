/**
 * Contratos puros e independentes do micronúcleo Referências Cruzadas.
 * Sem dependências diretas do CORE ou de outros módulos da plataforma.
 */

export type CrossRefSearchMode =
  | 'versiculo'
  | 'palavra'
  | 'tema'
  | 'personagem'
  | 'acontecimento'
  | 'profetica'
  | 'at_nt'
  | 'citacao_direta'
  | 'alusao_textual'
  | 'paralelo_narrativo'
  | 'tipologica';

export type CrossRefRelationNature =
  | 'citacao_direta'
  | 'alusao_textual'
  | 'paralelo_narrativo'
  | 'relacao_tipologica'
  | 'relacao_profetica'
  | 'relacao_tematica'
  | 'relacao_lexical'
  | 'personagem_comum'
  | 'acontecimento_relacionado';

export type TestamentBridgeFilter = 'all' | 'at_nt' | 'at_at' | 'nt_nt';

export interface CrossRefBookOption {
  id: string;
  order: number;
  name: string;
  abbr: string;
  testament: 'AT' | 'NT';
  chapters: number;
}

export interface CrossReferenceConnection {
  id: string;
  sourceBookId: string;
  sourceBookName: string;
  sourceTestament: 'AT' | 'NT';
  sourceChapter: number;
  sourceVerseLabel: string;
  targetBookId: string;
  targetBookName: string;
  targetTestament: 'AT' | 'NT';
  targetChapter: number;
  targetVerse: number;
  targetVerseLabel: string;
  nature: CrossRefRelationNature;
  secondaryAxes: Array<'palavra' | 'tema' | 'personagem' | 'acontecimento'>;
  sharedKeywords: string[];
  themes: string[];
  characters: string[];
  events: string[];
  summary: string;
  textualJustification: string;
  methodologicalNote: string;
  sourceCitation: string;
  isDemonstrative: boolean;
}

export interface CrossRefQuery {
  mode: CrossRefSearchMode;
  bookId: string;
  chapter: number;
  verse: number | null; // null = capítulo inteiro
  keywordQuery: string;
  natureFilter: CrossRefRelationNature | 'all';
  testamentBridge: TestamentBridgeFilter;
  page: number;
  pageSize: number;
}

export interface CrossRefQueryResult {
  anchorLabel: string;
  anchorBookId: string;
  anchorChapter: number;
  anchorTestament: 'AT' | 'NT';
  items: CrossReferenceConnection[];
  totalItems: number;
  page: number;
  pageSize: number;
  totalPages: number;
  fromCache: boolean;
  supabaseConnected: boolean;
  isDemonstrative: boolean;
  notice: string;
}

export interface CrossRefDataProvider {
  isSupabaseConfigured: () => boolean;
  queryConnections: (query: CrossRefQuery) => Promise<CrossRefQueryResult>;
}

export interface CrossRefHostBridge {
  openVerseInReader: (payload: {
    bookId: string;
    bookName: string;
    chapter: number;
    verse: number;
    relationLabel?: string;
  }) => void;
}
