/**
 * Fundamentação da IA nas bases reais do Dalet (Fase 7) — servidor.
 *
 * Antes de chamar o provedor, o servidor consulta as bases que já
 * existem e monta um contexto curto e verificável:
 * - texto bíblico ARC e CVC (verses / verses_cvc) da referência;
 * - interlinear do versículo (interlinear_words: original,
 *   transliteração, morfologia, Strong);
 * - verbetes Strong em português (strong_entries.definition_pt,
 *   tradução por IA não revisada — rotulada como tal);
 * - referências cruzadas (dalet_cross_references_for_verse,
 *   OpenBible.info CC BY 4.0);
 * - comentários clássicos em domínio público já publicados no app
 *   (classicCommentary.ts), com crédito do autor;
 * - para pergunta sem referência, concordância textual real
 *   (dalet_concordance_search) pelos termos da pergunta.
 *
 * Nada é inventado: base que não alcança entra como aviso honesto
 * no contexto, e a IA é instruída a dizer isso na resposta.
 * Leitura com a chave anon pública (só leitura, RLS) — a mesma que
 * já vai no app; nenhuma chave secreta aqui.
 */
import { BIBLICAL_BOOKS, type BiblicalBook } from '../../src/dalet/core/biblicalBooks.ts';
import {
  classicCommentariesFor,
  classicCommentariesForChapter,
  CLASSIC_COMMENTARY_SEAL,
} from '../../src/dalet/data/classicCommentary.ts';
import {
  matchAssistantMedia,
  type AssistantMediaItem,
} from '../../src/dalet/data/assistantMedia.ts';

export type { AssistantMediaItem };

/** Comentário clássico realmente consultado, para a tela exibir. */
export interface GroundedCommentary {
  authorName: string;
  authorYears: string;
  credit: string;
  seal: string;
  bookId: string;
  bookName: string;
  chapter: number;
  verseStart: number;
  verseEnd: number;
  label: string;
  excerpt: string;
}

/** Verbete Strong realmente consultado, para a tela exibir. */
export interface GroundedOriginalWord {
  code: string;
  original: string;
  transliteration: string;
  language: 'hebraico' | 'grego';
  definitionPt: string;
  occurrences: number | null;
}

export interface GroundedContext {
  /** Texto pronto para o prompt, com fontes rotuladas. */
  text: string;
  /** Fontes realmente consultadas, para a tela exibir. */
  sources: { sourceName: string; scopeOrEntry: string; status: string }[];
  /** Referências reais encontradas (para conferência/clique). */
  references: {
    bookId: string;
    bookName: string;
    chapter: number;
    verse: number;
    label: string;
  }[];
  /** true quando alguma base real respondeu com conteúdo. */
  hasGrounding: boolean;
  /** Comentários clássicos consultados (seção "Nos comentários clássicos"). */
  commentaries: GroundedCommentary[];
  /** Verbetes no original consultados (seção "No original"). */
  originalWords: GroundedOriginalWord[];
  /** Imagens/mapas curados ligados ao tema (seção "Imagem e mapa"). */
  media: AssistantMediaItem[];
}

interface SupabaseConfig {
  url: string;
  anonKey: string;
}

function readSupabaseConfig(): SupabaseConfig | null {
  const url = (process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL)?.trim();
  const anonKey = (
    process.env.SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_ANON_KEY
  )?.trim();
  if (!url || !anonKey) return null;
  return { url: url.replace(/\/+$/, ''), anonKey };
}

async function supabaseFetch<T>(
  config: SupabaseConfig,
  path: string,
  init?: { method?: string; body?: unknown },
): Promise<T | null> {
  try {
    const res = await fetch(`${config.url}/rest/v1/${path}`, {
      method: init?.method ?? 'GET',
      headers: {
        apikey: config.anonKey,
        Authorization: `Bearer ${config.anonKey}`,
        ...(init?.body ? { 'Content-Type': 'application/json' } : {}),
      },
      body: init?.body ? JSON.stringify(init.body) : undefined,
      signal: AbortSignal.timeout(8_000),
    });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

function normalize(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

export interface ParsedReference {
  book: BiblicalBook;
  chapter: number;
  verse: number | null;
}

/**
 * Acha "Livro capítulo[:versículo]" em qualquer ponto do texto
 * ("o que significa Romanos 8:28?", "Jo 3:16"). Nome completo ou
 * abreviação dos 66 livros; "Jo" é João e "Jó" é Jó (acento decide
 * na primeira passada, como no parser do app).
 */
export function findReferenceInText(text: string): ParsedReference | null {
  const raw = text.trim();
  if (!raw) return null;
  const sorted = [...BIBLICAL_BOOKS].sort(
    (a, b) => b.name.length - a.name.length,
  );
  const passes: ((book: BiblicalBook) => string[])[] = [
    (book) => [book.name.toLowerCase(), book.abbr.toLowerCase()],
    (book) => [normalize(book.name), normalize(book.abbr)],
  ];
  for (const [passIndex, candidatesOf] of passes.entries()) {
    const haystack = passIndex === 0 ? raw.toLowerCase() : normalize(raw);
    // A referência que aparece primeiro no texto é a que vale
    // ("Jó 1:1 e João 1:1" é Jó), não a primeira do catálogo.
    let best: { index: number; length: number; ref: ParsedReference } | null =
      null;
    for (const book of sorted) {
      for (const candidate of candidatesOf(book)) {
        const escaped = candidate.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const regex = new RegExp(
          `(?:^|[\\s"“'(])${escaped}\\s+(\\d{1,3})(?::(\\d{1,3}))?`,
        );
        const match = haystack.match(regex);
        if (!match || match.index === undefined) continue;
        const chapter = Math.min(
          Math.max(1, Number(match[1]) || 1),
          book.chapters,
        );
        const verse = match[2] ? Math.max(1, Number(match[2]) || 1) : null;
        const candidateRef = { book, chapter, verse };
        if (
          !best ||
          match.index < best.index ||
          (match.index === best.index && candidate.length > best.length)
        ) {
          best = { index: match.index, length: candidate.length, ref: candidateRef };
        }
      }
    }
    if (best) return best.ref;
  }
  return null;
}

function cvcBookName(book: BiblicalBook): string {
  if (book.id === 'can') return 'canticos';
  if (book.id === 'lam') return 'lamentacoes de jeremias';
  return normalize(book.name);
}

function clip(text: string, max: number): string {
  const clean = text.replace(/\s+/g, ' ').trim();
  return clean.length <= max ? clean : `${clean.slice(0, max - 1)}…`;
}

interface VerseRow {
  verse: number;
  text: string;
}

async function fetchVerseContext(
  config: SupabaseConfig,
  ref: ParsedReference,
): Promise<{ lines: string[]; found: boolean }> {
  const lines: string[] = [];
  const verse = ref.verse ?? 1;
  const from = Math.max(1, verse - 2);
  const to = verse + 2;

  const arcParams = new URLSearchParams({
    select: 'verse,text',
    book: `eq.${ref.book.name}`,
    chapter: `eq.${ref.chapter}`,
    version: 'eq.ARC',
    verse: `gte.${from}`,
    order: 'verse.asc',
    limit: '5',
  });
  // PostgREST: dois filtros na mesma coluna precisam de and=().
  arcParams.delete('verse');
  arcParams.set('and', `(verse.gte.${from},verse.lte.${to})`);
  const arc = await supabaseFetch<VerseRow[]>(
    config,
    `verses?${arcParams.toString()}`,
  );
  if (arc && arc.length > 0) {
    lines.push(
      `Texto ARC (Almeida Revista e Corrigida) — ${ref.book.name} ${ref.chapter}:`,
      ...arc.map(
        (row) =>
          `  ${ref.book.abbr} ${ref.chapter}:${row.verse} — ${clip(row.text, 400)}`,
      ),
    );
  }

  const cvcParams = new URLSearchParams({
    select: 'verse,text',
    book: `eq.${cvcBookName(ref.book)}`,
    chapter: `eq.${ref.chapter}`,
    and: `(verse.gte.${from},verse.lte.${to})`,
    order: 'verse.asc',
    limit: '5',
  });
  const cvc = await supabaseFetch<VerseRow[]>(
    config,
    `verses_cvc?${cvcParams.toString()}`,
  );
  const cvcTarget = cvc?.find((row) => row.verse === verse);
  if (cvcTarget) {
    lines.push(
      `Texto CVC — ${ref.book.abbr} ${ref.chapter}:${verse} — ${clip(cvcTarget.text, 400)}`,
    );
  }

  return { lines, found: lines.length > 0 };
}

interface InterlinearRow {
  token_order: number;
  original_word: string;
  transliteration: string | null;
  strong_number: string | null;
  morphology: string | null;
  morphology_code: string | null;
  part_of_speech: string | null;
}

async function fetchInterlinear(
  config: SupabaseConfig,
  ref: ParsedReference,
): Promise<{ lines: string[]; strongCodes: string[] }> {
  if (ref.verse == null) return { lines: [], strongCodes: [] };
  const params = new URLSearchParams({
    select:
      'token_order,original_word,transliteration,strong_number,morphology,morphology_code,part_of_speech',
    book_id: `eq.${ref.book.id}`,
    chapter: `eq.${ref.chapter}`,
    verse: `eq.${ref.verse}`,
    order: 'token_order.asc',
    limit: '60',
  });
  const rows = await supabaseFetch<InterlinearRow[]>(
    config,
    `interlinear_words?${params.toString()}`,
  );
  if (!rows || rows.length === 0) return { lines: [], strongCodes: [] };
  const language = ref.book.testament === 'AT' ? 'hebraico' : 'grego';
  const tokens = rows.map((row) => {
    const parts = [
      row.original_word,
      row.transliteration ? `(${row.transliteration})` : '',
      row.strong_number ? `[${row.strong_number}]` : '',
      row.morphology_code || row.morphology
        ? `{${row.morphology_code || row.morphology}}`
        : '',
    ].filter(Boolean);
    return parts.join(' ');
  });
  return {
    lines: [
      `Interlinear (${language}, ordem original; tradução PT por palavra ainda não existe na base — Fase 2b) — ${ref.book.abbr} ${ref.chapter}:${ref.verse}:`,
      `  ${tokens.join(' · ')}`,
    ],
    strongCodes: [
      ...new Set(
        rows
          .map((row) => row.strong_number?.toUpperCase())
          .filter((code): code is string => Boolean(code)),
      ),
    ],
  };
}

interface StrongRow {
  strong_number: string;
  original_word: string | null;
  transliteration: string | null;
  definition_pt: string | null;
  definition_en: string | null;
  occurrences_count: number | null;
}

function strongRowToWord(row: StrongRow): GroundedOriginalWord | null {
  const definition = row.definition_pt?.trim() || row.definition_en?.trim();
  if (!definition || !row.strong_number) return null;
  return {
    code: row.strong_number.toUpperCase(),
    original: row.original_word ?? '',
    transliteration: row.transliteration ?? '',
    language: row.strong_number.toUpperCase().startsWith('G')
      ? 'grego'
      : 'hebraico',
    definitionPt: clip(definition, 420),
    occurrences: row.occurrences_count ?? null,
  };
}

function strongWordsToLines(words: GroundedOriginalWord[]): string[] {
  if (words.length === 0) return [];
  return [
    'Verbetes Strong no original (definição em português traduzida por IA, não revisada):',
    ...words.map(
      (word) =>
        `  ${word.code} ${word.original} (${word.transliteration})` +
        `${word.occurrences != null ? ` · ${word.occurrences} ocorrência(s)` : ''}` +
        ` — ${clip(word.definitionPt, 320)}`,
    ),
  ];
}

async function fetchStrongEntries(
  config: SupabaseConfig,
  codes: string[],
): Promise<GroundedOriginalWord[]> {
  const unique = [...new Set(codes.map((c) => c.toUpperCase()))].slice(0, 8);
  if (unique.length === 0) return [];
  const params = new URLSearchParams({
    select:
      'strong_number,original_word,transliteration,definition_pt,definition_en,occurrences_count',
    strong_number: `in.(${unique.join(',')})`,
    limit: '8',
  });
  const rows = await supabaseFetch<StrongRow[]>(
    config,
    `strong_entries?${params.toString()}`,
  );
  if (!rows) return [];
  // Ordem pedida (código explícito/interlinear primeiro), sem duplicar.
  const byCode = new Map(
    rows
      .map(strongRowToWord)
      .filter((word): word is GroundedOriginalWord => word !== null)
      .map((word) => [word.code, word]),
  );
  return unique
    .map((code) => byCode.get(code))
    .filter((word): word is GroundedOriginalWord => word !== undefined);
}

interface LexiconRpcItem {
  id: string;
  hebrewWord?: string;
  greekWord?: string;
  transliteration?: string;
  lexicalDefinitions?: string[];
  otOccurrencesCount?: number;
  ntOccurrencesCount?: number;
}

/**
 * Busca verbetes ligados aos termos da pergunta (ex.: "serafins" →
 * H8314, "éden" → H5731) nas RPCs do dicionário, modo português.
 * Só entra verbete cuja definição realmente contém o termo (ou o
 * singular dele) — nada de verbete solto fingindo ligação.
 */
async function fetchStrongByKeywords(
  config: SupabaseConfig,
  keywords: string[],
  excludeCodes: Set<string>,
): Promise<GroundedOriginalWord[]> {
  const found: GroundedOriginalWord[] = [];
  for (const keyword of keywords.slice(0, 2)) {
    // Singulares do português: serafins→serafim, corações→coração.
    const variants = [
      ...new Set([
        keyword,
        keyword.replace(/ns$/, 'm'),
        keyword.replace(/oes$/, 'ao'),
        keyword.replace(/s$/, ''),
      ]),
    ].filter((variant) => variant.length >= 4);
    for (const variant of variants) {
      for (const rpc of [
        'dalet_hebrew_lexicon_search',
        'dalet_greek_lexicon_search',
      ]) {
        const data = await supabaseFetch<{ items?: LexiconRpcItem[] }>(
          config,
          `rpc/${rpc}`,
          {
            method: 'POST',
            body: {
              p_term: variant,
              p_mode: 'portuguese',
              p_pos: null,
              p_limit: 4,
              p_offset: 0,
            },
          },
        );
        for (const item of data?.items ?? []) {
          const code = item.id?.toUpperCase();
          if (!code || excludeCodes.has(code)) continue;
          const definition = (item.lexicalDefinitions ?? [])
            .join(' ')
            .trim();
          if (!definition) continue;
          if (!normalize(definition).includes(variant)) continue;
          excludeCodes.add(code);
          found.push({
            code,
            original: item.hebrewWord ?? item.greekWord ?? '',
            transliteration: item.transliteration ?? '',
            language: code.startsWith('G') ? 'grego' : 'hebraico',
            definitionPt: clip(definition, 420),
            occurrences:
              item.otOccurrencesCount ?? item.ntOccurrencesCount ?? null,
          });
          if (found.length >= 3) return found;
        }
      }
      if (found.length > 0) break;
    }
  }
  return found;
}

interface CrossRefItem {
  reference: string;
  votes: number;
  text: string;
}

async function fetchCrossReferences(
  config: SupabaseConfig,
  ref: ParsedReference,
): Promise<string[]> {
  if (ref.verse == null) return [];
  const data = await supabaseFetch<{ items?: CrossRefItem[] }>(
    config,
    'rpc/dalet_cross_references_for_verse',
    {
      method: 'POST',
      body: {
        p_book_id: ref.book.id,
        p_chapter: ref.chapter,
        p_verse: ref.verse,
        p_limit: 6,
        p_offset: 0,
        p_min_votes: 0,
      },
    },
  );
  const items = data?.items ?? [];
  if (items.length === 0) return [];
  return [
    'Referências cruzadas mais votadas (OpenBible.info, CC BY 4.0):',
    ...items.map(
      (item) =>
        `  ${item.reference} (${item.votes} votos)${item.text ? ` — ${clip(item.text, 220)}` : ''}`,
    ),
  ];
}

/**
 * Comentários clássicos da base interna ligados à passagem: pelo
 * versículo em foco, pelo capítulo (quando a pergunta é do capítulo)
 * ou pelos versículos que a concordância achou para o tema. Só
 * entra o que a base realmente cobre — sem cobertura, lista vazia
 * e a tela não mostra a seção.
 */
function collectCommentaries(
  targets: { book: BiblicalBook; chapter: number; verse: number | null }[],
): GroundedCommentary[] {
  const collected: GroundedCommentary[] = [];
  const seen = new Set<string>();
  for (const target of targets) {
    const entries =
      target.verse != null
        ? classicCommentariesFor(target.book.id, target.chapter, target.verse)
        : classicCommentariesForChapter(target.book.id, target.chapter).flatMap(
            ({ author, sections }) =>
              sections[0] ? [{ author, section: sections[0] }] : [],
          );
    for (const { author, section } of entries) {
      const key = `${author.id}:${section.bookId}:${section.chapter}:${section.verseStart}-${section.verseEnd}`;
      if (seen.has(key)) continue;
      seen.add(key);
      collected.push({
        authorName: author.name,
        authorYears: author.years,
        credit: author.credit,
        seal: author.seal ?? CLASSIC_COMMENTARY_SEAL,
        bookId: target.book.id,
        bookName: target.book.name,
        chapter: section.chapter,
        verseStart: section.verseStart,
        verseEnd: section.verseEnd,
        label: `${target.book.abbr} ${section.chapter}:${section.verseStart}–${section.verseEnd}`,
        excerpt: clip(section.textPt, 900),
      });
      if (collected.length >= 4) return collected;
    }
    if (collected.length > 0) break;
  }
  return collected;
}

function commentaryToLines(commentaries: GroundedCommentary[]): string[] {
  if (commentaries.length === 0) return [];
  return [
    'Comentários clássicos em domínio público já publicados no Dalet ' +
      '(resumo/tradução nossa do original, não revisado). Ao usar o que ' +
      'um comentarista diz, mencione-o pelo nome, sem inventar citação:',
    // No máximo 3 autores no contexto: protege o limite gratuito.
    ...commentaries
      .slice(0, 3)
      .map(
        (item) =>
          `  ${item.authorName} (${item.authorYears}) sobre ${item.label}: ${clip(item.excerpt, 700)}`,
      ),
  ];
}

const STOP_WORDS = new Set([
  'sobre', 'quais', 'qual', 'como', 'entre', 'para', 'com', 'sem',
  'dos', 'das', 'nos', 'nas', 'uma', 'que', 'por', 'significa',
  'quer', 'dizer', 'biblia', 'versiculo', 'texto', 'palavra',
  'explique', 'explica', 'analise', 'investigue', 'compare',
  'resuma', 'estudo', 'deus', 'jesus', 'cristo', 'senhor',
]);

function questionKeywords(query: string): string[] {
  return [
    ...new Set(
      normalize(query)
        .replace(/[^a-z0-9\s]/g, ' ')
        .split(/\s+/)
        .filter((word) => word.length >= 4 && !STOP_WORDS.has(word)),
    ),
  ].slice(0, 3);
}

interface ConcordanceRow {
  book_id?: string;
  book_name?: string;
  chapter?: number;
  verse?: number;
  verse_text?: string;
  total_count?: number | null;
}

async function fetchConcordance(
  config: SupabaseConfig,
  query: string,
): Promise<{ lines: string[]; references: GroundedContext['references'] }> {
  const keywords = questionKeywords(query);
  const lines: string[] = [];
  const references: GroundedContext['references'] = [];
  for (const keyword of keywords.slice(0, 2)) {
    const rows = await supabaseFetch<ConcordanceRow[]>(
      config,
      'rpc/dalet_concordance_search',
      {
        method: 'POST',
        body: {
          p_term: keyword,
          p_match_mode: 'exact_word',
          p_testament: null,
          p_book_id: null,
          p_chapter: null,
          p_verse: null,
          p_original_script: null,
          p_strong_filter: null,
          p_sort_by: 'book_order',
          p_limit: 4,
          p_offset: 0,
        },
      },
    );
    if (!rows || rows.length === 0) continue;
    const total = rows[0].total_count;
    lines.push(
      `Concordância real da palavra "${keyword}" na ARC${typeof total === 'number' ? ` (${total} ocorrência(s))` : ''}, primeiros versículos:`,
    );
    for (const row of rows) {
      if (!row.book_name || row.chapter == null || row.verse == null) continue;
      lines.push(
        `  ${row.book_name} ${row.chapter}:${row.verse} — ${clip(row.verse_text ?? '', 260)}`,
      );
      const book = BIBLICAL_BOOKS.find((b) => b.id === row.book_id);
      if (book) {
        references.push({
          bookId: book.id,
          bookName: book.name,
          chapter: row.chapter,
          verse: row.verse,
          label: `${book.abbr} ${row.chapter}:${row.verse}`,
        });
      }
    }
  }
  return { lines, references };
}

export interface GroundingInput {
  query: string;
  reference: string;
  strongCode: string;
}

/**
 * Monta o contexto fundamentado. Nunca lança: base fora do ar vira
 * aviso honesto, e a resposta da IA tem que declarar o limite.
 */
export async function buildGroundedContext(
  input: GroundingInput,
): Promise<GroundedContext> {
  const sources: GroundedContext['sources'] = [];
  const references: GroundedContext['references'] = [];
  const blocks: string[] = [];
  const config = readSupabaseConfig();

  const ref =
    findReferenceInText(input.reference) ??
    findReferenceInText(input.query);
  const strongCodes = [
    ...new Set(
      `${input.strongCode} ${input.query}`
        .toUpperCase()
        .match(/\b[HG]\d{1,4}\b/g)
        ?.map((code) => code[0] + code.slice(1).padStart(4, '0')) ?? [],
    ),
  ];

  // Mídia curada é lista local conferida: não depende do Supabase.
  const media = matchAssistantMedia(input.query, input.reference);

  if (!config) {
    return {
      text:
        'BASES DO DALET: não configuradas neste ambiente do servidor. ' +
        'Declare na resposta que não foi possível consultar as bases ' +
        'reais e não invente versículos, códigos Strong nem citações.',
      sources: [
        {
          sourceName: 'Bases do Dalet',
          scopeOrEntry: 'Não configuradas no servidor',
          status: 'dados_insuficientes',
        },
      ],
      references,
      hasGrounding: false,
      commentaries: [],
      originalWords: [],
      media,
    };
  }

  if (ref) {
    const label = `${ref.book.name} ${ref.chapter}${ref.verse ? `:${ref.verse}` : ''}`;
    references.push({
      bookId: ref.book.id,
      bookName: ref.book.name,
      chapter: ref.chapter,
      verse: ref.verse ?? 1,
      label,
    });

    const [verseContext, interlinear, crossRefs] = await Promise.all([
      fetchVerseContext(config, ref),
      fetchInterlinear(config, ref),
      fetchCrossReferences(config, ref),
    ]);
    if (verseContext.found) {
      blocks.push(verseContext.lines.join('\n'));
      sources.push({
        sourceName: 'Texto bíblico ARC/CVC',
        scopeOrEntry: label,
        status: 'verificada_no_contexto',
      });
    }
    if (interlinear.lines.length > 0) {
      blocks.push(interlinear.lines.join('\n'));
      sources.push({
        sourceName: 'Interlinear (original e morfologia)',
        scopeOrEntry: label,
        status: 'verificada_no_contexto',
      });
      strongCodes.push(...interlinear.strongCodes);
    }
    if (crossRefs.length > 0) {
      blocks.push(crossRefs.join('\n'));
      sources.push({
        sourceName: 'Referências cruzadas (OpenBible.info)',
        scopeOrEntry: label,
        status: 'verificada_no_contexto',
      });
    }
  }

  // Sem referência na pergunta: concordância real pelos termos, e os
  // versículos achados viram alvo dos comentários clássicos.
  let concordanceReferences: GroundedContext['references'] = [];
  if (!ref && input.query.trim()) {
    const concordance = await fetchConcordance(config, input.query);
    if (concordance.lines.length > 0) {
      blocks.push(concordance.lines.join('\n'));
      references.push(...concordance.references);
      concordanceReferences = concordance.references;
      sources.push({
        sourceName: 'Concordância ARC',
        scopeOrEntry: questionKeywords(input.query).join(', '),
        status: 'verificada_no_contexto',
      });
    }
  }

  // Comentários internos do app: pelo versículo/capítulo em foco ou
  // pelos versículos do tema. Sem cobertura real, seção não aparece.
  const commentaryTargets = ref
    ? [{ book: ref.book, chapter: ref.chapter, verse: ref.verse }]
    : concordanceReferences
        .map((item) => {
          const book = BIBLICAL_BOOKS.find((b) => b.id === item.bookId);
          return book
            ? { book, chapter: item.chapter, verse: item.verse }
            : null;
        })
        .filter(
          (
            target,
          ): target is { book: BiblicalBook; chapter: number; verse: number } =>
            target !== null,
        )
        .slice(0, 4);
  const commentaries = collectCommentaries(commentaryTargets);
  if (commentaries.length > 0) {
    blocks.push(commentaryToLines(commentaries).join('\n'));
    sources.push({
      sourceName: 'Comentários clássicos (domínio público)',
      scopeOrEntry: commentaries
        .map((item) => `${item.authorName} · ${item.label}`)
        .join('; '),
      status: 'verificada_no_contexto',
    });
  }

  // No original: verbetes dos códigos em foco e, faltando ligação,
  // verbetes ligados aos termos da pergunta (hebraico/grego).
  const originalWords =
    strongCodes.length > 0
      ? await fetchStrongEntries(config, strongCodes)
      : [];
  if (originalWords.length < 3 && input.query.trim()) {
    const byKeyword = await fetchStrongByKeywords(
      config,
      questionKeywords(input.query),
      new Set(originalWords.map((word) => word.code)),
    );
    originalWords.push(...byKeyword);
  }
  const shownWords = originalWords.slice(0, 6);
  if (shownWords.length > 0) {
    blocks.push(strongWordsToLines(shownWords).join('\n'));
    sources.push({
      sourceName: 'Dicionário Strong (PT, IA não revisada)',
      scopeOrEntry: shownWords.map((word) => word.code).join(', '),
      status: 'verificada_no_contexto',
    });
  }

  const hasBaseBlocks = blocks.length > 0;
  if (media.length > 0) {
    blocks.push(
      'Imagem/mapa curado exibido abaixo da resposta (domínio público/' +
        'licença aberta, com crédito na tela): ' +
        media.map((item) => item.title).join('; ') +
        '. Você pode mencioná-lo de passagem, sem descrever detalhes ' +
        'que não estejam na legenda.',
    );
    sources.push({
      sourceName: 'Imagem/mapa curado (domínio público)',
      scopeOrEntry: media.map((item) => item.title).join('; '),
      status: 'verificada_no_contexto',
    });
  }

  if (!hasBaseBlocks) {
    return {
      text:
        'BASES DO DALET: nenhuma base real alcançou esta pergunta ' +
        '(sem referência reconhecida, sem código Strong e sem ' +
        'ocorrência de concordância). Declare isso com honestidade ' +
        'na resposta, sem inventar versículos, códigos ou citações; ' +
        'oriente a pessoa a informar uma referência (ex.: Romanos 8:28) ' +
        'ou um código Strong (ex.: G3056).' +
        (media.length > 0
          ? `\n\nImagem/mapa curado exibido abaixo da resposta: ${media
              .map((item) => item.title)
              .join('; ')}.`
          : ''),
      sources: [
        {
          sourceName: 'Bases do Dalet',
          scopeOrEntry: 'Nenhum registro correspondente localizado',
          status: 'dados_insuficientes',
        },
        ...sources.filter((source) =>
          source.sourceName.startsWith('Imagem/mapa'),
        ),
      ],
      references,
      hasGrounding: false,
      commentaries,
      originalWords: shownWords,
      media,
    };
  }

  // Teto de contexto: protege o limite gratuito (tokens por minuto).
  const text = blocks.join('\n\n').slice(0, 9_000);
  return {
    text,
    sources,
    references,
    hasGrounding: true,
    commentaries,
    originalWords: shownWords,
    media,
  };
}
