/**
 * Faixa interlinear do Leitor (botão do original א/α, 13 dez 2026,
 * pedido de Genildo): embaixo de cada versículo, as palavras do
 * original na ordem original — hebraico no AT, grego no NT — com
 * transliteração (como se fala) e significado em português.
 *
 * Dados reais do Supabase, capítulo inteiro numa carga só:
 * - tokens de `interlinear_words` (443.061; MorphHB/WLC e
 *   MorphGNT/SBLGNT) via getChapter do interlinearProvider;
 * - significado em português do verbete Strong
 *   (`strong_entries.definition_pt`, primeiro sentido), buscado em
 *   lotes pelos códigos que aparecem no capítulo.
 *
 * Limite honesto (Fase 2b): o português é o significado do verbete,
 * não a glosa exata da palavra neste versículo — a tradução PT por
 * palavra alinhada ainda não existe na base. Token sem Strong ou
 * verbete sem definição PT fica sem significado, nunca inventado.
 *
 * Cache em memória por capítulo (últimos capítulos lidos), para
 * ligar/desligar e voltar ao capítulo sem nova consulta.
 */
import { createInterlinearProvider } from '../interlinear/interlinearProvider';
import type { InterlinearWordToken } from '../data/interlinearData';
import { firstDefinitionSense } from './discoverService';
import { getPublicSupabaseConfig } from './supabaseClient';

export type ReaderInterlinearStatus =
  | 'ready'
  | 'empty'
  | 'not_configured'
  | 'error';

export interface ReaderInterlinearChapter {
  status: ReaderInterlinearStatus;
  tokensByVerse: Map<number, InterlinearWordToken[]>;
  /** Código Strong (maiúsculas) → primeiro sentido em português. */
  meaningByCode: Map<string, string>;
  notice: string;
}

const CACHE_LIMIT = 8;
const cache = new Map<string, Promise<ReaderInterlinearChapter>>();

async function fetchMeaningsPt(
  codes: string[],
): Promise<Map<string, string>> {
  const meaningByCode = new Map<string, string>();
  const config = getPublicSupabaseConfig();
  if (!config || codes.length === 0) return meaningByCode;
  // Lotes para a URL não estourar em capítulo longo (Salmo 119 tem
  // centenas de códigos distintos).
  const CHUNK = 120;
  for (let i = 0; i < codes.length; i += CHUNK) {
    const chunk = codes.slice(i, i + CHUNK);
    const params = new URLSearchParams({
      select: 'strong_number,definition_pt',
      strong_number: `in.(${chunk.join(',')})`,
      limit: String(CHUNK),
    });
    try {
      const res = await fetch(
        `${config.url}/rest/v1/strong_entries?${params.toString()}`,
        {
          headers: {
            apikey: config.anonKey,
            Authorization: `Bearer ${config.anonKey}`,
          },
        },
      );
      if (!res.ok) continue;
      const rows = (await res.json()) as Array<{
        strong_number: string;
        definition_pt: string | null;
      }>;
      for (const row of rows) {
        const definitionPt = row.definition_pt?.trim();
        if (!definitionPt) continue;
        meaningByCode.set(
          row.strong_number.toUpperCase(),
          firstDefinitionSense(definitionPt),
        );
      }
    } catch {
      // Sem os significados o original continua; nada é inventado.
    }
  }
  return meaningByCode;
}

async function loadChapter(
  bookId: string,
  chapter: number,
): Promise<ReaderInterlinearChapter> {
  const provider = createInterlinearProvider();
  const result = await provider.getChapter(bookId, chapter);
  if (result.status !== 'ready') {
    return {
      status: result.status,
      tokensByVerse: new Map(),
      meaningByCode: new Map(),
      notice: result.notice,
    };
  }
  if (result.tokensByVerse.size === 0) {
    return {
      status: 'empty',
      tokensByVerse: result.tokensByVerse,
      meaningByCode: new Map(),
      notice:
        result.notice ||
        'Nenhum token interlinear encontrado para este capítulo na base.',
    };
  }
  const codes = new Set<string>();
  for (const tokens of result.tokensByVerse.values()) {
    for (const token of tokens) {
      if (token.strongCode) codes.add(token.strongCode.toUpperCase());
    }
  }
  const meaningByCode = await fetchMeaningsPt([...codes]);
  return {
    status: 'ready',
    tokensByVerse: result.tokensByVerse,
    meaningByCode,
    notice: '',
  };
}

export function fetchReaderInterlinearChapter(
  bookId: string,
  chapter: number,
): Promise<ReaderInterlinearChapter> {
  const key = `${bookId}:${chapter}`;
  const cached = cache.get(key);
  if (cached) {
    // Recência: capítulo relido não é o primeiro a sair do cache.
    cache.delete(key);
    cache.set(key, cached);
    return cached;
  }
  const promise = loadChapter(bookId, chapter).then((result) => {
    // Erro não fica no cache: religar o botão tenta de novo.
    if (result.status === 'error' || result.status === 'not_configured') {
      cache.delete(key);
    }
    return result;
  });
  cache.set(key, promise);
  while (cache.size > CACHE_LIMIT) {
    const oldest = cache.keys().next().value;
    if (oldest === undefined) break;
    cache.delete(oldest);
  }
  return promise;
}
