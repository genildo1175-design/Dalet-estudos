import {
  DEFAULT_SEARCH_FILTERS,
  executeAdvancedSearch,
  type AdvancedSearchResultItem,
} from './advancedSearchService';
import { createInterlinearProvider } from '../interlinear/interlinearProvider';
import {
  fetchStrongEntryFromSupabase,
  type StrongLexicalEntry,
} from './strongLexiconService';

/**
 * Estudo da palavra clicada no Leitor + ocorrências dos Strong do
 * versículo. Tudo com dados reais do Supabase, reutilizando o que já
 * existe: RPC dalet_concordance_search (via executeAdvancedSearch, como
 * a Pesquisa Avançada), interlinear_words (via interlinearProvider) e
 * strong_entries. Nada é inventado: sem base, o retorno é vazio com
 * mensagem honesta.
 */

export interface VerseStrongOccurrence {
  code: string;
  originalWord: string;
  transliteration: string;
  /** Total de ocorrências do Strong em toda a Bíblia (occurrences_count). */
  count: number;
  /** Primeiras referências (até 3), para ir direto ao versículo. */
  samples: AdvancedSearchResultItem[];
}

interface SupabaseEnvConfig {
  url: string;
  anonKey: string;
}

function readSupabaseConfig(): SupabaseEnvConfig | null {
  const env = (import.meta as { env?: Record<string, string | undefined> }).env;
  const url = env?.VITE_SUPABASE_URL?.trim();
  const anonKey = env?.VITE_SUPABASE_ANON_KEY?.trim();
  if (!url || !anonKey) return null;
  return { url: url.replace(/\/+$/, ''), anonKey };
}

function wordPayload(query: string, tool: 'palavra' | 'numero-strong', page: number, pageSize: number) {
  return {
    query,
    tool,
    filters: { ...DEFAULT_SEARCH_FILTERS, exactMatch: true },
    page,
    pageSize,
  };
}

/** Ocorrências de uma palavra em português em toda a Bíblia (exact_word). */
export async function searchWordOccurrences(
  word: string,
  page = 1,
  pageSize = 10,
) {
  return executeAdvancedSearch(wordPayload(word, 'palavra', page, pageSize));
}

/** Ocorrências de um código Strong em toda a Bíblia. */
export async function searchStrongOccurrences(
  code: string,
  page = 1,
  pageSize = 10,
) {
  return executeAdvancedSearch(wordPayload(code, 'numero-strong', page, pageSize));
}

/**
 * Contagem de ocorrências por código Strong, lida direto de
 * strong_entries.occurrences_count (preenchido pelo refresh da Fase 2).
 * É isso que a ficha do Dicionário ainda não usa — aqui a contagem vem
 * da tabela, não da ficha.
 */
export async function fetchStrongOccurrenceCounts(
  codes: string[],
): Promise<Record<string, number>> {
  const config = readSupabaseConfig();
  const out: Record<string, number> = {};
  if (!config || codes.length === 0) return out;
  const unique = [...new Set(codes.map((c) => c.toUpperCase()))];
  try {
    // A coluna é strong_number (a RPC do léxico a expõe como `code`,
    // mas a tabela não tem coluna `code` — verificado ao vivo).
    const params = new URLSearchParams({
      select: 'strong_number,occurrences_count',
      strong_number: `in.(${unique.join(',')})`,
    });
    const res = await fetch(
      `${config.url}/rest/v1/strong_entries?${params.toString()}`,
      {
        headers: {
          apikey: config.anonKey,
          Authorization: `Bearer ${config.anonKey}`,
        },
      },
    );
    if (!res.ok) return out;
    const rows = (await res.json()) as {
      strong_number: string;
      occurrences_count: number | null;
    }[];
    for (const row of rows) {
      out[String(row.strong_number).toUpperCase()] = row.occurrences_count ?? 0;
    }
    return out;
  } catch {
    return out;
  }
}

export interface VerseTokenStrong {
  code: string;
  originalWord: string;
  transliteration: string;
  lexicalMeaning: string;
}

/**
 * Strong de um versículo: tokens do interlinear + contagem de
 * ocorrências de cada código em toda a Bíblia + até 3 referências de
 * amostra por código. Sem token interlinear, retorna lista vazia.
 */
export async function fetchVerseStrongOccurrences(
  bookId: string,
  chapter: number,
  verse: number,
): Promise<{ tokens: VerseTokenStrong[]; occurrences: VerseStrongOccurrence[] }> {
  const provider = createInterlinearProvider();
  const result = await provider.getVerse({ bookId, chapter, verse });
  const byCode = new Map<string, VerseTokenStrong>();
  for (const token of result.tokens) {
    const code = (token.strongCode ?? '').trim().toUpperCase();
    if (!code) continue;
    if (!byCode.has(code)) {
      byCode.set(code, {
        code,
        originalWord: token.originalWord,
        transliteration: token.transliteration ?? '',
        lexicalMeaning: token.lexicalMeaning ?? '',
      });
    }
  }
  const tokens = [...byCode.values()];
  if (tokens.length === 0) return { tokens, occurrences: [] };

  const counts = await fetchStrongOccurrenceCounts(tokens.map((t) => t.code));
  const samples = await Promise.all(
    tokens.map(async (token) => {
      try {
        const res = await searchStrongOccurrences(token.code, 1, 3);
        return res.status === 'ready' ? res.items : [];
      } catch {
        return [] as AdvancedSearchResultItem[];
      }
    }),
  );
  const occurrences: VerseStrongOccurrence[] = tokens.map((token, idx) => ({
    code: token.code,
    originalWord: token.originalWord,
    transliteration: token.transliteration,
    count: counts[token.code] ?? 0,
    samples: samples[idx] ?? [],
  }));
  return { tokens, occurrences };
}

/** Ficha de um verbete Strong (palavra original, transliteração, definição). */
export async function fetchStrongEntry(
  code: string,
): Promise<StrongLexicalEntry | null> {
  try {
    return await fetchStrongEntryFromSupabase(code);
  } catch {
    return null;
  }
}
