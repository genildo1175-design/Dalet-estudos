/**
 * Contratos puros e independentes do micronúcleo de Concordância Bíblica.
 * Sem dependências diretas com o CORE ou com outros módulos da plataforma.
 */

export type ConcordanceTestamentFilter = 'ALL' | 'AT' | 'NT';

export type ConcordanceMatchMode =
  | 'exact_word'
  | 'phrase'
  | 'reference'
  | 'original_language';

export type ConcordanceSortBy = 'book_order' | 'occurrence_frequency';

export interface ConcordanceBookOption {
  id: string;
  order: number;
  name: string;
  abbr: string;
  testament: 'AT' | 'NT';
  chapters: number;
}

export interface ConcordanceQuery {
  term: string;
  matchMode: ConcordanceMatchMode;
  testament: ConcordanceTestamentFilter;
  bookId: string;
  chapter: number | null;
  verse: number | null;
  originalScript: 'ALL' | 'hebraico' | 'grego';
  strongFilter: string;
  sortBy: ConcordanceSortBy;
  page: number;
  pageSize: number;
}

export interface ConcordanceContextVerse {
  verse: number;
  text: string;
}

export interface ConcordanceOccurrence {
  id: string;
  bookId: string;
  bookOrder: number;
  bookName: string;
  bookAbbr: string;
  testament: 'AT' | 'NT';
  chapter: number;
  verse: number;
  verseText: string;
  previousContext: ConcordanceContextVerse | null;
  nextContext: ConcordanceContextVerse | null;
  strongCodes: string[];
  originalWord?: string;
  bookOccurrenceCount?: number;
}

export interface ConcordanceQueryResponse {
  status: 'ready' | 'not_connected' | 'error';
  totalOccurrences: number;
  bookBreakdownCount: number;
  page: number;
  pageSize: number;
  totalPages: number;
  fromCache: boolean;
  items: ConcordanceOccurrence[];
  message: string;
}

export interface ConcordanceHistoryItem {
  id: string;
  query: ConcordanceQuery;
  summary: string;
  timestamp: string;
  statusLabel: string;
}

/**
 * Contrato de provedor de dados (permite reutilizar o adaptador Supabase ou outro provedor compatível).
 */
export interface ConcordanceDataProvider {
  readonly providerName: string;
  isConfigured: () => boolean;
  searchOccurrences: (query: ConcordanceQuery) => Promise<ConcordanceQueryResponse>;
}

/**
 * Contrato de comunicação com a aplicação hospedeira (sem acoplamento direto a módulos).
 */
export interface ConcordanceHostBridge {
  openVerseInReader: (payload: {
    bookId: string;
    bookName: string;
    chapter: number;
    verse: number;
    strongCodes: string[];
  }) => void;
  openStrongEntry: (strongCode: string, contextReference: string) => void;
}
