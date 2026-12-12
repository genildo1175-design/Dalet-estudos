/**
 * Referências cruzadas reais (base dalet_cross_references no Supabase).
 *
 * Fonte dos dados: OpenBible.info — Bible Cross References
 * (https://www.openbible.info/labs/cross-references/), licença
 * CC BY 4.0; dados principalmente do Treasury of Scripture Knowledge
 * (domínio público), com votos de relevância da comunidade OpenBible.
 * A atribuição abaixo é exibida nas telas que usam a base (exigência
 * da licença CC BY).
 */

export const CROSS_REFERENCES_ATTRIBUTION =
  'Referências cruzadas: OpenBible.info (CC BY 4.0) — base clássica do Treasury of Scripture Knowledge, ordenadas pelos votos da comunidade.';

export interface CrossReferenceItem {
  bookId: string;
  bookName: string;
  bookAbbr: string;
  testament: 'AT' | 'NT';
  chapter: number;
  verseStart: number;
  verseEnd: number;
  chapterEnd: number;
  bookEndId: string;
  /** Rótulo curto, ex.: "Jo 1:1–3". */
  reference: string;
  votes: number;
  /** Texto ARC do primeiro versículo de destino (pode vir vazio). */
  text: string;
}

export interface CrossReferencesResult {
  items: CrossReferenceItem[];
  totalCount: number;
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

export function isCrossReferencesConfigured(): boolean {
  return readSupabaseConfig() !== null;
}

/**
 * Referências cruzadas DE um versículo, mais relevantes (votos)
 * primeiro. Lança erro em falha de rede/HTTP para a tela mostrar o
 * estado honesto com "Tentar de novo" — nunca inventa referência.
 */
export async function fetchCrossReferencesForVerse(
  bookId: string,
  chapter: number,
  verse: number,
  limit = 20,
  offset = 0,
): Promise<CrossReferencesResult> {
  const config = readSupabaseConfig();
  if (!config) {
    throw new Error('Supabase não configurado neste ambiente.');
  }
  const res = await fetch(
    `${config.url}/rest/v1/rpc/dalet_cross_references_for_verse`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        apikey: config.anonKey,
        Authorization: `Bearer ${config.anonKey}`,
      },
      body: JSON.stringify({
        p_book_id: bookId,
        p_chapter: chapter,
        p_verse: verse,
        p_limit: limit,
        p_offset: offset,
        p_min_votes: 0,
      }),
    },
  );
  if (!res.ok) {
    throw new Error(`HTTP ${res.status}`);
  }
  const data = (await res.json()) as {
    items?: CrossReferenceItem[];
    total_count?: number;
  } | null;
  const items = Array.isArray(data?.items) ? data.items : [];
  return {
    items,
    totalCount:
      typeof data?.total_count === 'number' ? data.total_count : items.length,
  };
}
