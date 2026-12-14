import {
  parseStrongCode,
  searchStrongEntriesFromSupabase,
  type StrongLexicalEntry,
} from './strongLexiconService';
import { getPublicSupabaseConfig } from './supabaseClient';

/**
 * Dados reais da tela Descobrir.
 *
 * Os cartões ORIGINAL vêm diretamente de `strong_entries`: palavra
 * original, transliteração, definição em português já importada e
 * contagem de ocorrências calculada a partir do interlinear. A chamada
 * curta do cartão é somente o primeiro sentido de `definition_pt`;
 * nenhuma glosa nova é criada aqui.
 */

export interface DiscoverWord {
  code: string;
  language: 'hebrew' | 'greek';
  originalWord: string;
  transliteration: string;
  /** Primeiro sentido, extraído literalmente de definition_pt. */
  shortDefinitionPt: string;
  /** Definição PT completa, quando a fonte consultada a devolve. */
  definitionPt: string;
  definitionPtStatus: 'ia' | 'revisada' | null;
  occurrencesCount: number | null;
}

interface StrongEntryRow {
  strong_number: string;
  language: 'hebrew' | 'greek';
  original_word: string;
  transliteration: string | null;
  definition_pt: string | null;
  definition_pt_status: 'ia' | 'revisada' | null;
  occurrences_count: number | null;
}

/**
 * Palavras de conteúdo escolhidas para a vitrine. Os códigos são apenas
 * uma seleção editorial de navegação: todos os textos exibidos vêm da
 * base real. G2316 fica fora da vitrine porque a definição da fonte está
 * truncada; ele continua acessível pela busca e pelo Dicionário.
 */
export const DISCOVER_FEATURED_CODES = [
  'H0430',
  'G3056',
  'H1254',
  'G0026',
  'H3068',
  'G5485',
  'H7225',
  'G4102',
  'H2617',
  'G4151',
  'H7965',
  'G2222',
  'H1697',
  'G1515',
  'H7307',
  'G1343',
  'H8451',
  'G1680',
  'H1285',
  'G4991',
  'H6666',
  'G1411',
  'H0571',
  'G0266',
  'H0530',
  'G1849',
  'H2580',
  'H5545',
  'H0157',
] as const;

/**
 * Códigos funcionais muito frequentes (artigos, conjunções, pronomes e
 * preposições) que não fazem sentido como cartão de descoberta. Eles
 * continuam pesquisáveis; só não ocupam a grade de "carregar mais".
 */
const FREQUENT_FUNCTION_CODES = new Set([
  'G3588',
  'H0853',
  'G2532',
  'H5921',
  'G0846',
  'H0413',
  'H0834',
  'H3605',
  'H3808',
  'H3588',
  'G4771',
  'G1161',
  'G1722',
  'G1519',
  'G1537',
  'G4314',
  'G3754',
  'G3739',
  'G3778',
  'G1473',
  'G1520',
  'H0430',
]);

const SELECT_FIELDS =
  'strong_number,language,original_word,transliteration,definition_pt,definition_pt_status,occurrences_count';

export function firstDefinitionSense(definition: string): string {
  const first = definition
    .split(';')
    .map((part) => part.trim())
    .find(Boolean);
  return first ?? definition.trim();
}

function mapRow(row: StrongEntryRow): DiscoverWord | null {
  const definitionPt = row.definition_pt?.trim();
  if (!definitionPt) return null;
  return {
    code: row.strong_number.toUpperCase(),
    language: row.language,
    originalWord: row.original_word,
    transliteration: row.transliteration?.trim() ?? '',
    shortDefinitionPt: firstDefinitionSense(definitionPt),
    definitionPt,
    definitionPtStatus: row.definition_pt_status,
    occurrencesCount: row.occurrences_count,
  };
}

async function fetchStrongRows(
  params: Record<string, string>,
): Promise<StrongEntryRow[]> {
  const config = getPublicSupabaseConfig();
  if (!config) {
    throw new Error('Supabase não configurado neste ambiente.');
  }

  const search = new URLSearchParams({ select: SELECT_FIELDS, ...params });
  const response = await fetch(
    `${config.url}/rest/v1/strong_entries?${search.toString()}`,
    {
      headers: {
        apikey: config.anonKey,
        Authorization: `Bearer ${config.anonKey}`,
      },
    },
  );

  if (!response.ok) {
    throw new Error(`A base Strong respondeu HTTP ${response.status}.`);
  }

  const payload = (await response.json()) as unknown;
  return Array.isArray(payload) ? (payload as StrongEntryRow[]) : [];
}

/** Busca os códigos da vitrine preservando a ordem editorial definida. */
export async function fetchFeaturedDiscoverWords(): Promise<DiscoverWord[]> {
  const codes = [...new Set(DISCOVER_FEATURED_CODES)];
  const rows = await fetchStrongRows({
    strong_number: `in.(${codes.join(',')})`,
    definition_pt: 'not.is.null',
  });
  const byCode = new Map(
    rows
      .map(mapRow)
      .filter((word): word is DiscoverWord => word !== null)
      .map((word) => [word.code, word]),
  );
  return codes
    .map((code) => byCode.get(code))
    .filter((word): word is DiscoverWord => word !== undefined);
}

export interface FrequentDiscoverPage {
  words: DiscoverWord[];
  nextOffset: number;
  hasMore: boolean;
}

/**
 * Página de palavras frequentes para o botão "Carregar mais" da aba
 * Original. A consulta ordena por ocorrências reais e filtra no cliente
 * os códigos funcionais e os que já estão na grade.
 */
export async function fetchFrequentDiscoverWords(
  offset: number,
  excludeCodes: ReadonlySet<string>,
  pageSize = 18,
): Promise<FrequentDiscoverPage> {
  const fetchSize = Math.max(pageSize * 4, 72);
  const rows = await fetchStrongRows({
    definition_pt: 'not.is.null',
    occurrences_count: 'gt.0',
    order: 'occurrences_count.desc,strong_number.asc',
    limit: String(fetchSize),
    offset: String(offset),
  });

  const words = rows
    .map(mapRow)
    .filter((word): word is DiscoverWord => word !== null)
    .filter(
      (word) =>
        !excludeCodes.has(word.code) && !FREQUENT_FUNCTION_CODES.has(word.code),
    )
    .slice(0, pageSize);

  return {
    words,
    nextOffset: offset + rows.length,
    hasMore: rows.length === fetchSize,
  };
}

function normalizeForRank(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .trim();
}

function mapSearchEntry(entry: StrongLexicalEntry): DiscoverWord | null {
  if (entry.isDemonstrativeSample || !entry.definition.trim()) return null;
  return {
    code: entry.code,
    language: entry.area === 'grego' ? 'greek' : 'hebrew',
    originalWord: entry.originalWord,
    transliteration: entry.transliteration,
    // Sem status PT, a RPC devolve o inglês original de Strong. O cartão
    // não apresenta esse texto como tradução: mostra a ausência de forma
    // honesta e a ficha completa continua acessível pelo toque.
    shortDefinitionPt: entry.definitionPtStatus
      ? firstDefinitionSense(entry.definition)
      : 'Definição em português ainda não disponível nesta base.',
    definitionPt: entry.definitionPtStatus ? entry.definition : '',
    definitionPtStatus: entry.definitionPtStatus ?? null,
    occurrencesCount: null,
  };
}

function rankSearchWord(word: DiscoverWord, query: string): number {
  const normalizedQuery = normalizeForRank(query);
  const parsed = parseStrongCode(query);
  if (parsed && word.code === parsed.code) return 0;
  if (normalizeForRank(word.transliteration) === normalizedQuery) return 1;
  if (word.originalWord === query.trim()) return 2;
  if (normalizeForRank(word.transliteration).startsWith(normalizedQuery)) return 3;
  if (normalizeForRank(word.shortDefinitionPt).startsWith(normalizedQuery)) return 4;
  if (normalizeForRank(word.definitionPt).includes(normalizedQuery)) return 5;
  return 6;
}

/**
 * Busca no acervo Strong pelos dois idiomas. As RPCs existentes já
 * procuram por código, escrita original, transliteração sem acento e
 * significado em português; aqui os resultados são unidos e ordenados
 * colocando correspondências exatas primeiro.
 */
export async function searchDiscoverWords(
  query: string,
  limit = 12,
  signal?: AbortSignal,
): Promise<DiscoverWord[]> {
  const term = query.trim();
  if (!term) return [];

  const parsed = parseStrongCode(term);
  const areas = parsed
    ? [parsed.area]
    : (['hebraico', 'grego'] as const);

  const settled = await Promise.allSettled(
    areas.map((area) =>
      searchStrongEntriesFromSupabase(area, term, 'all', limit, signal),
    ),
  );

  const fulfilled = settled.filter(
    (
      result,
    ): result is PromiseFulfilledResult<{
      entries: StrongLexicalEntry[];
      totalCount: number;
    }> => result.status === 'fulfilled',
  );

  if (fulfilled.length === 0) {
    const firstError = settled.find(
      (result): result is PromiseRejectedResult => result.status === 'rejected',
    );
    throw firstError?.reason instanceof Error
      ? firstError.reason
      : new Error('Não foi possível consultar a base Strong.');
  }

  const unique = new Map<string, DiscoverWord>();
  for (const result of fulfilled) {
    for (const entry of result.value.entries) {
      const word = mapSearchEntry(entry);
      if (word && !unique.has(word.code)) unique.set(word.code, word);
    }
  }

  return [...unique.values()]
    .sort(
      (a, b) =>
        rankSearchWord(a, term) - rankSearchWord(b, term) ||
        a.code.localeCompare(b.code),
    )
    .slice(0, limit);
}
