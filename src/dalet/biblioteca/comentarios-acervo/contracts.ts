/**
 * Contratos puros e independentes do micronúcleo Biblioteca de Comentários.
 * Sem dependências diretas do CORE ou de outros módulos da plataforma.
 */

export type CommentaryCategoryId =
  | 'todos'
  | 'livro'
  | 'capitulo'
  | 'versiculo'
  | 'linguistico'
  | 'historico'
  | 'teologico'
  | 'exegetico'
  | 'obra_referencia'
  | 'autor'
  | 'bibliografia';

export type CommentaryRightsStatus =
  | 'dominio_publico'
  | 'licenca_aberta'
  | 'metadados_bibliograficos';

export interface CommentaryBookOption {
  id: string;
  order: number;
  name: string;
  abbr: string;
  testament: 'AT' | 'NT';
  chapters: number;
}

export interface CommentaryAuthorProfile {
  id: string;
  name: string;
  lifespan: string;
  traditionOrSchool: string;
  primaryLanguages: string;
  academicProfile: string;
  worksCountLabel: string;
}

export interface CommentaryCatalogEntry {
  id: string;
  authorId: string;
  authorName: string;
  workTitle: string;
  seriesOrEdition: string;
  publicationYear: string;
  publisherOrSource: string;
  language: string;
  rightsStatus: CommentaryRightsStatus;
  rightsNotice: string;
  categories: Exclude<CommentaryCategoryId, 'todos' | 'autor' | 'bibliografia'>[];
  bookId: string; // 'all' para obras gerais/dicionários
  bookName: string;
  chapter: number | null;
  verse: number | null;
  passageScopeLabel: string;
  pageReference: string;
  methodologicalFocus: string;
  allowedSummary: string;
  keyTopics: string[];
  bibliographicCitation: string;
}

export interface CommentaryResearcherAnnotation {
  entryId: string;
  noteText: string;
  customPageRef: string;
  updatedAt: string;
}

export interface CommentarySearchQuery {
  category: CommentaryCategoryId;
  authorQuery: string;
  workQuery: string;
  bookId: string; // 'all' ou id do livro
  chapter: number | null;
  verse: number | null;
  onlyFavorites: boolean;
  favoriteIds: string[];
}

export interface CommentarySearchResult {
  items: CommentaryCatalogEntry[];
  authors: CommentaryAuthorProfile[];
  totalItems: number;
  supabaseConnected: boolean;
  notice: string;
}

export interface CommentaryDataProvider {
  isSupabaseConfigured: () => boolean;
  searchCatalog: (query: CommentarySearchQuery) => Promise<CommentarySearchResult>;
}

export interface CommentaryHostBridge {
  openPassageInReader: (payload: {
    bookId: string;
    bookName: string;
    chapter: number;
    verse: number;
    workTitle: string;
  }) => void;
}
