import { BIBLICAL_BOOKS, type BiblicalTestament } from '../data/biblicalBooks';
import {
  CROSS_REFERENCES_ATTRIBUTION,
  fetchCrossReferencesForVerse,
} from './crossReferencesService';
import type { DaletIconName } from '../ui/DaletIcons';

export type SearchToolId =
  | 'palavra'
  | 'expressao'
  | 'versiculo'
  | 'livro'
  | 'capitulo'
  | 'tema'
  | 'raiz-hebraica'
  | 'raiz-grega'
  | 'numero-strong'
  | 'referencias-cruzadas';

export interface SearchToolDefinition {
  id: SearchToolId;
  label: string;
  description: string;
  placeholder: string;
  exampleHint: string;
  iconName: DaletIconName;
}

export type OriginalLanguageFilter = 'ALL' | 'hebraico' | 'grego' | 'aramaico';

export interface AdvancedSearchFilters {
  testament: 'ALL' | BiblicalTestament;
  bookId: string;
  originalLanguage: OriginalLanguageFilter;
  translationId: string;
  exactMatch: boolean;
  includeRelated: boolean;
}

export interface AdvancedSearchQueryPayload {
  query: string;
  tool: SearchToolId;
  filters: AdvancedSearchFilters;
  page: number;
  pageSize: number;
}

export interface AdvancedSearchResultItem {
  id: string;
  reference: string;
  bookName: string;
  chapter: number;
  verse: number;
  text: string;
  highlightedTerm: string;
  originalLanguage: string;
  translationLabel: string;
  strongCode?: string;
  /** false = linha real do Supabase; true = modelo estrutural de layout. */
  isLayoutSpecimen: boolean;
}

export interface AdvancedSearchResponse {
  status: 'not_connected' | 'ready' | 'error';
  provider: 'supabase';
  message: string;
  payload: AdvancedSearchQueryPayload;
  items: AdvancedSearchResultItem[];
  totalCount: number;
  totalPages: number;
}

export interface SearchHistoryEntry {
  id: string;
  query: string;
  tool: SearchToolId;
  toolLabel: string;
  filters: AdvancedSearchFilters;
  filterSummary: string;
  timestampLabel: string;
}

export const SEARCH_TOOLS: SearchToolDefinition[] = [
  {
    id: 'palavra',
    label: 'Por palavra',
    description: 'Localiza ocorrências de um termo específico nos livros selecionados.',
    placeholder: 'Digite uma palavra (ex.: aliança, graça)...',
    exampleHint: 'aliança',
    iconName: 'search',
  },
  {
    id: 'expressao',
    label: 'Por expressão',
    description: 'Busca sequências exatas de múltiplas palavras no texto.',
    placeholder: 'Digite uma expressão (ex.: novo nascimento)...',
    exampleHint: 'novo nascimento',
    iconName: 'notes',
  },
  {
    id: 'versiculo',
    label: 'Por versículo',
    description: 'Consulta direta por referência completa de livro, capítulo e versículo.',
    placeholder: 'Digite a referência (ex.: Romanos 8:1)...',
    exampleHint: 'Romanos 8:1',
    iconName: 'book',
  },
  {
    id: 'livro',
    label: 'Por livro',
    description: 'Restringe a investigação estrutural ao escopo de um livro bíblico.',
    placeholder: 'Nome do livro ou termo dentro do livro...',
    exampleHint: 'Isaías',
    iconName: 'library',
  },
  {
    id: 'capitulo',
    label: 'Por capítulo',
    description: 'Localiza termos ou perícopes dentro de um capítulo específico.',
    placeholder: 'Livro e capítulo (ex.: Salmos 23)...',
    exampleHint: 'Salmos 23',
    iconName: 'list-tree',
  },
  {
    id: 'tema',
    label: 'Por tema',
    description: 'Agrupamento conceitual por temas bíblico-teológicos indexados.',
    placeholder: 'Digite um tema (ex.: justificação, sábado)...',
    exampleHint: 'justificação',
    iconName: 'compass',
  },
  {
    id: 'raiz-hebraica',
    label: 'Por raiz hebraica',
    description: 'Consulta ocorrências derivadas de uma raiz trilítera do hebraico bíblico.',
    placeholder: 'Raiz ou transliteração (ex.: ברא, דבר)...',
    exampleHint: 'ברא',
    iconName: 'scroll',
  },
  {
    id: 'raiz-grega',
    label: 'Por raiz grega',
    description: 'Consulta ocorrências derivadas de um radical do grego koiné.',
    placeholder: 'Raiz grega ou transliteração (ex.: λόγος, χάρις)...',
    exampleHint: 'λόγος',
    iconName: 'lexicon',
  },
  {
    id: 'numero-strong',
    label: 'Por número Strong',
    description: 'Busca direta pelo identificador numérico hebraico (H) ou grego (G).',
    placeholder: 'Código Strong (ex.: H1254, G3056)...',
    exampleHint: 'G3056',
    iconName: 'book-marked',
  },
  {
    id: 'referencias-cruzadas',
    label: 'Por referências cruzadas',
    description: 'Localiza passagens paralelas, citações e conexões intertextuais.',
    placeholder: 'Referência de origem (ex.: Gn 1:1)...',
    exampleHint: 'Gn 1:1',
    iconName: 'link',
  },
];

export const SEARCH_TRANSLATION_SLOTS = [
  { id: 'ALL', label: 'Todas as traduções (aguardando base)' },
  { id: 'supabase-slot-pt', label: 'Slot Português (via Supabase)' },
  { id: 'supabase-slot-orig', label: 'Slot Texto Original (via Supabase)' },
];

export const DEFAULT_SEARCH_FILTERS: AdvancedSearchFilters = {
  testament: 'ALL',
  bookId: 'ALL',
  originalLanguage: 'ALL',
  translationId: 'ALL',
  exactMatch: false,
  includeRelated: true,
};

/**
 * Verifica se as variáveis públicas do Supabase estão presentes no ambiente.
 * Enquanto não houver dados conectados, nenhuma consulta real é simulada.
 */
export function isSupabaseSearchConfigured(): boolean {
  const env = (import.meta as { env?: Record<string, string | undefined> }).env;
  return Boolean(env?.VITE_SUPABASE_URL && env?.VITE_SUPABASE_ANON_KEY);
}

interface SupabaseEnvConfig {
  url: string;
  anonKey: string;
}

/** Mesma leitura de configuração dos demais providers do app. */
function readSupabaseConfig(): SupabaseEnvConfig | null {
  const env = (import.meta as { env?: Record<string, string | undefined> }).env;
  const url = env?.VITE_SUPABASE_URL?.trim();
  const anonKey = env?.VITE_SUPABASE_ANON_KEY?.trim();
  if (!url || !anonKey) return null;
  return { url: url.replace(/\/+$/, ''), anonKey };
}

/** Linha de public.verses / dalet_books devolvida por dalet_concordance_search. */
interface ConcordanceRow {
  id?: string | number;
  book_id?: string;
  book_name?: string;
  testament?: string;
  chapter?: number;
  verse?: number;
  verse_text?: string;
  strong_codes?: string[] | null;
  original_word?: string | null;
  total_count?: number | null;
}

/** Item devolvido por dalet_morphology_search (contrato morphology). */
interface MorphologyItem {
  id?: string;
  reference?: string;
  bookId?: string;
  bookName?: string;
  chapter?: number;
  verse?: number;
  surfaceForm?: string;
  strongCode?: string;
  language?: string;
}

function normalizeBookText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

export interface ParsedBibleReference {
  bookId: string;
  chapter: number | null;
  verse: number | null;
  /** Texto que sobrou depois de livro + capítulo + versículo. */
  rest: string;
}

/**
 * Parser simples de referências em português ("Romanos 8:1", "Gn 1:1",
 * "1 João 5:6", "Salmos 23"). Aceita nome completo ou abreviação dos
 * 66 livros. Retorna null quando não reconhece livro ou referência.
 */
export function parseBibleReference(input: string): ParsedBibleReference | null {
  const raw = input.trim();
  if (!raw) return null;

  const match = raw.match(/^(.+?)\s+(\d+)(?::(\d+))?\s*(.*)$/);
  if (match) {
    const book = findBookByName(match[1]);
    if (book) {
      return {
        bookId: book.id,
        chapter: Number(match[2]),
        verse: match[3] ? Number(match[3]) : null,
        rest: (match[4] ?? '').trim(),
      };
    }
    return null;
  }

  // Só o nome do livro ("Isaías", "Gn").
  const bookOnly = findBookByName(raw);
  if (bookOnly) {
    return { bookId: bookOnly.id, chapter: null, verse: null, rest: '' };
  }
  return null;
}

function findBookByName(
  name: string,
): { id: string } | undefined {
  const raw = name.trim().toLowerCase();
  const wanted = normalizeBookText(name);
  const wantedFlat = wanted.replace(/\s+/g, '');
  const matches = (candidate: string): boolean =>
    candidate === wanted || candidate.replace(/\s+/g, '') === wantedFlat;

  // Ordem importa: "Jo" é João e "Jó" é Jó — sem acento os dois viram
  // "jo" e colidem. Por isso: 1º nome exato COM acento, 2º abreviação
  // exata COM acento, 3º nome sem acento, 4º abreviação sem acento.
  const byNameExact = BIBLICAL_BOOKS.find(
    (book) => book.name.toLowerCase() === raw,
  );
  if (byNameExact) return byNameExact;
  const byAbbrExact = BIBLICAL_BOOKS.find(
    (book) => book.abbr.toLowerCase() === raw,
  );
  if (byAbbrExact) return byAbbrExact;
  const byName = BIBLICAL_BOOKS.find((book) =>
    matches(normalizeBookText(book.name)),
  );
  if (byName) return byName;
  return BIBLICAL_BOOKS.find((book) =>
    matches(normalizeBookText(book.abbr)),
  );
}

/**
 * Separa um prefixo de livro no início da consulta ("Isaías ..." ->
 * {bookId, rest}). Usado pelas ferramentas 'livro' e 'capitulo'.
 */
function splitBookPrefix(
  query: string,
): { bookId: string; rest: string } | null {
  const raw = query.trim();
  const normalized = normalizeBookText(query);
  const sorted = [...BIBLICAL_BOOKS].sort(
    (a, b) => normalizeBookText(b.name).length - normalizeBookText(a.name).length,
  );
  // 1ª passada: com acento ("Jó" é Jó, "Jo" é João).
  for (const book of sorted) {
    for (const candidate of [book.name, book.abbr]) {
      const lower = raw.toLowerCase();
      const candLower = candidate.toLowerCase();
      if (lower === candLower) return { bookId: book.id, rest: '' };
      if (lower.startsWith(`${candLower} `)) {
        return { bookId: book.id, rest: raw.slice(candidate.length).trim() };
      }
    }
  }
  // 2ª passada: sem acento.
  for (const book of sorted) {
    for (const candidate of [book.name, book.abbr]) {
      const prefix = normalizeBookText(candidate);
      if (normalized === prefix) return { bookId: book.id, rest: '' };
      if (normalized.startsWith(`${prefix} `)) {
        const words = prefix.split(' ').length;
        return {
          bookId: book.id,
          rest: raw.split(/\s+/).slice(words).join(' ').trim(),
        };
      }
    }
  }
  return null;
}

/** Normaliza 'H1254', '1254', 'g3056' -> 'H1254' / 'G3056'. Null se inválido. */
function normalizeStrongCode(raw: string, defaultPrefix: 'H' | 'G'): string | null {
  const term = raw.trim().toUpperCase();
  if (/^[HG]\d{1,4}$/.test(term)) {
    return term[0] + term.slice(1).padStart(4, '0');
  }
  if (/^\d{1,4}$/.test(term)) {
    return defaultPrefix + term.padStart(4, '0');
  }
  return null;
}

interface ConcordanceParams {
  term: string;
  matchMode: 'exact_word' | 'phrase' | 'reference' | 'original_language';
  testament: string | null;
  bookId: string | null;
  chapter: number | null;
  verse: number | null;
  originalScript: string | null;
  strongFilter: string | null;
  limit: number;
  offset: number;
}

async function callConcordance(
  config: SupabaseEnvConfig,
  params: ConcordanceParams,
): Promise<ConcordanceRow[]> {
  const res = await fetch(`${config.url}/rest/v1/rpc/dalet_concordance_search`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      apikey: config.anonKey,
      Authorization: `Bearer ${config.anonKey}`,
    },
    body: JSON.stringify({
      p_term: params.term || null,
      p_match_mode: params.matchMode,
      p_testament: params.testament,
      p_book_id: params.bookId,
      p_chapter: params.chapter,
      p_verse: params.verse,
      p_original_script: params.originalScript,
      p_strong_filter: params.strongFilter,
      p_sort_by: 'book_order',
      p_limit: params.limit,
      p_offset: params.offset,
    }),
  });
  if (!res.ok) {
    throw new Error(`HTTP ${res.status}`);
  }
  return (await res.json()) as ConcordanceRow[];
}

function mapConcordanceRow(
  row: ConcordanceRow,
  highlightedTerm: string,
): AdvancedSearchResultItem {
  const testament = row.testament === 'NT' ? 'NT' : 'AT';
  const strongCode =
    Array.isArray(row.strong_codes) && row.strong_codes.length > 0
      ? row.strong_codes[0]
      : undefined;
  return {
    id: String(row.id ?? `${row.book_id}-${row.chapter}-${row.verse}`),
    reference: `${row.book_name ?? ''} ${row.chapter ?? 1}:${row.verse ?? 1}`.trim(),
    bookName: row.book_name ?? '',
    chapter: row.chapter ?? 1,
    verse: row.verse ?? 1,
    text: row.verse_text ?? '',
    highlightedTerm,
    originalLanguage: testament === 'AT' ? 'Hebraico' : 'Grego',
    translationLabel: 'ARC · Supabase',
    ...(strongCode ? { strongCode } : {}),
    isLayoutSpecimen: false,
  };
}

function readyResponse(
  payload: AdvancedSearchQueryPayload,
  rows: ConcordanceRow[],
  highlightedTerm: string,
  message: string,
): AdvancedSearchResponse {
  const totalCount =
    rows.length > 0 && typeof rows[0].total_count === 'number'
      ? rows[0].total_count
      : rows.length;
  const pageSize = Math.max(1, payload.pageSize);
  return {
    status: 'ready',
    provider: 'supabase',
    message,
    payload,
    items: rows.map((row) => mapConcordanceRow(row, highlightedTerm)),
    totalCount,
    totalPages: totalCount === 0 ? 0 : Math.max(1, Math.ceil(totalCount / pageSize)),
  };
}

function emptyReadyResponse(
  payload: AdvancedSearchQueryPayload,
  message: string,
): AdvancedSearchResponse {
  return {
    status: 'ready',
    provider: 'supabase',
    message,
    payload,
    items: [],
    totalCount: 0,
    totalPages: 0,
  };
}

/**
 * Ferramentas de raiz (hebraica/grega): a concordância textual não casa
 * palavra original — a RPC de morfologia resolve o termo (palavra,
 * transliteração ou lema) para ocorrências com Strong, e o texto do
 * versículo vem da tabela verses (ARC) numa única consulta em lote.
 */
async function searchByRoot(
  config: SupabaseEnvConfig,
  payload: AdvancedSearchQueryPayload,
  language: 'hebraico' | 'grego',
): Promise<AdvancedSearchResponse> {
  const query = payload.query.trim();
  const limit = Math.min(Math.max(1, payload.pageSize), 100);
  const offset = (Math.max(1, payload.page) - 1) * limit;

  const res = await fetch(`${config.url}/rest/v1/rpc/dalet_morphology_search`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      apikey: config.anonKey,
      Authorization: `Bearer ${config.anonKey}`,
    },
    body: JSON.stringify({
      p_term: query,
      p_language: language,
      p_pos: null,
      p_limit: limit,
      p_offset: offset,
    }),
  });
  if (!res.ok) {
    throw new Error(`HTTP ${res.status}`);
  }
  const data = (await res.json()) as {
    items?: MorphologyItem[];
    total_count?: number;
  };
  const morphItems = Array.isArray(data.items) ? data.items : [];
  const totalCount =
    typeof data.total_count === 'number' ? data.total_count : morphItems.length;

  // Texto ARC dos versículos desta página, numa só consulta.
  const verseKeys = new Map<string, { book: string; chapter: number; verse: number }>();
  for (const item of morphItems) {
    if (!item.bookName || item.chapter == null || item.verse == null) continue;
    const key = `${item.bookName}|${item.chapter}|${item.verse}`;
    if (!verseKeys.has(key)) {
      verseKeys.set(key, {
        book: item.bookName,
        chapter: item.chapter,
        verse: item.verse,
      });
    }
  }
  const verseTexts = new Map<string, string>();
  if (verseKeys.size > 0) {
    const orValue = [...verseKeys.values()]
      .map(
        (v) =>
          `and(book.eq.${v.book},chapter.eq.${v.chapter},verse.eq.${v.verse})`,
      )
      .join(',');
    const params = new URLSearchParams({
      select: 'book,chapter,verse,text',
      version: 'eq.ARC',
      or: `(${orValue})`,
    });
    const verseRes = await fetch(
      `${config.url}/rest/v1/verses?${params.toString()}`,
      {
        headers: {
          apikey: config.anonKey,
          Authorization: `Bearer ${config.anonKey}`,
        },
      },
    );
    if (verseRes.ok) {
      const verses = (await verseRes.json()) as {
        book: string;
        chapter: number;
        verse: number;
        text: string;
      }[];
      for (const v of verses) {
        verseTexts.set(`${v.book}|${v.chapter}|${v.verse}`, v.text);
      }
    }
  }

  const languageLabel = language === 'hebraico' ? 'Hebraico' : 'Grego';
  const items: AdvancedSearchResultItem[] = morphItems.map((item, idx) => ({
    id: String(
      item.id ?? `${item.bookId ?? ''}-${item.chapter ?? 0}-${item.verse ?? 0}-${idx}`,
    ),
    reference: item.reference ?? '',
    bookName: item.bookName ?? '',
    chapter: item.chapter ?? 1,
    verse: item.verse ?? 1,
    text:
      verseTexts.get(`${item.bookName}|${item.chapter}|${item.verse}`) ?? '',
    highlightedTerm: item.surfaceForm ?? query,
    originalLanguage: languageLabel,
    translationLabel: 'ARC · Supabase',
    ...(item.strongCode ? { strongCode: item.strongCode } : {}),
    isLayoutSpecimen: false,
  }));

  return {
    status: 'ready',
    provider: 'supabase',
    message:
      totalCount === 0
        ? `Nenhuma ocorrência da raiz "${query}" (${languageLabel}) no interlinear.`
        : `${totalCount} ocorrências da raiz "${query}" (${languageLabel}) no interlinear.`,
    payload,
    items,
    totalCount,
    totalPages:
      totalCount === 0 ? 0 : Math.max(1, Math.ceil(totalCount / limit)),
  };
}

/**
 * Pesquisa Avançada real via Supabase (RPC dalet_concordance_search e,
 * para raízes, dalet_morphology_search + verses). Não simula resultados:
 * sem base para um modo, retorna 0 itens com mensagem honesta.
 */
export async function executeAdvancedSearch(
  payload: AdvancedSearchQueryPayload,
): Promise<AdvancedSearchResponse> {
  const config = readSupabaseConfig();
  if (!config) {
    return {
      status: 'not_connected',
      provider: 'supabase',
      message:
        'Nenhuma fonte de dados Supabase conectada nesta etapa. A consulta não foi simulada; a estrutura da requisição foi validada e registrada no histórico da sessão.',
      payload,
      items: [],
      totalCount: 0,
      totalPages: 0,
    };
  }

  const query = payload.query.trim();
  const filters = payload.filters;
  const limit = Math.min(Math.max(1, payload.pageSize), 100);
  const offset = (Math.max(1, payload.page) - 1) * limit;
  const testament =
    filters.testament === 'ALL' ? null : filters.testament;
  const filterBookId = filters.bookId === 'ALL' ? null : filters.bookId;
  // A RPC só filtra 'hebraico' (AT) e 'grego' (NT); aramaico não tem
  // filtro próprio nela, então não restringe por idioma nesse caso.
  const originalScript =
    filters.originalLanguage === 'hebraico'
      ? 'hebraico'
      : filters.originalLanguage === 'grego'
        ? 'grego'
        : null;

  const baseParams = {
    testament,
    bookId: filterBookId,
    chapter: null as number | null,
    verse: null as number | null,
    originalScript,
    limit,
    offset,
  };

  try {
    switch (payload.tool) {
      case 'tema':
        return emptyReadyResponse(
          payload,
          `O tema "${query}" ainda não tem base de dados no Supabase (não há índice de temas). Nenhum resultado foi inventado.`,
        );

      case 'referencias-cruzadas': {
        // Base real: dalet_cross_references (OpenBible.info/TSK,
        // CC BY 4.0), ordenada pelos votos da comunidade.
        const ref = parseBibleReference(query);
        if (!ref || ref.chapter === null || ref.verse === null) {
          return emptyReadyResponse(
            payload,
            `Não entendi a referência "${query}". Use o formato "Livro capítulo:versículo" (ex.: Gn 1:1, Romanos 8:28).`,
          );
        }
        const result = await fetchCrossReferencesForVerse(
          ref.bookId,
          ref.chapter,
          ref.verse,
          limit,
          offset,
        );
        const items: AdvancedSearchResultItem[] = result.items.map(
          (item) => ({
            id: `xref-${item.bookId}-${item.chapter}-${item.verseStart}-${item.chapterEnd}-${item.verseEnd}`,
            reference: `${item.bookName} ${item.chapter}:${item.verseStart}${
              item.chapterEnd !== item.chapter
                ? `–${item.chapterEnd}:${item.verseEnd}`
                : item.verseEnd !== item.verseStart
                  ? `–${item.verseEnd}`
                  : ''
            }`,
            bookName: item.bookName,
            chapter: item.chapter,
            verse: item.verseStart,
            text: item.text,
            highlightedTerm: `${item.votes.toLocaleString('pt-BR')} votos`,
            originalLanguage:
              item.testament === 'AT' ? 'Hebraico' : 'Grego',
            translationLabel: 'ARC · Supabase',
            isLayoutSpecimen: false,
          }),
        );
        return {
          status: 'ready',
          provider: 'supabase',
          message:
            result.totalCount === 0
              ? `Nenhuma referência cruzada registrada para "${query}" na base. Nenhuma conexão foi inventada.`
              : `${result.totalCount.toLocaleString('pt-BR')} referências cruzadas de "${query}", das mais relevantes para as menos. ${CROSS_REFERENCES_ATTRIBUTION}`,
          payload,
          items,
          totalCount: result.totalCount,
          totalPages:
            result.totalCount === 0
              ? 0
              : Math.max(1, Math.ceil(result.totalCount / limit)),
        };
      }

      case 'numero-strong': {
        const defaultPrefix =
          filters.originalLanguage === 'grego' ? 'G' : 'H';
        const code = normalizeStrongCode(query, defaultPrefix);
        if (!code) {
          return emptyReadyResponse(
            payload,
            `Código Strong inválido: "${query}". Use o formato H0001–H8674 ou G0001–G5624 (ex.: H1254, G3056).`,
          );
        }
        const rows = await callConcordance(config, {
          ...baseParams,
          term: '',
          matchMode: 'phrase',
          strongFilter: code,
        });
        return readyResponse(
          payload,
          rows,
          code,
          rows.length === 0
            ? `Nenhuma ocorrência de ${code} no interlinear.`
            : `${rows[0]?.total_count ?? rows.length} ocorrências de ${code} no interlinear.`,
        );
      }

      case 'versiculo': {
        const ref = parseBibleReference(query);
        if (!ref || ref.chapter === null) {
          return emptyReadyResponse(
            payload,
            `Não entendi a referência "${query}". Use o formato "Livro capítulo:versículo" (ex.: Romanos 8:1, Gn 1:1).`,
          );
        }
        const rows = await callConcordance(config, {
          ...baseParams,
          term: '',
          matchMode: 'reference',
          bookId: ref.bookId,
          chapter: ref.chapter,
          verse: ref.verse,
          strongFilter: null,
        });
        return readyResponse(
          payload,
          rows,
          '',
          rows.length === 0
            ? `Versículo ${query} não encontrado na base.`
            : `Versículo localizado na base (ARC).`,
        );
      }

      case 'livro': {
        const split = splitBookPrefix(query);
        if (split && split.rest === '') {
          const rows = await callConcordance(config, {
            ...baseParams,
            term: '',
            matchMode: 'reference',
            bookId: split.bookId,
            strongFilter: null,
          });
          return readyResponse(
            payload,
            rows,
            '',
            `${rows[0]?.total_count ?? rows.length} versículos no livro selecionado (ARC).`,
          );
        }
        // "Livro + termo": busca o termo dentro daquele livro.
        const bookId = split?.bookId ?? filterBookId;
        const term = split ? split.rest : query;
        const rows = await callConcordance(config, {
          ...baseParams,
          term,
          matchMode: filters.exactMatch ? 'exact_word' : 'phrase',
          bookId,
          strongFilter: null,
        });
        return readyResponse(
          payload,
          rows,
          term,
          `${rows[0]?.total_count ?? rows.length} ocorrências de "${term}".`,
        );
      }

      case 'capitulo': {
        const ref = parseBibleReference(query);
        if (ref && ref.chapter !== null && ref.rest === '') {
          const rows = await callConcordance(config, {
            ...baseParams,
            term: '',
            matchMode: 'reference',
            bookId: ref.bookId,
            chapter: ref.chapter,
            verse: ref.verse,
            strongFilter: null,
          });
          return readyResponse(
            payload,
            rows,
            '',
            `${rows[0]?.total_count ?? rows.length} versículos no capítulo (ARC).`,
          );
        }
        if (ref && ref.chapter !== null && ref.rest !== '') {
          const rows = await callConcordance(config, {
            ...baseParams,
            term: ref.rest,
            matchMode: filters.exactMatch ? 'exact_word' : 'phrase',
            bookId: ref.bookId,
            chapter: ref.chapter,
            strongFilter: null,
          });
          return readyResponse(
            payload,
            rows,
            ref.rest,
            `${rows[0]?.total_count ?? rows.length} ocorrências de "${ref.rest}" no capítulo.`,
          );
        }
        // Sem referência reconhecida: busca o termo no capítulo do filtro.
        const rows = await callConcordance(config, {
          ...baseParams,
          term: query,
          matchMode: filters.exactMatch ? 'exact_word' : 'phrase',
          strongFilter: null,
        });
        return readyResponse(
          payload,
          rows,
          query,
          `${rows[0]?.total_count ?? rows.length} ocorrências de "${query}".`,
        );
      }

      case 'raiz-hebraica':
        return searchByRoot(config, payload, 'hebraico');

      case 'raiz-grega':
        return searchByRoot(config, payload, 'grego');

      case 'expressao': {
        const rows = await callConcordance(config, {
          ...baseParams,
          term: query,
          matchMode: 'phrase',
          strongFilter: null,
        });
        return readyResponse(
          payload,
          rows,
          query,
          `${rows[0]?.total_count ?? rows.length} ocorrências da expressão "${query}".`,
        );
      }

      case 'palavra':
      default: {
        const rows = await callConcordance(config, {
          ...baseParams,
          term: query,
          matchMode: filters.exactMatch ? 'exact_word' : 'phrase',
          strongFilter: null,
        });
        return readyResponse(
          payload,
          rows,
          query,
          `${rows[0]?.total_count ?? rows.length} ocorrências de "${query}".`,
        );
      }
    }
  } catch (error) {
    return {
      status: 'error',
      provider: 'supabase',
      message: `Não foi possível consultar o Supabase (${error instanceof Error ? error.message : 'erro de rede'}). Verifique a conexão e tente novamente.`,
      payload,
      items: [],
      totalCount: 0,
      totalPages: 0,
    };
  }
}

/**
 * Gera apenas modelos estruturais visuais (explicitamente marcados como layout)
 * para inspeção da anatomia do cartão de resultado, palavra destacada, acesso ao contexto e paginação.
 */
export function getLayoutSpecimenResults(
  query: string,
  tool: SearchToolId,
  page: number,
): { items: AdvancedSearchResultItem[]; totalPages: number; totalCount: number } {
  const term = query.trim() || SEARCH_TOOLS.find((t) => t.id === tool)?.exampleHint || 'termo';
  const totalPages = 3;
  const totalCount = 6;

  const pageItems: Record<number, AdvancedSearchResultItem[]> = {
    1: [
      {
        id: 'spec-1',
        reference: 'Modelo estrutural · Bloco A (1)',
        bookName: 'Estrutura de Exemplo',
        chapter: 1,
        verse: 1,
        text: `Modelo visual de resultado exibindo o termo ${term} destacado dentro da linha de texto retornado pelo índice bíblico quando conectado ao Supabase.`,
        highlightedTerm: term,
        originalLanguage: tool === 'raiz-hebraica' ? 'Hebraico' : 'Grego / Hebraico',
        translationLabel: 'Slot Supabase (Modelo)',
        strongCode: tool === 'numero-strong' ? term.toUpperCase() : 'H/G-REF',
        isLayoutSpecimen: true,
      },
      {
        id: 'spec-2',
        reference: 'Modelo estrutural · Bloco A (2)',
        bookName: 'Estrutura de Exemplo',
        chapter: 2,
        verse: 4,
        text: `Segunda ocorrência ilustrativa demonstrando como ${term} aparece realçado com contraste acadêmico e botão direto para o contexto completo.`,
        highlightedTerm: term,
        originalLanguage: 'Hebraico / Grego',
        translationLabel: 'Slot Supabase (Modelo)',
        strongCode: 'REF-CTX',
        isLayoutSpecimen: true,
      },
    ],
    2: [
      {
        id: 'spec-3',
        reference: 'Modelo estrutural · Bloco B (1)',
        bookName: 'Estrutura de Exemplo',
        chapter: 3,
        verse: 8,
        text: `Página 2 da demonstração estrutural de paginação mantendo o destaque visual em ${term} e metadados tabulares.`,
        highlightedTerm: term,
        originalLanguage: 'Grego Koiné',
        translationLabel: 'Slot Supabase (Modelo)',
        isLayoutSpecimen: true,
      },
      {
        id: 'spec-4',
        reference: 'Modelo estrutural · Bloco B (2)',
        bookName: 'Estrutura de Exemplo',
        chapter: 4,
        verse: 12,
        text: `Registro de modelo para validação de leitura com ${term} e acesso ao painel contextual à direita.`,
        highlightedTerm: term,
        originalLanguage: 'Hebraico Bíblico',
        translationLabel: 'Slot Supabase (Modelo)',
        isLayoutSpecimen: true,
      },
    ],
    3: [
      {
        id: 'spec-5',
        reference: 'Modelo estrutural · Bloco C (1)',
        bookName: 'Estrutura de Exemplo',
        chapter: 5,
        verse: 2,
        text: `Última página da pré-visualização estrutural com foco em ${term} e integração modular para o Leitor Bíblico.`,
        highlightedTerm: term,
        originalLanguage: 'Hebraico / Grego',
        translationLabel: 'Slot Supabase (Modelo)',
        isLayoutSpecimen: true,
      },
      {
        id: 'spec-6',
        reference: 'Modelo estrutural · Bloco C (2)',
        bookName: 'Estrutura de Exemplo',
        chapter: 6,
        verse: 9,
        text: `Item final do modelo de cartão demonstrando o realce tipográfico de ${term} sem simular conteúdo bíblico real.`,
        highlightedTerm: term,
        originalLanguage: 'Grego Koiné',
        translationLabel: 'Slot Supabase (Modelo)',
        isLayoutSpecimen: true,
      },
    ],
  };

  return {
    items: pageItems[page] ?? pageItems[1],
    totalPages,
    totalCount,
  };
}
