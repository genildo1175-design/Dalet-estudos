/**
 * Descoberta de uma passagem: tudo o que está relacionado ao
 * livro/capítulo/versículo tocado, só com as bases reais do Dalet:
 * - texto ARC do versículo e tamanho do capítulo (biblicalTextService);
 * - palavras-chave do capítulo no original, contadas dos tokens do
 *   interlinear (interlinear_words) e traduzidas pela base Strong PT
 *   (strong_entries.definition_pt, selo PT · IA);
 * - passagens relacionadas (referências cruzadas reais, OpenBible).
 * A ficha do livro (autor/época/tema) vive em data/bookIntroductions.
 * Sem rede/base, cada seção volta vazia e a tela mostra o estado
 * honesto — nada é inventado.
 */
import { getBiblicalTextService } from './biblicalTextService';
import {
  fetchCrossReferencesForVerse,
  type CrossReferenceItem,
} from './crossReferencesService';

export interface ChapterKeyword {
  code: string;
  originalWord: string;
  transliteration: string;
  /** Primeiro sentido da definição Strong em português. */
  shortDefinitionPt: string;
  definitionPtStatus: string | null;
  /** Vezes que a palavra aparece neste capítulo (interlinear). */
  chapterCount: number;
  /** Ocorrências em toda a Bíblia (refresh da Fase 2). */
  totalOccurrences: number;
}

export interface PassageDiscovery {
  verseText: string | null;
  chapterVerseCount: number | null;
  keywords: ChapterKeyword[];
  crossReferences: CrossReferenceItem[];
  crossReferencesTotal: number;
}

/** Códigos funcionais que não são palavra-chave (artigo, conjunção...). */
const FUNCTION_CODES = new Set([
  'G3588', 'H0853', 'G2532', 'H5921', 'G0846', 'H0413', 'H0834',
  'H3605', 'H3808', 'H3588', 'G4771', 'G1161', 'G1722', 'G1519',
  'G1537', 'G4314', 'G3754', 'G3739', 'G3778', 'G1473', 'G1520',
  'H0595', 'H1931', 'H1961', 'G1510', 'H0559',
]);

function readSupabaseConfig(): { url: string; anonKey: string } | null {
  const env = (import.meta as { env?: Record<string, string | undefined> }).env;
  const url = env?.VITE_SUPABASE_URL?.trim();
  const anonKey = env?.VITE_SUPABASE_ANON_KEY?.trim();
  if (!url || !anonKey) return null;
  return { url: url.replace(/\/+$/, ''), anonKey };
}

function headers(config: { anonKey: string }) {
  return {
    apikey: config.anonKey,
    Authorization: `Bearer ${config.anonKey}`,
  };
}

/**
 * Palavras de conteúdo mais repetidas do capítulo, contadas token a
 * token no interlinear. Capítulo grande (ex.: Salmo 119) tem milhares
 * de tokens: limit generoso e agregação no cliente.
 */
async function fetchChapterKeywords(
  bookId: string,
  chapter: number,
  limit = 8,
): Promise<ChapterKeyword[]> {
  const config = readSupabaseConfig();
  if (!config) return [];
  const params = new URLSearchParams({
    select: 'strong_number,original_word,transliteration',
    book_id: `eq.${bookId}`,
    chapter: `eq.${chapter}`,
    strong_number: 'not.is.null',
    limit: '6000',
  });
  const res = await fetch(
    `${config.url}/rest/v1/interlinear_words?${params.toString()}`,
    { headers: headers(config) },
  );
  if (!res.ok) return [];
  const rows = (await res.json()) as Array<{
    strong_number: string | null;
    original_word: string;
    transliteration: string | null;
  }>;

  const byCode = new Map<
    string,
    { count: number; originalWord: string; transliteration: string }
  >();
  for (const row of rows) {
    const code = (row.strong_number ?? '').trim().toUpperCase();
    if (!code || FUNCTION_CODES.has(code)) continue;
    const entry = byCode.get(code);
    if (entry) entry.count += 1;
    else {
      byCode.set(code, {
        count: 1,
        originalWord: row.original_word,
        transliteration: row.transliteration?.trim() ?? '',
      });
    }
  }
  const top = [...byCode.entries()]
    .sort((a, b) => b[1].count - a[1].count)
    .slice(0, limit * 2);
  if (top.length === 0) return [];

  const entryParams = new URLSearchParams({
    select:
      'strong_number,original_word,transliteration,definition_pt,definition_pt_status,occurrences_count',
    strong_number: `in.(${top.map(([code]) => code).join(',')})`,
  });
  const entryRes = await fetch(
    `${config.url}/rest/v1/strong_entries?${entryParams.toString()}`,
    { headers: headers(config) },
  );
  if (!entryRes.ok) return [];
  const entries = (await entryRes.json()) as Array<{
    strong_number: string;
    original_word: string;
    transliteration: string | null;
    definition_pt: string | null;
    definition_pt_status: string | null;
    occurrences_count: number | null;
  }>;
  const entryByCode = new Map(
    entries.map((e) => [e.strong_number.toUpperCase(), e]),
  );

  const keywords: ChapterKeyword[] = [];
  for (const [code, info] of top) {
    const entry = entryByCode.get(code);
    const definitionPt = entry?.definition_pt?.trim();
    if (!entry || !definitionPt) continue;
    keywords.push({
      code,
      originalWord: entry.original_word || info.originalWord,
      transliteration: entry.transliteration?.trim() || info.transliteration,
      shortDefinitionPt:
        definitionPt.split(';').map((p) => p.trim()).find(Boolean) ??
        definitionPt,
      definitionPtStatus: entry.definition_pt_status,
      chapterCount: info.count,
      totalOccurrences: entry.occurrences_count ?? 0,
    });
    if (keywords.length >= limit) break;
  }
  return keywords;
}

export async function fetchPassageDiscovery(
  bookId: string,
  chapter: number,
  verse: number,
): Promise<PassageDiscovery> {
  const service = getBiblicalTextService();
  const [verseResult, chapterResult, keywords, crossRefs] =
    await Promise.allSettled([
      service.getVerse(bookId, chapter, verse, 'ARC'),
      service.getChapterVerses(bookId, chapter, 'ARC'),
      fetchChapterKeywords(bookId, chapter),
      fetchCrossReferencesForVerse(bookId, chapter, verse, 8, 0),
    ]);

  return {
    verseText:
      verseResult.status === 'fulfilled' && verseResult.value
        ? verseResult.value.text
        : null,
    chapterVerseCount:
      chapterResult.status === 'fulfilled'
        ? chapterResult.value.verses.length || null
        : null,
    keywords: keywords.status === 'fulfilled' ? keywords.value : [],
    crossReferences:
      crossRefs.status === 'fulfilled' ? crossRefs.value.items : [],
    crossReferencesTotal:
      crossRefs.status === 'fulfilled' ? crossRefs.value.totalCount : 0,
  };
}
