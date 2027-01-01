/**
 * Fundamentação da IA nas bases reais do Dalet (Fase 7) — servidor.
 *
 * Antes de chamar o provedor, o servidor consulta as bases que já
 * existem e monta um contexto curto e verificável:
 * - texto bíblico ARC e CVC (verses / verses_cvc) da referência;
 * - interlinear do versículo (arquivo por livro em public/dados/: original,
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
  CLASSIC_COMMENTARY_AUTHORS,
  CLASSIC_COMMENTARY_SEAL,
  CLASSIC_COMMENTARY_SECTIONS,
} from '../../src/dalet/data/classicCommentary.ts';
import {
  matchAssistantMedia,
  type AssistantMediaItem,
} from '../../src/dalet/data/assistantMedia.ts';
import {
  countVerseChars,
  countVerseWords,
  intentToContext,
  isMeasuredKind,
  questionTerms,
  sanitizeQuestionContext,
  scopeToSpec,
  understandQuestion,
  DEFAULT_LIST_COUNT,
  MAX_LIST_COUNT,
  type QuestionContext,
  type QuestionIntent,
  type QuestionOrder,
  type QuestionMetric,
  type QuestionScopeSpec,
  type ComparisonMeasure,
} from './questionBrain.ts';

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

/**
 * Resposta medida na base real (contagem/lista): número calculado
 * pelo servidor sobre o texto ARC, nunca estimado pela IA. Quando a
 * pergunta é só de número/lista, esta resposta vai direto para a
 * tela, sem chamar o provedor de IA (sem custo e sem invenção).
 */
export interface MeasuredAnswer {
  title: string;
  /** Frase principal, já com o número e o critério declarado. */
  synthesis: string;
  /** Critério medido, em português simples (linha na tela). */
  criterion: string;
  facts: string[];
  references: {
    bookId: string;
    bookName: string;
    chapter: number;
    verse: number;
    label: string;
    note: string;
  }[];
  sourceName: string;
  sourceScope: string;
  /** Tempo da medição nesta resposta (0 quando veio do cache). */
  elapsedMs: number;
  fromCache: boolean;
  /** Tempo/cache em português simples, para a tela declarar. */
  timing: string;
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
  /** Intenção entendida da pergunta (cérebro de respostas). */
  intent: QuestionIntent;
  /** Contagem/lista medida na base, quando a pergunta pede número. */
  measured: MeasuredAnswer | null;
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
  lexical_meaning: string | null;
}

/**
 * Interlinear em arquivo estático por livro (1 jan 2027): o servidor
 * lê o mesmo public/dados/interlinear/<livro>-v1.json que o cliente,
 * do próprio site, com cache em memória por livro. Sem depender da
 * tabela interlinear_words do Supabase (291 MB).
 */
type TokenBruto = [
  number, string, number, number, string, number, number, number,
  number, number, number, string | null, number | null,
];
interface LivroInterlinear {
  vocab: {
    translit: string[];
    lexico: string[];
    classe: string[];
    morfologia: string[];
    morfologiaCodigo: string[];
  };
  capitulos: Record<string, Record<string, TokenBruto[]>>;
}
const cacheLivrosInterlinear = new Map<string, Promise<LivroInterlinear | null>>();

function carregarLivroInterlinear(bookId: string): Promise<LivroInterlinear | null> {
  let promessa = cacheLivrosInterlinear.get(bookId);
  if (!promessa) {
    // Não usar VERCEL_URL: a URL do deploy tem proteção e responde
    // redirecionamento de login para a própria função. Os arquivos
    // versionados moram no endereço principal de produção.
    const origem = process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : 'https://dalet-estudos.vercel.app';
    promessa = (async () => {
      try {
        const res = await fetch(
          `${origem}/dados/interlinear/${bookId}-v1.json`,
          { signal: AbortSignal.timeout(8_000) },
        );
        if (!res.ok) return null;
        const envelope = (await res.json()) as {
          versao?: number;
          dados?: LivroInterlinear;
        };
        return envelope.versao === 1 && envelope.dados ? envelope.dados : null;
      } catch {
        return null;
      }
    })();
    cacheLivrosInterlinear.set(bookId, promessa);
    promessa.then((livro) => {
      if (!livro && cacheLivrosInterlinear.get(bookId) === promessa) {
        cacheLivrosInterlinear.delete(bookId);
      }
    });
  }
  return promessa;
}

async function fetchInterlinear(
  _config: SupabaseConfig,
  ref: ParsedReference,
): Promise<{ lines: string[]; strongCodes: string[] }> {
  if (ref.verse == null) return { lines: [], strongCodes: [] };
  const livro = await carregarLivroInterlinear(ref.book.id);
  const brutos =
    livro?.capitulos[String(ref.chapter)]?.[String(ref.verse)] ?? [];
  const campo = (vocab: string[], idx: number) =>
    idx >= 0 ? (vocab[idx] ?? null) : null;
  const rows: InterlinearRow[] = livro
    ? brutos.slice(0, 60).map((t) => ({
        token_order: t[0],
        original_word: t[1],
        transliteration: campo(livro.vocab.translit, t[2]),
        strong_number: t[4] || null,
        lexical_meaning: campo(livro.vocab.lexico, t[5]),
        part_of_speech: campo(livro.vocab.classe, t[6]),
        morphology: campo(livro.vocab.morfologia, t[7]),
        morphology_code: campo(livro.vocab.morfologiaCodigo, t[8]),
      }))
    : [];
  if (rows.length === 0) return { lines: [], strongCodes: [] };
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

/**
 * Termos do tema da pergunta (cérebro de respostas): as palavras da
 * própria pergunta — "quantos", "versículos", "linha", "comentários"
 * — não são tema e não entram na concordância nem nos comentários.
 */
function questionKeywords(query: string): string[] {
  return questionTerms(query, 3);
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
      `Concordância real da palavra "${keyword}" na ARC${typeof total === 'number' ? ` (${total} versículo(s) contêm a palavra)` : ''}, primeiros versículos:`,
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

// ----------------------------------------------------------------
// Resposta medida: contagem/lista calculada na base ARC real
// ----------------------------------------------------------------

interface ShortVerseRow {
  book: string;
  chapter: number;
  verse: number;
  text: string;
}

/**
 * Cache em memória da instância (6h): a medição lê a base ARC do
 * escopo inteiro uma vez, confere o total recebido contra a
 * contagem da própria base (nunca responde com leitura truncada)
 * e reaproveita o conjunto nas perguntas seguintes. Sem dado da
 * pessoa. A resposta medida também fica em cache, com o tempo e a
 * origem declarados na tela.
 */
const MEASURED_CACHE_MS = 6 * 60 * 60 * 1000;
const measuredCache = new Map<string, { at: number; value: MeasuredAnswer }>();
const datasetCache = new Map<
  string,
  { at: number; promise: Promise<VerseData[] | null> }
>();

interface VerseData {
  book: BiblicalBook;
  chapter: number;
  verse: number;
  text: string;
  words: number;
  chars: number;
  normalized: string;
}

function specBookNames(spec: QuestionScopeSpec): string[] | null {
  if (spec.bookId) {
    const book = BIBLICAL_BOOKS.find((item) => item.id === spec.bookId);
    return book ? [book.name] : [];
  }
  if (spec.testament) {
    return BIBLICAL_BOOKS.filter(
      (book) => book.testament === spec.testament,
    ).map((book) => book.name);
  }
  return null;
}

function applySpecFilters(
  params: URLSearchParams,
  spec: QuestionScopeSpec,
): void {
  const names = specBookNames(spec);
  if (names && names.length === 1) params.set('book', `eq.${names[0]}`);
  if (names && names.length > 1) {
    params.set('book', `in.(${names.map((name) => `"${name}"`).join(',')})`);
  }
  if (spec.chapter) params.set('chapter', `eq.${spec.chapter}`);
  if (spec.verse) params.set('verse', `eq.${spec.verse}`);
}

async function fetchScopeTotal(
  config: SupabaseConfig,
  spec: QuestionScopeSpec,
): Promise<number | null> {
  const params = new URLSearchParams({
    select: 'verse',
    version: 'eq.ARC',
    limit: '1',
  });
  applySpecFilters(params, spec);
  try {
    const res = await fetch(`${config.url}/rest/v1/verses?${params.toString()}`, {
      headers: {
        apikey: config.anonKey,
        Authorization: `Bearer ${config.anonKey}`,
        Prefer: 'count=exact',
        Range: '0-0',
      },
      signal: AbortSignal.timeout(8_000),
    });
    const range = res.headers.get('content-range') ?? '';
    const parsed = Number(range.split('/')[1]);
    if (res.ok && Number.isInteger(parsed) && parsed >= 0) return parsed;
  } catch {
    return null;
  }
  return null;
}

/**
 * Lê TODOS os versículos ARC do escopo, em páginas paralelas, e só
 * aceita o conjunto se o total recebido bater com a contagem da
 * base. (A leitura antiga pedia "textos curtos" por um filtro que
 * a base não aplicava como esperado e parava em 24 páginas: a
 * contagem de até 6 palavras saiu 358, truncada antes do fim do
 * Novo Testamento; a medição completa é 418. Nunca mais truncar
 * em silêncio: ou lê tudo e confere, ou declara que não mediu.)
 */
async function fetchVerseDataset(
  config: SupabaseConfig,
  spec: QuestionScopeSpec,
): Promise<VerseData[] | null> {
  const key = [
    spec.bookId ?? spec.testament ?? 'biblia',
    spec.chapter ?? '',
    spec.verse ?? '',
  ].join(':');
  const cached = datasetCache.get(key);
  if (cached && Date.now() - cached.at < MEASURED_CACHE_MS) {
    return cached.promise;
  }
  const promise = (async (): Promise<VerseData[] | null> => {
    const total = await fetchScopeTotal(config, spec);
    if (total === null) return null;
    if (total === 0) return [];
    const pageSize = 1000;
    const pages = Math.ceil(total / pageSize);
    const rows: ShortVerseRow[] = [];
    for (let start = 0; start < pages; start += 8) {
      const batch = await Promise.all(
        Array.from({ length: Math.min(8, pages - start) }, (_, index) => {
          const page = start + index;
          const params = new URLSearchParams({
            select: 'book,chapter,verse,text',
            version: 'eq.ARC',
            order: 'id.asc',
            limit: String(pageSize),
            offset: String(page * pageSize),
          });
          applySpecFilters(params, spec);
          return supabaseFetch<ShortVerseRow[]>(
            config,
            `verses?${params.toString()}`,
          );
        }),
      );
      for (const pageRows of batch) {
        if (!pageRows) return null;
        rows.push(...pageRows);
      }
    }
    if (rows.length !== total) return null;
    const byName = new Map(
      BIBLICAL_BOOKS.map((book) => [normalize(book.name), book]),
    );
    const data: VerseData[] = [];
    for (const row of rows) {
      const book = byName.get(normalize(row.book ?? ''));
      if (!book || row.chapter == null || row.verse == null) return null;
      const text = (row.text ?? '').replace(/\s+/g, ' ').trim();
      data.push({
        book,
        chapter: row.chapter,
        verse: row.verse,
        text,
        words: countVerseWords(text),
        chars: countVerseChars(text),
        normalized: normalize(text),
      });
    }
    data.sort(
      (a, b) =>
        a.book.order - b.book.order ||
        a.chapter - b.chapter ||
        a.verse - b.verse,
    );
    return data;
  })();
  if (datasetCache.size >= 8) {
    const oldest = datasetCache.keys().next().value;
    if (oldest) datasetCache.delete(oldest);
  }
  datasetCache.set(key, { at: Date.now(), promise });
  const result = await promise;
  if (result === null) datasetCache.delete(key);
  return result;
}

function verseDataReference(
  item: VerseData,
  note: string,
): MeasuredAnswer['references'][number] {
  return {
    bookId: item.book.id,
    bookName: item.book.name,
    chapter: item.chapter,
    verse: item.verse,
    label: `${item.book.name} ${item.chapter}:${item.verse}`,
    note,
  };
}

function metricNote(item: VerseData): string {
  return `“${clip(item.text, 220)}” (${item.words} palavra(s), ${item.chars} caracteres)`;
}

function numberedVerseList(items: VerseData[], offset: number): string {
  return items
    .map(
      (item, index) =>
        `${offset + index + 1}. ${item.book.name} ${item.chapter}:${item.verse} — “${clip(item.text, 260)}” (${item.words} palavra(s), ${item.chars} caracteres)`,
    )
    .join('\n');
}

/** Variantes simples do português para o filtro por palavra do tema. */
function termVariants(term: string): string[] {
  const base = normalize(term);
  if (base.includes(' ')) return [base];
  const variants = new Set([base, `${base}s`, `${base}es`]);
  if (base.endsWith('ao')) variants.add(`${base.slice(0, -2)}oes`);
  if (base.endsWith('m')) variants.add(`${base.slice(0, -1)}ns`);
  if (base.endsWith('l')) variants.add(`${base.slice(0, -1)}is`);
  return [...variants];
}

function termRegex(term: string, global = false): RegExp {
  const alternatives = termVariants(term)
    .sort((a, b) => b.length - a.length)
    .map((variant) => variant.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
    .join('|');
  return new RegExp(`(?<![a-z0-9])(?:${alternatives})(?![a-z0-9])`, global ? 'g' : '');
}

function filterByTerm(data: VerseData[], term: string | null): VerseData[] {
  if (!term) return data;
  const regex = termRegex(term);
  return data.filter((item) => regex.test(item.normalized));
}

function countTermOccurrences(data: VerseData[], term: string): number {
  const regex = termRegex(term, true);
  let total = 0;
  for (const item of data) {
    total += item.normalized.match(regex)?.length ?? 0;
  }
  return total;
}

function sortVerses(
  data: VerseData[],
  order: QuestionOrder,
  metric: QuestionMetric,
): VerseData[] {
  const canonical = (a: VerseData, b: VerseData) =>
    a.book.order - b.book.order || a.chapter - b.chapter || a.verse - b.verse;
  const byMetric = (a: VerseData, b: VerseData) =>
    metric === 'caracteres'
      ? a.chars - b.chars || a.words - b.words
      : a.words - b.words || a.chars - b.chars;
  const sorted = [...data];
  switch (order) {
    case 'menores':
      return sorted.sort((a, b) => byMetric(a, b) || canonical(a, b));
    case 'maiores':
      return sorted.sort((a, b) => byMetric(b, a) || canonical(a, b));
    case 'ultimos':
      return sorted.sort((a, b) => canonical(b, a));
    default:
      return sorted.sort(canonical);
  }
}

function clampFact(intent: QuestionIntent): string[] {
  return intent.listCountClamped
    ? [
        `A lista mostra no máximo ${MAX_LIST_COUNT} itens por vez para caber na tela; peça "mostra mais ${MAX_LIST_COUNT}" para continuar.`,
      ]
    : [];
}

/** Lista ordenada de versículos: menores/maiores/primeiros/últimos. */
async function measureOrderedVerses(
  config: SupabaseConfig,
  intent: QuestionIntent,
): Promise<MeasuredAnswer | null> {
  const data = await fetchVerseDataset(config, scopeToSpec(intent.scope));
  if (!data) return null;
  const filtered = filterByTerm(data, intent.themeTerm);
  const order = intent.order ?? 'primeiros';
  const sorted = sortVerses(filtered, order, intent.metric);
  const count = intent.listCount ?? DEFAULT_LIST_COUNT;
  const offset = Math.min(intent.listOffset, Math.max(0, sorted.length));
  const items = sorted.slice(offset, offset + count);
  const orderWord =
    order === 'menores'
      ? 'menores'
      : order === 'maiores'
        ? 'maiores'
        : order === 'ultimos'
          ? 'últimos'
          : 'primeiros';
  const themePart = intent.themeTerm
    ? ` com a palavra “${intent.themeTerm}”`
    : '';
  const facts: string[] = [
    `Total no escopo${themePart}: ${filtered.length.toLocaleString('pt-BR')} versículo(s) ${intent.scope.label}.`,
    ...clampFact(intent),
  ];
  // Empate no corte: declarar, sem esconder nem passar da quantidade.
  if (
    (order === 'menores' || order === 'maiores') &&
    items.length > 0 &&
    offset + items.length < sorted.length
  ) {
    const last = items[items.length - 1];
    const lastValue = intent.metric === 'caracteres' ? last.chars : last.words;
    const tied = sorted
      .slice(offset + items.length)
      .filter(
        (item) =>
          (intent.metric === 'caracteres' ? item.chars : item.words) ===
          lastValue,
      ).length;
    if (tied > 0) {
      facts.push(
        `Empate no corte: mais ${tied.toLocaleString('pt-BR')} versículo(s) têm os mesmos ${lastValue} ${intent.metric} do último da lista; peça "mostra mais ${count}" para ver os seguintes.`,
      );
    }
  }
  facts.push('Toque numa referência abaixo para abrir o versículo no Leitor e conferir.');
  const criterion =
    order === 'primeiros' || order === 'ultimos'
      ? `Critério medido: ordem da Bíblia (livro, capítulo e versículo) no texto ARC ${intent.scope.label}${intent.themeTerm ? `, filtrando os versículos com a palavra “${intent.themeTerm}” (com plural simples) — filtro pela palavra no texto, não por interpretação do tema` : ''}. A lista foi montada sobre todos os versículos do escopo, com o total conferido na base.`
      : `Critério medido: ${orderWord} por ${intent.metric} no texto ARC ${intent.scope.label}; em empate de ${intent.metric}, desempatam ${intent.metric === 'palavras' ? 'os caracteres' : 'as palavras'} e depois a ordem da Bíblia.${intent.themeTerm ? ` Filtro pela palavra no texto: versículos com a palavra “${intent.themeTerm}” (com plural simples) — pela palavra no texto, não por interpretação do tema.` : ''} Palavras são os trechos com letra ou número; caracteres são o texto como está escrito, com espaços e pontuação. A ordenação foi feita sobre todos os versículos do escopo, com o total conferido na base.`;
  return {
    title: `Os ${items.length} ${orderWord} versículos`,
    synthesis:
      items.length === 0
        ? `Nenhum versículo${themePart} foi achado ${intent.scope.label} no texto ARC.`
        : `Aqui estão os ${items.length} ${orderWord} versículos ${intent.scope.label}${themePart}, medidos no texto ARC:\n${numberedVerseList(items, offset)}`,
    criterion,
    facts,
    references: items.map((item) => verseDataReference(item, metricNote(item))),
    sourceName: 'Texto bíblico ARC (medição na base)',
    sourceScope: `Versículos ${orderWord} ${intent.scope.label}`,
    elapsedMs: 0,
    fromCache: false,
    timing: '',
  };
}

/**
 * Versículos curtos medidos no texto ARC. "Uma linha" depende da
 * tela e da edição, então o critério declarado é por palavras (ou
 * caracteres, quando a pessoa pede assim) — e a resposta mostra as
 * faixas vizinhas para a pessoa conferir sem travar a pergunta.
 */
async function measureShortVerses(
  config: SupabaseConfig,
  intent: QuestionIntent,
): Promise<MeasuredAnswer | null> {
  const data = await fetchVerseDataset(config, scopeToSpec(intent.scope));
  if (!data) return null;
  const filtered = filterByTerm(data, intent.themeTerm);
  const within = filtered.filter((item) =>
    intent.maxChars
      ? item.chars <= intent.maxChars
      : item.words <= intent.maxWords,
  );
  const bands = [2, 3, 4, 5, 6, 8, 10]
    .filter((band) => band !== intent.maxWords)
    .map(
      (band) =>
        `Até ${band} palavras: ${filtered.filter((item) => item.words <= band).length.toLocaleString('pt-BR')} versículo(s).`,
    );
  const isList = intent.kind === 'lista_versiculos_curtos';
  const count = isList ? (intent.listCount ?? DEFAULT_LIST_COUNT) : 8;
  const offset = isList ? intent.listOffset : 0;
  const examples = sortVerses(
    within,
    'menores',
    intent.maxChars ? 'caracteres' : 'palavras',
  ).slice(offset, offset + count);
  const criterion = intent.maxChars
    ? `Critério medido: versículo com até ${intent.maxChars} caracteres no texto ARC ${intent.scope.label}. "Uma linha" muda com a tela e com o tamanho da letra; por isso a contagem é por tamanho do texto, e você pode pedir outro limite. A contagem cobre todos os versículos do escopo, com o total conferido na base.`
    : `Critério medido: versículo com até ${intent.maxWords} palavras no texto ARC ${intent.scope.label} — o que cabe numa linha de celular em letra comum. "Uma linha" muda com a tela e com o tamanho da letra; por isso a contagem é por palavras, e as faixas abaixo mostram os limites vizinhos. A contagem cobre todos os versículos do escopo, com o total conferido na base.`;
  const limitLabel = intent.maxChars
    ? `até ${intent.maxChars} caracteres`
    : `até ${intent.maxWords} palavras`;
  return {
    title: isList ? 'Versículos curtos' : 'Quantos versículos curtos há',
    synthesis: isList
      ? `${within.length.toLocaleString('pt-BR')} versículo(s) ${intent.scope.label} têm ${limitLabel} no texto ARC. Os ${examples.length} menores são:\n${numberedVerseList(examples, offset)}`
      : `${within.length.toLocaleString('pt-BR')} versículo(s) ${intent.scope.label} têm ${limitLabel} no texto ARC. A contagem foi feita versículo a versículo sobre todos os versículos do escopo, não é estimativa.`,
    criterion,
    facts: [
      ...bands,
      ...clampFact(intent),
      'Toque numa referência abaixo para abrir o versículo no Leitor e conferir.',
    ],
    references: examples.map((item) =>
      verseDataReference(item, metricNote(item)),
    ),
    sourceName: 'Texto bíblico ARC (contagem na base)',
    sourceScope: `Versículos ${limitLabel} ${intent.scope.label}`,
    elapsedMs: 0,
    fromCache: false,
    timing: '',
  };
}

/** Total de versículos do escopo, contado pela própria base. */
async function measureTotalVerses(
  config: SupabaseConfig,
  intent: QuestionIntent,
): Promise<MeasuredAnswer | null> {
  const spec = scopeToSpec(intent.scope);
  const total = await fetchScopeTotal(config, spec);
  if (total === null) return null;
  const references: MeasuredAnswer['references'] = [];
  if (intent.scope.book && intent.scope.chapter) {
    references.push({
      bookId: intent.scope.book.id,
      bookName: intent.scope.book.name,
      chapter: intent.scope.chapter,
      verse: 1,
      label: `${intent.scope.book.name} ${intent.scope.chapter}:1`,
      note: 'Abrir o capítulo no Leitor para conferir.',
    });
  }
  return {
    title: 'Quantos versículos há',
    synthesis: `Há ${total.toLocaleString('pt-BR')} versículo(s) ${intent.scope.label} na base ARC do Dalet.`,
    criterion:
      'Critério medido: contagem das linhas do texto ARC na base do Dalet, no escopo pedido.',
    facts: [
      'Outras traduções e edições podem dividir ou juntar versículos de outro jeito; o número acima é o da ARC como está no Dalet.',
    ],
    references,
    sourceName: 'Texto bíblico ARC (contagem na base)',
    sourceScope: `Total de versículos ${intent.scope.label}`,
    elapsedMs: 0,
    fromCache: false,
    timing: '',
  };
}

/** Estrutura (livros/capítulos): catálogo real dos 66 livros. */
function measureStructure(intent: QuestionIntent): MeasuredAnswer {
  const books = intent.scope.book
    ? [intent.scope.book]
    : BIBLICAL_BOOKS.filter(
        (book) =>
          !intent.scope.testament || book.testament === intent.scope.testament,
      );
  const chapters = books.reduce((sum, book) => sum + book.chapters, 0);
  const isBooks = intent.structureUnit === 'livros';
  return {
    title: isBooks ? 'Quantos livros há' : 'Quantos capítulos há',
    synthesis: isBooks
      ? `Há ${books.length} livro(s) ${intent.scope.label}, no cânon de 66 livros usado pelo Dalet.`
      : `Há ${chapters.toLocaleString('pt-BR')} capítulo(s) ${intent.scope.label}.`,
    criterion:
      'Critério medido: catálogo dos 66 livros do Dalet, com os capítulos de cada livro.',
    facts: intent.scope.book
      ? [`${intent.scope.book.name} tem ${intent.scope.book.chapters} capítulo(s).`]
      : [
          `Antigo Testamento: ${BIBLICAL_BOOKS.filter((b) => b.testament === 'AT').length} livros. Novo Testamento: ${BIBLICAL_BOOKS.filter((b) => b.testament === 'NT').length} livros.`,
        ],
    references: [],
    sourceName: 'Catálogo de livros do Dalet',
    sourceScope: intent.scope.label,
    elapsedMs: 0,
    fromCache: false,
    timing: '',
  };
}

interface Aggregate {
  label: string;
  book: BiblicalBook;
  chapter: number;
  versiculos: number;
  capitulos: number;
  palavras: number;
  caracteres: number;
}

/** Lista/ranking de livros e capítulos medido na base. */
async function measureStructureList(
  config: SupabaseConfig | null,
  intent: QuestionIntent,
): Promise<MeasuredAnswer | null> {
  const unit = intent.structureUnit ?? 'livros';
  const order = intent.order ?? 'maiores';
  const count = intent.listCount ?? DEFAULT_LIST_COUNT;
  const offset = intent.listOffset;
  const scopedBooks = intent.scope.book
    ? [intent.scope.book]
    : BIBLICAL_BOOKS.filter(
        (book) =>
          !intent.scope.testament || book.testament === intent.scope.testament,
      );

  // Primeiros/últimos livros: catálogo, sem precisar da base.
  if (unit === 'livros' && (order === 'primeiros' || order === 'ultimos')) {
    const ordered =
      order === 'ultimos' ? [...scopedBooks].reverse() : scopedBooks;
    const items = ordered.slice(offset, offset + count);
    return {
      title: `Os ${items.length} ${order === 'ultimos' ? 'últimos' : 'primeiros'} livros`,
      synthesis: `Na ordem da Bíblia ${intent.scope.label}:\n${items
        .map(
          (book, index) =>
            `${offset + index + 1}. ${book.name} (${book.chapters} capítulo(s))`,
        )
        .join('\n')}`,
      criterion:
        'Critério medido: ordem do cânon de 66 livros usado pelo Dalet, com os capítulos de cada livro.',
      facts: [
        `Total no escopo: ${scopedBooks.length} livro(s).`,
        ...clampFact(intent),
      ],
      references: items.map((book) => ({
        bookId: book.id,
        bookName: book.name,
        chapter: 1,
        verse: 1,
        label: `${book.name} 1:1`,
        note: `${book.name} tem ${book.chapters} capítulo(s).`,
      })),
      sourceName: 'Catálogo de livros do Dalet',
      sourceScope: `Livros ${intent.scope.label}`,
      elapsedMs: 0,
      fromCache: false,
      timing: '',
    };
  }
  if (!config) return null;
  const data = await fetchVerseDataset(config, scopeToSpec(intent.scope));
  if (!data) return null;

  const aggregates = new Map<string, Aggregate>();
  for (const item of data) {
    const key =
      unit === 'livros'
        ? item.book.id
        : `${item.book.id}:${item.chapter}`;
    const current = aggregates.get(key) ?? {
      label:
        unit === 'livros'
          ? item.book.name
          : `${item.book.name} ${item.chapter}`,
      book: item.book,
      chapter: unit === 'livros' ? 1 : item.chapter,
      versiculos: 0,
      capitulos: unit === 'livros' ? item.book.chapters : 1,
      palavras: 0,
      caracteres: 0,
    };
    current.versiculos += 1;
    current.palavras += item.words;
    current.caracteres += item.chars;
    aggregates.set(key, current);
  }
  // Livro do escopo sem versículo na base entra com zero, declarado.
  if (unit === 'livros') {
    for (const book of scopedBooks) {
      if (!aggregates.has(book.id)) {
        aggregates.set(book.id, {
          label: book.name,
          book,
          chapter: 1,
          versiculos: 0,
          capitulos: book.chapters,
          palavras: 0,
          caracteres: 0,
        });
      }
    }
  }
  const measure = intent.measure ?? 'versiculos';
  const valueOf = (item: Aggregate) =>
    measure === 'capitulos'
      ? item.capitulos
      : measure === 'palavras'
        ? item.palavras
        : measure === 'caracteres'
          ? item.caracteres
          : item.versiculos;
  const canonical = (a: Aggregate, b: Aggregate) =>
    a.book.order - b.book.order || a.chapter - b.chapter;
  const sorted = [...aggregates.values()].sort((a, b) => {
    if (order === 'primeiros') return canonical(a, b);
    if (order === 'ultimos') return canonical(b, a);
    const diff = valueOf(a) - valueOf(b);
    return (order === 'menores' ? diff : -diff) || canonical(a, b);
  });
  const items = sorted.slice(offset, offset + count);
  const orderWord =
    order === 'menores'
      ? 'menores'
      : order === 'maiores'
        ? 'maiores'
        : order === 'ultimos'
          ? 'últimos'
          : 'primeiros';
  return {
    title:
      items.length === 1
        ? `${order === 'menores' ? 'O menor' : order === 'maiores' ? 'O maior' : order === 'ultimos' ? 'O último' : 'O primeiro'} ${unit === 'livros' ? 'livro' : 'capítulo'}`
        : `Os ${items.length} ${orderWord} ${unit === 'livros' ? 'livros' : 'capítulos'}`, 
    synthesis: `Medido no texto ARC ${intent.scope.label}, por ${measureLabel(measure)}:\n${items
      .map(
        (item, index) =>
          `${offset + index + 1}. ${item.label} — ${valueOf(item).toLocaleString('pt-BR')} ${measureLabel(measure)} (${item.versiculos.toLocaleString('pt-BR')} versículo(s)${unit === 'livros' ? `, ${item.capitulos} capítulo(s)` : ''})`,
      )
      .join('\n')}`,
    criterion: `Critério medido: soma sobre todos os versículos ARC ${intent.scope.label}, ordenando ${unit === 'livros' ? 'livros' : 'capítulos'} por ${measureLabel(measure)}; em empate, vale a ordem da Bíblia. O total de versículos lidos foi conferido contra a contagem da base.`,
    facts: [
      `Total no escopo: ${sorted.length.toLocaleString('pt-BR')} ${unit === 'livros' ? 'livros' : 'capítulos'}.`,
      ...clampFact(intent),
      'Toque numa referência abaixo para abrir no Leitor e conferir.',
    ],
    references: items.map((item) => ({
      bookId: item.book.id,
      bookName: item.book.name,
      chapter: item.chapter,
      verse: 1,
      label: `${item.book.name} ${item.chapter}:1`,
      note: `${item.label}: ${valueOf(item).toLocaleString('pt-BR')} ${measureLabel(measure)}.`,
    })),
    sourceName: 'Texto bíblico ARC (medição na base)',
    sourceScope: `${unit} ${orderWord} ${intent.scope.label}`,
    elapsedMs: 0,
    fromCache: false,
    timing: '',
  };
}

/** Palavra/tema: versículos que contêm e total de ocorrências. */
async function measureWordOrTheme(
  config: SupabaseConfig,
  intent: QuestionIntent,
): Promise<MeasuredAnswer | null> {
  const term = intent.kind === 'contagem_tema' ? intent.themeTerm : intent.term;
  if (!term) return null;
  const data = await fetchVerseDataset(config, scopeToSpec(intent.scope));
  if (!data) return null;
  const hits = filterByTerm(data, term);
  const occurrences = countTermOccurrences(data, term);
  const references = hits
    .slice(0, 8)
    .map((item) => verseDataReference(item, metricNote(item)));
  return {
    title: `A palavra “${term}”`,
    synthesis: `A palavra “${term}” aparece em ${hits.length.toLocaleString('pt-BR')} versículo(s) ${intent.scope.label}, no texto ARC, com ${occurrences.toLocaleString('pt-BR')} ocorrência(s) no total.`,
    criterion: `Critério medido: busca da palavra inteira “${term}” (com plural simples, sem diferenciar acento) sobre todos os versículos ARC ${intent.scope.label}, com o total conferido na base. Um versículo com a palavra duas vezes conta uma vez na lista de versículos e duas nas ocorrências.`,
    facts:
      references.length > 0
        ? [
            'Os primeiros versículos estão abaixo; toque para abrir no Leitor.',
            'Peça "me lista os versículos com essa palavra" para ver a lista ordenada.',
          ]
        : ['Nenhum versículo com essa palavra foi achado neste escopo.'],
    references,
    sourceName: 'Texto bíblico ARC (contagem na base)',
    sourceScope: `Palavra “${term}” ${intent.scope.label}`,
    elapsedMs: 0,
    fromCache: false,
    timing: '',
  };
}

/** Tamanho do texto: palavras/caracteres de versículo a Bíblia. */
async function measureTextSize(
  config: SupabaseConfig,
  intent: QuestionIntent,
): Promise<MeasuredAnswer | null> {
  const data = await fetchVerseDataset(config, scopeToSpec(intent.scope));
  if (!data) return null;
  const words = data.reduce((sum, item) => sum + item.words, 0);
  const chars = data.reduce((sum, item) => sum + item.chars, 0);
  const value = intent.metric === 'caracteres' ? chars : words;
  return {
    title: `Quantas ${intent.metric} há`,
    synthesis: `Há ${value.toLocaleString('pt-BR')} ${intent.metric} ${intent.scope.label} no texto ARC (${data.length.toLocaleString('pt-BR')} versículo(s), ${words.toLocaleString('pt-BR')} palavras, ${chars.toLocaleString('pt-BR')} caracteres).`,
    criterion:
      'Critério medido: soma sobre os versículos ARC do escopo, com o total conferido na base. Palavras são os trechos com letra ou número; caracteres são o texto como está escrito, com espaços e pontuação.',
    facts:
      data.length === 1
        ? [`Texto medido: “${clip(data[0].text, 260)}”`]
        : ['Outra tradução terá outro tamanho; este é o da ARC como está no Dalet.'],
    references: data
      .slice(0, 1)
      .map((item) => verseDataReference(item, metricNote(item))),
    sourceName: 'Texto bíblico ARC (medição na base)',
    sourceScope: `Tamanho do texto ${intent.scope.label}`,
    elapsedMs: 0,
    fromCache: false,
    timing: '',
  };
}

function datasetMeasure(
  data: VerseData[],
  measure: ComparisonMeasure,
): number {
  switch (measure) {
    case 'livros':
      return new Set(data.map((item) => item.book.id)).size;
    case 'capitulos':
      return new Set(data.map((item) => `${item.book.id}:${item.chapter}`))
        .size;
    case 'palavras':
      return data.reduce((sum, item) => sum + item.words, 0);
    case 'caracteres':
      return data.reduce((sum, item) => sum + item.chars, 0);
    default:
      return data.length;
  }
}

/** Comparação medida entre dois escopos (testamentos a versículos). */
async function measureComparison(
  config: SupabaseConfig,
  intent: QuestionIntent,
): Promise<MeasuredAnswer | null> {
  const comparison = intent.comparison;
  if (!comparison) return null;
  const [leftData, rightData] = await Promise.all([
    fetchVerseDataset(config, comparison.left),
    fetchVerseDataset(config, comparison.right),
  ]);
  if (!leftData || !rightData) return null;
  const leftValue = datasetMeasure(leftData, comparison.measure);
  const rightValue = datasetMeasure(rightData, comparison.measure);
  const leftName = comparison.left.label.replace(/^(no|na|em)\s+/, '');
  const rightName = comparison.right.label.replace(/^(no|na|em)\s+/, '');
  const winner =
    leftValue === rightValue
      ? `Empate: os dois têm ${leftValue.toLocaleString('pt-BR')} ${measureLabel(comparison.measure)}.`
      : `${leftValue > rightValue ? capitalize(leftName) : capitalize(rightName)} tem mais: ${Math.max(leftValue, rightValue).toLocaleString('pt-BR')} ${measureLabel(comparison.measure)}, contra ${Math.min(leftValue, rightValue).toLocaleString('pt-BR')} — diferença de ${Math.abs(leftValue - rightValue).toLocaleString('pt-BR')}.`;
  const references: MeasuredAnswer['references'] = [];
  if (leftData[0]) {
    references.push(verseDataReference(leftData[0], metricNote(leftData[0])));
  }
  if (rightData[0]) {
    references.push(
      verseDataReference(rightData[0], metricNote(rightData[0])),
    );
  }
  return {
    title: 'Comparação medida',
    synthesis: `${capitalize(leftName)}: ${leftValue.toLocaleString('pt-BR')} ${measureLabel(comparison.measure)}. ${capitalize(rightName)}: ${rightValue.toLocaleString('pt-BR')} ${measureLabel(comparison.measure)}. ${winner}`,
    criterion: `Critério medido: ${measureLabel(comparison.measure)} contados sobre todos os versículos ARC de cada lado, com os totais conferidos na base.`,
    facts: ['Toque numa referência abaixo para abrir no Leitor e conferir.'],
    references,
    sourceName: 'Texto bíblico ARC (medição na base)',
    sourceScope: `Comparação por ${measureLabel(comparison.measure)}`,
    elapsedMs: 0,
    fromCache: false,
    timing: '',
  };
}

function measureLabel(measure: ComparisonMeasure): string {
  switch (measure) {
    case 'versiculos': return 'versículos';
    case 'capitulos': return 'capítulos';
    case 'livros': return 'livros';
    case 'palavras': return 'palavras';
    case 'caracteres': return 'caracteres';
  }
}

function capitalize(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

async function measureAnswerFresh(
  config: SupabaseConfig | null,
  intent: QuestionIntent,
): Promise<MeasuredAnswer | null> {
  switch (intent.kind) {
    case 'contagem_versiculos_curtos':
    case 'lista_versiculos_curtos':
      return config ? measureShortVerses(config, intent) : null;
    case 'lista_versiculos_ordenados':
      return config ? measureOrderedVerses(config, intent) : null;
    case 'lista_estrutura':
      return measureStructureList(config, intent);
    case 'contagem_total_versiculos':
      return config ? measureTotalVerses(config, intent) : null;
    case 'contagem_estrutura':
      return measureStructure(intent);
    case 'contagem_palavra':
    case 'contagem_tema':
      return config ? measureWordOrTheme(config, intent) : null;
    case 'medida_texto':
      return config ? measureTextSize(config, intent) : null;
    case 'comparacao':
      return config ? measureComparison(config, intent) : null;
    default:
      return null;
  }
}

/**
 * Medição com cache e tempo honestos: a primeira medição de um
 * escopo lê a base inteira dele (pode levar alguns segundos); as
 * seguintes reaproveitam por até 6 horas nesta instância do
 * servidor. A tela diz qual dos dois aconteceu.
 */
async function measureAnswer(
  config: SupabaseConfig | null,
  intent: QuestionIntent,
): Promise<MeasuredAnswer | null> {
  if (!isMeasuredKind(intent.kind)) return null;
  const cacheKey = JSON.stringify({
    kind: intent.kind,
    scope: scopeToSpec(intent.scope),
    maxWords: intent.maxWords,
    maxChars: intent.maxChars,
    term: intent.term,
    themeTerm: intent.themeTerm,
    structureUnit: intent.structureUnit,
    listCount: intent.listCount,
    listOffset: intent.listOffset,
    order: intent.order,
    metric: intent.metric,
    measure: intent.measure,
    comparison: intent.comparison,
  });
  const cached = measuredCache.get(cacheKey);
  if (cached && Date.now() - cached.at < MEASURED_CACHE_MS) {
    return {
      ...cached.value,
      elapsedMs: 0,
      fromCache: true,
      timing:
        'Resposta medida reaproveitada do cache do servidor (base ARC, guarda por até 6 horas nesta instância). Nenhuma chamada de IA foi feita para o número/lista.',
    };
  }
  const startedAt = Date.now();
  const answer = await measureAnswerFresh(config, intent);
  if (!answer) return null;
  const elapsedMs = Date.now() - startedAt;
  const seconds = (elapsedMs / 1000).toLocaleString('pt-BR', {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  });
  const timed: MeasuredAnswer = {
    ...answer,
    elapsedMs,
    fromCache: false,
    timing: `Medido agora na base ARC em ${seconds} s. O resultado fica em cache no servidor por até 6 horas; repetir a pergunta sai na hora. Nenhuma chamada de IA foi feita para o número/lista.`,
  };
  if (measuredCache.size >= 60) {
    const oldest = measuredCache.keys().next().value;
    if (oldest) measuredCache.delete(oldest);
  }
  measuredCache.set(cacheKey, { at: Date.now(), value: timed });
  return timed;
}


/**
 * Comentários existentes ligados ao TEMA da pergunta: procura os
 * termos nas seções clássicas já publicadas no app (604 seções, 9
 * autores) e no Henry completo já traduzido (busca da base). Só
 * entra seção que realmente contém o termo, com crédito do autor.
 */
function thematicClassicCommentaries(
  terms: string[],
  exclude: Set<string>,
): GroundedCommentary[] {
  if (terms.length === 0) return [];
  const scored = CLASSIC_COMMENTARY_SECTIONS.map((section) => {
    const haystack = normalize(section.textPt);
    const hits = terms.filter((term) => haystack.includes(term)).length;
    return { section, hits };
  })
    .filter((item) => item.hits > 0)
    .sort((a, b) => b.hits - a.hits);
  const found: GroundedCommentary[] = [];
  const authorsSeen = new Set<string>();
  for (const { section } of scored) {
    const author = CLASSIC_COMMENTARY_AUTHORS.find(
      (item) => item.id === section.authorId,
    );
    const book = BIBLICAL_BOOKS.find((item) => item.id === section.bookId);
    if (!author || !book) continue;
    const key = `${author.name}|${section.bookId}:${section.chapter}:${section.verseStart}-${section.verseEnd}`;
    if (exclude.has(key) || authorsSeen.has(author.id)) continue;
    exclude.add(key);
    authorsSeen.add(author.id);
    found.push({
      authorName: author.name,
      authorYears: author.years,
      credit: author.credit,
      seal: author.seal ?? CLASSIC_COMMENTARY_SEAL,
      bookId: book.id,
      bookName: book.name,
      chapter: section.chapter,
      verseStart: section.verseStart,
      verseEnd: section.verseEnd,
      label: `${book.abbr} ${section.chapter}:${section.verseStart}–${section.verseEnd}`,
      excerpt: clip(section.textPt, 900),
    });
    if (found.length >= 3) break;
  }
  return found;
}

interface FullCommentarySearchItem {
  book_id?: string;
  chapter?: number;
  verse_start?: number | null;
  verse_end?: number | null;
  excerpt?: string;
  attributed_author?: string;
}

/** Henry completo já traduzido no Dalet, buscado pelo tema. */
async function thematicFullCommentary(
  config: SupabaseConfig,
  terms: string[],
  exclude: Set<string>,
): Promise<GroundedCommentary[]> {
  const term = terms[0];
  if (!term) return [];
  const data = await supabaseFetch<{ items?: FullCommentarySearchItem[] }>(
    config,
    'rpc/dalet_full_commentary_search',
    {
      method: 'POST',
      body: {
        p_work_id: 'henry-completo',
        p_term: term,
        p_mode: 'universal',
        p_limit: 3,
        p_offset: 0,
      },
    },
  );
  const found: GroundedCommentary[] = [];
  for (const item of data?.items ?? []) {
    const book = BIBLICAL_BOOKS.find((entry) => entry.id === item.book_id);
    if (!book || item.chapter == null || !item.excerpt) continue;
    const verseStart = item.verse_start ?? 1;
    const verseEnd = item.verse_end ?? verseStart;
    const key = `${item.attributed_author?.trim() || 'Matthew Henry'}|${book.id}:${item.chapter}:${verseStart}-${verseEnd}`;
    if (exclude.has(key)) continue;
    exclude.add(key);
    found.push({
      authorName: item.attributed_author?.trim() || 'Matthew Henry',
      authorYears: '1662–1714',
      credit:
        'Matthew Henry · Comentário completo · original em inglês em domínio público',
      seal: 'Tradução por IA · não revisada',
      bookId: book.id,
      bookName: book.name,
      chapter: item.chapter,
      verseStart,
      verseEnd,
      label: `${book.abbr} ${item.chapter}:${verseStart}–${verseEnd}`,
      excerpt: clip(item.excerpt, 900),
    });
    if (found.length >= 2) break;
  }
  return found;
}

export interface GroundingInput {
  query: string;
  reference: string;
  strongCode: string;
  /** Contexto da pergunta anterior (seguimento da conversa). */
  previousContext?: unknown;
  /** Pergunta anterior em texto, quando não há contexto estruturado. */
  previousQuery?: string;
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

  // Cérebro de respostas: entender a intenção antes de consultar.
  // Contagem/lista é medida na base; explicação/tema vai à IA com
  // as fontes certas já consultadas abaixo.
  const previous: QuestionContext | null =
    sanitizeQuestionContext(input.previousContext) ??
    (input.previousQuery?.trim()
      ? intentToContext(
          understandQuestion(input.previousQuery),
          input.previousQuery,
        )
      : null);
  const intent = understandQuestion(input.query, input.reference, previous);

  if (!config) {
    // Estrutura pelo catálogo local responde mesmo sem a base
    // configurada, sem inventar número.
    const localMeasured = await measureAnswer(null, intent);
    if (localMeasured) {
      return {
        text: `RESPOSTA MEDIDA NA BASE (número calculado, não estimativa):\n${localMeasured.synthesis}\n${localMeasured.criterion}`,
        sources: [
          {
            sourceName: localMeasured.sourceName,
            scopeOrEntry: localMeasured.sourceScope,
            status: 'verificada_no_contexto',
          },
        ],
        references,
        hasGrounding: true,
        commentaries: [],
        originalWords: [],
        media,
        intent,
        measured: localMeasured,
      };
    }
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
      intent,
      measured: null,
    };
  }

  // Pergunta de número/lista: medir na base real primeiro. Se a
  // pessoa também quer explicação ou comentários, o número medido
  // entra como fato no contexto da IA; se é só o número, a resposta
  // medida vai direto para a tela, sem chamar a IA.
  const measured = await measureAnswer(config, intent);
  if (measured) {
    blocks.push(
      'RESPOSTA MEDIDA NA BASE (número calculado pelo servidor sobre ' +
        'o texto ARC; use exatamente este número, sem recalcular nem ' +
        `estimar):\n${measured.synthesis}\n${measured.criterion}\n` +
        measured.facts.map((fact) => `  ${fact}`).join('\n'),
    );
    sources.push({
      sourceName: measured.sourceName,
      scopeOrEntry: measured.sourceScope,
      status: 'verificada_no_contexto',
    });
    for (const item of measured.references) {
      references.push({
        bookId: item.bookId,
        bookName: item.bookName,
        chapter: item.chapter,
        verse: item.verse,
        label: item.label,
      });
    }
    if (!intent.wantsExplanation && !intent.wantsCommentaries) {
      return {
        text: blocks.join('\n\n'),
        sources,
        references,
        hasGrounding: true,
        commentaries: [],
        originalWords: [],
        media,
        intent,
        measured,
      };
    }
  } else if (isMeasuredKind(intent.kind)) {
    // Medição pedida e não feita: declarar, nunca estimar.
    blocks.push(
      'RESPOSTA MEDIDA NA BASE: não foi possível medir agora ' +
        '(base indisponível ou leitura incompleta). Declare isso ' +
        'com honestidade e não estime número nem lista.',
    );
    sources.push({
      sourceName: 'Texto bíblico ARC (medição na base)',
      scopeOrEntry: 'Medição indisponível nesta consulta',
      status: 'dados_insuficientes',
    });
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
  if (!ref && input.query.trim() && !measured && intent.kind !== 'contagem_palavra') {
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
  const measuredTargets = (measured?.references ?? [])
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
  const commentaryTargets = ref
    ? [{ book: ref.book, chapter: ref.chapter, verse: ref.verse }]
    : measuredTargets.length > 0
      ? measuredTargets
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
  // Tema sem referência (ou pedido explícito de comentários): buscar
  // também nos comentários que já existem no Dalet pelo assunto —
  // seções clássicas publicadas e Henry completo já traduzido.
  const terms = [
    ...new Set(
      [
        ...(intent.themeTerm ? [intent.themeTerm] : []),
        ...(intent.term ? [intent.term] : []),
        ...questionKeywords(input.query),
      ].filter((term) => term.length >= 3),
    ),
  ].slice(0, 3);
  if (
    terms.length > 0 &&
    (intent.wantsCommentaries || !ref || commentaries.length === 0)
  ) {
    const seen = new Set(
      commentaries.map(
        (item) =>
          `${item.authorName}|${item.bookId}:${item.chapter}:${item.verseStart}-${item.verseEnd}`,
      ),
    );
    const full = await thematicFullCommentary(config, terms, seen);
    const thematic = thematicClassicCommentaries(terms, seen);
    for (const item of [...full, ...thematic]) {
      if (commentaries.length >= 4) break;
      commentaries.push(item);
    }
  }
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
      intent,
      measured,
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
    intent,
    measured,
  };
}
