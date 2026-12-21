/**
 * Cérebro de entendimento da pergunta — servidor, puro.
 *
 * Antes, toda pergunta sem referência caía na concordância pelas
 * primeiras palavras soltas: "quantos versículos tem na Bíblia que
 * ocupam apenas uma linha?" virava busca pelas palavras "quantos",
 * "versículos" e "ocupam" — e a IA não tinha como contar nada.
 *
 * Evolução de 21 dez 2026 (pergunta de Genildo: "liste para mim os
 * 10 menores versículos da bíblia" não listava): a pergunta é
 * entendida ANTES da consulta, com quantidade, ordem, critério,
 * escopo, tema e seguimento da conversa:
 * - lista ordenada (menores/maiores/primeiros/últimos versículos,
 *   livros e capítulos), por palavras ou por caracteres;
 * - contagens (total, curtos, palavra/tema, estrutura, tamanho do
 *   texto) e comparações (testamentos, livros, capítulos, versículos);
 * - filtros por livro, capítulo, testamento e palavra do tema;
 * - pergunta de seguimento ("e no Novo Testamento?", "e os
 *   maiores?", "mostra mais 10") herdando a pergunta anterior;
 * - explicação/tema/comentários seguem para a IA, mas com as fontes
 *   certas já consultadas e o número/lista medidos na base real.
 *
 * Número e lista são medidos pelo grounding na base ARC, sem a IA
 * chutar. Português informal e erro de ditado por voz são tratados
 * por normalização (sem acento, minúsculas) e correções conhecidas.
 * Nada aqui chama rede nem guarda dado da pessoa.
 */
import { BIBLICAL_BOOKS, type BiblicalBook } from '../../src/dalet/core/biblicalBooks.ts';

export type QuestionIntentKind =
  | 'contagem_versiculos_curtos'
  | 'lista_versiculos_curtos'
  | 'lista_versiculos_ordenados'
  | 'lista_estrutura'
  | 'contagem_total_versiculos'
  | 'contagem_palavra'
  | 'contagem_tema'
  | 'contagem_estrutura'
  | 'medida_texto'
  | 'comparacao'
  | 'explicacao'
  | 'comentarios'
  | 'tema'
  | 'geral';

export type QuestionOrder = 'menores' | 'maiores' | 'primeiros' | 'ultimos';
export type QuestionMetric = 'palavras' | 'caracteres';
export type QuestionUnit = 'versiculos' | 'livros' | 'capitulos';
export type ComparisonMeasure =
  | 'versiculos'
  | 'capitulos'
  | 'livros'
  | 'palavras'
  | 'caracteres';

export interface QuestionScope {
  testament: 'AT' | 'NT' | null;
  book: BiblicalBook | null;
  chapter: number | null;
  verse: number | null;
  /** Rótulo em português para a resposta ("na Bíblia inteira"). */
  label: string;
}

/** Escopo serializável (comparação e seguimento da conversa). */
export interface QuestionScopeSpec {
  testament: 'AT' | 'NT' | null;
  bookId: string | null;
  chapter: number | null;
  verse: number | null;
  label: string;
}

export interface QuestionComparison {
  left: QuestionScopeSpec;
  right: QuestionScopeSpec;
  measure: ComparisonMeasure;
}

export interface QuestionIntent {
  kind: QuestionIntentKind;
  scope: QuestionScope;
  /** Teto de palavras do critério de versículo curto (padrão 6). */
  maxWords: number;
  /** Teto de caracteres, quando a pessoa pede em letras/caracteres. */
  maxChars: number | null;
  /** true quando "uma linha" veio sem critério medido da pessoa. */
  criterionAssumed: boolean;
  /** Palavra/expressão da contagem de ocorrência, se houver. */
  term: string | null;
  /** Palavra do tema que filtra lista/contagem, se houver. */
  themeTerm: string | null;
  /** Unidade da contagem/lista de estrutura. */
  structureUnit: QuestionUnit | null;
  /** Quantidade pedida na lista (null = padrão da resposta). */
  listCount: number | null;
  /** true quando a quantidade pedida passou do teto da tela. */
  listCountClamped: boolean;
  /** Deslocamento da lista ("mostra mais 10" continua daqui). */
  listOffset: number;
  order: QuestionOrder | null;
  metric: QuestionMetric;
  comparison: QuestionComparison | null;
  /** Medida do ranking de livros/capítulos (versículos, capítulos...). */
  measure: ComparisonMeasure | null;
  wantsExplanation: boolean;
  wantsCommentaries: boolean;
  /** true quando a pergunta herdou a anterior (seguimento). */
  isFollowUp: boolean;
  /** "Entendi assim: ..." em português simples, para a tela/prompt. */
  understoodAs: string;
}

/**
 * Contexto da conversa que a tela devolve na pergunta seguinte.
 * Só a forma da pergunta anterior (intenção, escopo, ordem) — sem
 * texto da resposta nem dado da pessoa. O servidor valida tudo de
 * novo (sanitizeQuestionContext); nada aqui é confiado cegamente.
 */
export interface QuestionContext {
  query: string;
  kind: QuestionIntentKind;
  scope: QuestionScopeSpec;
  maxWords: number;
  maxChars: number | null;
  term: string | null;
  themeTerm: string | null;
  structureUnit: QuestionUnit | null;
  listCount: number | null;
  listOffset: number;
  order: QuestionOrder | null;
  metric: QuestionMetric;
  comparison: QuestionComparison | null;
  measure: ComparisonMeasure | null;
}

export const MAX_LIST_COUNT = 50;
export const DEFAULT_LIST_COUNT = 10;

const MEASURED_KINDS = new Set<QuestionIntentKind>([
  'contagem_versiculos_curtos',
  'lista_versiculos_curtos',
  'lista_versiculos_ordenados',
  'lista_estrutura',
  'contagem_total_versiculos',
  'contagem_palavra',
  'contagem_tema',
  'contagem_estrutura',
  'medida_texto',
  'comparacao',
]);

export function isMeasuredKind(kind: QuestionIntentKind): boolean {
  return MEASURED_KINDS.has(kind);
}

export function normalizeQuestion(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[“”‘’]/g, '"')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Correções de ditado/uso informal, palavra a palavra. */
const DICTATION_FIXES: Record<string, string> = {
  versiculo: 'versiculo',
  versiculos: 'versiculos',
  versicolos: 'versiculos',
  versicolu: 'versiculo',
  versiculu: 'versiculo',
  verso: 'versiculo',
  versos: 'versiculos',
  bibia: 'biblia',
  biblica: 'biblia',
  biblicas: 'biblia',
  biblicos: 'biblia',
  capitolos: 'capitulos',
  capituloo: 'capitulo',
  capituo: 'capitulo',
  quantu: 'quanto',
  quantus: 'quantos',
  quantas: 'quantas',
  linhazinha: 'linha',
  curtinho: 'curto',
  curtinhos: 'curtos',
  curtinha: 'curta',
  curtinhas: 'curtas',
  pequenininho: 'pequeno',
  pequenininhos: 'pequenos',
  palavrinha: 'palavra',
  palavrinhas: 'palavras',
  letrinhas: 'letras',
  aparese: 'aparece',
  siguinifica: 'significa',
  siguinificado: 'significado',
  esplica: 'explica',
  esplicar: 'explicar',
  comentario: 'comentarios',
  comentaris: 'comentarios',
  menorez: 'menores',
  menoreis: 'menores',
  maiorez: 'maiores',
  listi: 'liste',
  lista: 'liste',
  mostri: 'mostre',
  pra: 'para',
  pro: 'para o',
  testamente: 'testamento',
  testamentu: 'testamento',
  salmo: 'salmos',
  apocalipsi: 'apocalipse',
  tessalonicense: 'tessalonicenses',
  corintio: 'corintios',
  genesis: 'genesis',
  exodo: 'exodo',
  duzia: 'duzia',
};

export function fixDictation(normalized: string): string {
  return normalized
    .split(/(\s+)/)
    .map((part) => DICTATION_FIXES[part.replace(/[^a-z0-9]/g, '')] ?? part)
    .join('');
}

const NUMBER_WORDS: Record<string, number> = {
  um: 1, uma: 1, dois: 2, duas: 2, tres: 3, quatro: 4, cinco: 5,
  seis: 6, sete: 7, oito: 8, nove: 9, dez: 10, onze: 11, doze: 12,
  treze: 13, quatorze: 14, catorze: 14, quinze: 15, dezesseis: 16,
  dezessete: 17, dezoito: 18, dezenove: 19, vinte: 20, trinta: 30,
  quarenta: 40, cinquenta: 50, sessenta: 60, setenta: 70,
  oitenta: 80, noventa: 90, cem: 100,
};
const NUMBER_PATTERN =
  '(\\d{1,3}|um|uma|dois|duas|tres|quatro|cinco|seis|sete|oito|nove|dez|onze|doze|treze|quatorze|catorze|quinze|dezesseis|dezessete|dezoito|dezenove|vinte|trinta|quarenta|cinquenta|sessenta|setenta|oitenta|noventa|cem)';

function parseSmallNumber(raw: string | undefined): number | null {
  if (!raw) return null;
  const digits = Number(raw);
  if (Number.isInteger(digits) && digits > 0) return digits;
  return NUMBER_WORDS[raw] ?? null;
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/** Apelidos que a pessoa usa falando (já normalizados, sem acento). */
const BOOK_ALIASES: Record<string, string> = {
  'cantico dos canticos': 'can',
  canticos: 'can',
  'atos dos apostolos': 'ato',
  revelacao: 'apo',
  salmo: 'sal',
  'primeiro tessalonicenses': '1te',
  'segundo tessalonicenses': '2te',
  'primeira corintios': '1co',
  'segunda corintios': '2co',
  'primeiro samuel': '1sa',
  'segundo samuel': '2sa',
  'primeiro reis': '1re',
  'segundo reis': '2re',
  'primeiro cronicas': '1cr',
  'segundo cronicas': '2cr',
  'primeiro pedro': '1pe',
  'segundo pedro': '2pe',
  'primeiro joao': '1jo',
  'segundo joao': '2jo',
  'terceiro joao': '3jo',
  'primeiro timoteo': '1ti',
  'segundo timoteo': '2ti',
};

export interface BookMention {
  book: BiblicalBook;
  index: number;
  length: number;
  chapter: number | null;
  verse: number | null;
}

/** Todas as menções a livros, na ordem em que aparecem. */
export function findBookMentions(text: string): BookMention[] {
  const candidates: { phrase: string; book: BiblicalBook }[] = [];
  for (const book of BIBLICAL_BOOKS) {
    candidates.push({ phrase: normalizeQuestion(book.name), book });
  }
  for (const [alias, id] of Object.entries(BOOK_ALIASES)) {
    const book = BIBLICAL_BOOKS.find((item) => item.id === id);
    if (book) candidates.push({ phrase: alias, book });
  }
  candidates.sort((a, b) => b.phrase.length - a.phrase.length);

  const mentions: BookMention[] = [];
  const occupied: [number, number][] = [];
  for (const { phrase, book } of candidates) {
    const pattern = new RegExp(
      `(?:^|[\\s"'(])(${escapeRegExp(phrase)})(?:\\s+(?:capitulo\\s+)?(\\d{1,3})(?:\\s*:\\s*(\\d{1,3}))?)?(?=$|[\\s,.;?!)])`,
      'g',
    );
    let match: RegExpExecArray | null;
    while ((match = pattern.exec(text)) !== null) {
      const index = match.index + match[0].indexOf(match[1]);
      const end = index + match[1].length;
      if (occupied.some(([from, to]) => index < to && end > from)) continue;
      // Nome solto que também é palavra comum ("atos", "numeros",
      // "juizes") só conta com contexto de livro/capítulo por perto.
      const around = text.slice(Math.max(0, index - 24), end + 24);
      const hasContext =
        match[2] !== undefined ||
        /\b(livro|em|no|na|de|do|da|capitulo|versiculo|versiculos|menores|maiores|primeiros|ultimos|quantos|quantas|lista|liste|quais)\b/.test(
          around,
        );
      if (!hasContext && phrase.split(' ').length === 1 && phrase.length <= 7) {
        continue;
      }
      occupied.push([index, end]);
      const chapterRaw = match[2] ? Number(match[2]) : null;
      const chapter =
        chapterRaw !== null && chapterRaw >= 1 && chapterRaw <= book.chapters
          ? chapterRaw
          : null;
      const verseRaw = match[3] ? Number(match[3]) : null;
      mentions.push({
        book,
        index,
        length: match[1].length,
        chapter,
        verse: chapter !== null && verseRaw !== null && verseRaw >= 1 ? verseRaw : null,
      });
    }
  }
  return mentions.sort((a, b) => a.index - b.index);
}

function scopeLabel(
  testament: 'AT' | 'NT' | null,
  book: BiblicalBook | null,
  chapter: number | null,
  verse: number | null,
): string {
  if (book) {
    if (chapter && verse) return `em ${book.name} ${chapter}:${verse}`;
    if (chapter) return `em ${book.name} ${chapter}`;
    return `no livro de ${book.name}`;
  }
  if (testament === 'AT') return 'no Antigo Testamento';
  if (testament === 'NT') return 'no Novo Testamento';
  return 'na Bíblia inteira';
}

function makeScope(
  testament: 'AT' | 'NT' | null,
  book: BiblicalBook | null,
  chapter: number | null,
  verse: number | null = null,
): QuestionScope {
  return {
    testament: book ? book.testament : testament,
    book,
    chapter,
    verse,
    label: scopeLabel(testament, book, chapter, verse),
  };
}

function extractScope(text: string, referenceText: string): QuestionScope {
  const mentions = findBookMentions(text);
  const mention =
    mentions[0] ??
    (referenceText
      ? findBookMentions(fixDictation(normalizeQuestion(referenceText)))[0]
      : undefined);
  let testament: 'AT' | 'NT' | null = null;
  if (/\b(antigo testamento|velho testamento|primeiro testamento)\b/.test(text)) {
    testament = 'AT';
  }
  if (/\b(novo testamento|segundo testamento)\b/.test(text)) testament = 'NT';
  if (mention) {
    return makeScope(testament, mention.book, mention.chapter, mention.verse);
  }
  return makeScope(testament, null, null);
}

export function scopeToSpec(scope: QuestionScope): QuestionScopeSpec {
  return {
    testament: scope.testament,
    bookId: scope.book?.id ?? null,
    chapter: scope.chapter,
    verse: scope.verse,
    label: scope.label,
  };
}

export function specToScope(spec: QuestionScopeSpec): QuestionScope {
  const book = spec.bookId
    ? (BIBLICAL_BOOKS.find((item) => item.id === spec.bookId) ?? null)
    : null;
  return makeScope(spec.testament, book, spec.chapter, spec.verse);
}

const TERM_STOP = new Set([
  'na', 'no', 'de', 'que', 'tem', 'a', 'o', 'e', 'em', 'do', 'da',
  'biblia', 'versiculo', 'versiculos', 'novo', 'antigo', 'testamento',
  'livro', 'capitulo', 'palavra', 'palavras',
]);

function cleanTerm(raw: string | undefined): string | null {
  if (!raw) return null;
  const words = raw
    .replace(/[^a-z0-9\s-]/g, ' ')
    .split(/\s+/)
    .filter(Boolean);
  const kept: string[] = [];
  for (const word of words) {
    if (TERM_STOP.has(word) && kept.length > 0) break;
    if (TERM_STOP.has(word)) continue;
    kept.push(word);
    if (kept.length >= 3) break;
  }
  const term = kept.join(' ').trim();
  return term.length >= 2 ? term : null;
}

function extractTerm(original: string, text: string): string | null {
  const quoted = original.match(/["“]([^"”]{2,60})["”]/);
  if (quoted) return quoted[1].trim().toLowerCase();
  const patterns = [
    new RegExp(`\\bpalavra\\s+([a-z][a-z-]{1,30})\\b`),
    /\bquantas vezes\s+(?:a palavra\s+)?([a-z][a-z-]{1,30})\s+aparece\b/,
    /\b([a-z][a-z-]{1,30})\s+aparece quantas vezes\b/,
    /\bexpressao\s+([a-z][a-z -]{1,40}?)(?:\s+aparece|\?|$)/,
  ];
  for (const pattern of patterns) {
    const term = cleanTerm(text.match(pattern)?.[1]);
    if (term) return term;
  }
  return null;
}

/**
 * Palavra do tema que filtra lista/contagem: "versículos que falam
 * de amor", "menores versículos sobre graça", "com a palavra fé".
 * O filtro medido é pela palavra no texto ARC (declarado na tela),
 * não por interpretação do tema.
 */
function extractThemeTerm(original: string, text: string): string | null {
  const quoted = original.match(/["“]([^"”]{2,60})["”]/);
  if (quoted && /\b(falam|fala|sobre|tema|palavra|mencionam|citam|contem)\b/.test(text)) {
    return quoted[1].trim().toLowerCase();
  }
  const patterns = [
    /\b(?:que\s+)?(?:falam|fala|mencionam|menciona|citam|cita|tratam|trata)\s+(?:de|do|da|sobre)\s+([a-z][a-z -]{1,40}?)(?:\s+(?:no|na|em|do|da|de)\s+(?:novo testamento|antigo testamento|biblia|livro)\b|\?|$)/,
    /\bversiculos\s+sobre\s+(?:o tema\s+)?(?:de\s+|do\s+|da\s+)?([a-z][a-z -]{1,40}?)(?:\s+(?:no|na|em)\s+(?:novo testamento|antigo testamento|biblia)\b|\?|$)/,
    /\bcom a palavra\s+([a-z][a-z-]{1,30})\b/,
    /\bque contem\s+(?:a palavra\s+)?([a-z][a-z-]{1,30})\b/,
    /\bquantos versiculos\s+(?:tem|com|contendo)\s+(?:a palavra\s+)?([a-z][a-z-]{1,30})\b/,
  ];
  for (const pattern of patterns) {
    const term = cleanTerm(text.match(pattern)?.[1]);
    if (term && !['deus', 'jesus'].includes(term)) return term;
    if (term) return term;
  }
  return null;
}

function extractListCount(text: string): number | null {
  if (/\buma duzia\b/.test(text)) return 12;
  const patterns = [
    new RegExp(
      `\\b(?:os|as)\\s+${NUMBER_PATTERN}\\s+(?:menores|maiores|primeiros|ultimos|mais curtos|mais longos|versiculos|livros|capitulos)\\b`,
    ),
    new RegExp(
      `\\b${NUMBER_PATTERN}\\s+(?:menores|maiores|primeiros|ultimos|mais curtos|mais longos)\\b`,
    ),
    new RegExp(
      `\\b(?:primeiros|ultimos|menores|maiores)\\s+${NUMBER_PATTERN}\\b`,
    ),
    new RegExp(`\\btop\\s+${NUMBER_PATTERN}\\b`),
    new RegExp(
      `\\b(?:liste|lista|mostre|mostra|me da|me de|me passa)\\s+(?:para mim\\s+)?(?:os\\s+|as\\s+)?${NUMBER_PATTERN}\\b`,
    ),
    new RegExp(
      `\\bmais\\s+${NUMBER_PATTERN}\\b`,
    ),
    new RegExp(
      `\\b${NUMBER_PATTERN}\\s+(?:versiculos|livros|capitulos)\\b`,
    ),
  ];
  for (const pattern of patterns) {
    const value = parseSmallNumber(text.match(pattern)?.[1]);
    if (value !== null) return value;
  }
  // Superlativo no singular: "qual é o menor versículo?"
  if (
    /\b(?:o|a)\s+(?:menor|maior|primeiro|ultimo|mais curto|mais longo)\s+(?:versiculo|livro|capitulo)\b/.test(
      text,
    ) ||
    /\bqual\s+(?:e\s+)?(?:o|a)\s+(?:menor|maior|primeiro|ultimo)\b/.test(text) ||
    /^(?:o\s+|a\s+)?(?:menor|maior|primeiro|ultimo)\s+(?:versiculo|livro|capitulo)\b/.test(text)
  ) {
    return 1;
  }
  return null;
}

function extractOrder(text: string): QuestionOrder | null {
  if (/\b(menores|menor|mais curtos|mais curto|curtinhos|pequenos|pequeno)\b/.test(text)) {
    return 'menores';
  }
  if (/\b(maiores|maior|mais longos|mais longo|grandes|grande|mais compridos)\b/.test(text)) {
    return 'maiores';
  }
  if (/\b(ultimos|ultimo|finais|final)\b/.test(text)) return 'ultimos';
  if (/\b(primeiros|primeiro|iniciais|inicial|comeco)\b/.test(text)) {
    return 'primeiros';
  }
  return null;
}

function extractMetric(text: string): QuestionMetric {
  if (/\b(caracteres|letras)\b/.test(text)) return 'caracteres';
  return 'palavras';
}

function extractComparison(
  text: string,
  mentions: BookMention[],
): QuestionComparison | null {
  const wantsCompare =
    /\b(qual|quem)\b[^?]*\b(mais|maior|menor|menos)\b/.test(text) ||
    /\btem mais\b[^?]*\b(?:que|do que|ou)\b/.test(text) ||
    /\bcompare\b|\bcomparando\b|\bversus\b|\bvs\b/.test(text) ||
    (/\bou\b/.test(text) && /\b(mais|maior|menor)\b/.test(text));
  if (!wantsCompare) return null;

  let measure: ComparisonMeasure = 'versiculos';
  if (/\bcapitulos\b/.test(text) && !/\bversiculos\b/.test(text)) measure = 'capitulos';
  if (/\blivros\b/.test(text) && !/\bversiculos\b/.test(text) && !/\bcapitulos\b/.test(text)) {
    measure = 'livros';
  }
  if (/\bpalavras\b/.test(text)) measure = 'palavras';
  if (/\b(caracteres|letras)\b/.test(text)) measure = 'caracteres';

  // Testamento contra testamento.
  const hasAT = /\b(antigo testamento|velho testamento)\b/.test(text);
  const hasNT = /\bnovo testamento\b/.test(text);
  if (hasAT && hasNT) {
    const atFirst =
      text.indexOf('antigo testamento') < text.indexOf('novo testamento') &&
      text.indexOf('antigo testamento') !== -1;
    const at = scopeToSpec(makeScope('AT', null, null));
    const nt = scopeToSpec(makeScope('NT', null, null));
    return atFirst
      ? { left: at, right: nt, measure }
      : { left: nt, right: at, measure };
  }

  // Livro/capítulo/versículo contra outro (duas menções distintas).
  const distinct: BookMention[] = [];
  for (const mention of mentions) {
    const key = `${mention.book.id}:${mention.chapter ?? ''}:${mention.verse ?? ''}`;
    if (!distinct.some((item) => `${item.book.id}:${item.chapter ?? ''}:${item.verse ?? ''}` === key)) {
      distinct.push(mention);
    }
  }
  if (distinct.length >= 2) {
    const [a, b] = distinct;
    return {
      left: scopeToSpec(makeScope(null, a.book, a.chapter, a.verse)),
      right: scopeToSpec(makeScope(null, b.book, b.chapter, b.verse)),
      measure:
        a.verse !== null && b.verse !== null && measure === 'versiculos'
          ? 'palavras'
          : measure,
    };
  }
  return null;
}

const INTENT_KINDS = new Set<string>([
  'contagem_versiculos_curtos', 'lista_versiculos_curtos',
  'lista_versiculos_ordenados', 'lista_estrutura',
  'contagem_total_versiculos', 'contagem_palavra', 'contagem_tema',
  'contagem_estrutura', 'medida_texto', 'comparacao',
  'explicacao', 'comentarios', 'tema', 'geral',
]);

function sanitizeSpec(raw: unknown): QuestionScopeSpec | null {
  if (!raw || typeof raw !== 'object') return null;
  const item = raw as Record<string, unknown>;
  const bookId =
    typeof item.bookId === 'string' &&
    BIBLICAL_BOOKS.some((book) => book.id === item.bookId)
      ? item.bookId
      : null;
  const book = bookId
    ? BIBLICAL_BOOKS.find((entry) => entry.id === bookId)!
    : null;
  const chapterRaw = Number(item.chapter);
  const chapter =
    book && Number.isInteger(chapterRaw) && chapterRaw >= 1 && chapterRaw <= book.chapters
      ? chapterRaw
      : null;
  const verseRaw = Number(item.verse);
  const verse =
    chapter !== null && Number.isInteger(verseRaw) && verseRaw >= 1 && verseRaw <= 200
      ? verseRaw
      : null;
  const testament =
    item.testament === 'AT' || item.testament === 'NT' ? item.testament : null;
  return scopeToSpec(makeScope(testament, book, chapter, verse));
}

/** Valida o contexto que a tela devolve; lixo vira null. */
export function sanitizeQuestionContext(raw: unknown): QuestionContext | null {
  if (!raw || typeof raw !== 'object') return null;
  const item = raw as Record<string, unknown>;
  if (typeof item.kind !== 'string' || !INTENT_KINDS.has(item.kind)) return null;
  const scope = sanitizeSpec(item.scope);
  if (!scope) return null;
  const clampInt = (value: unknown, min: number, max: number): number | null => {
    const parsed = Number(value);
    return Number.isInteger(parsed) && parsed >= min && parsed <= max
      ? parsed
      : null;
  };
  const cleanText = (value: unknown): string | null =>
    typeof value === 'string' && value.trim().length >= 2 && value.length <= 60
      ? value.trim().toLowerCase()
      : null;
  let comparison: QuestionComparison | null = null;
  if (item.comparison && typeof item.comparison === 'object') {
    const rawComparison = item.comparison as Record<string, unknown>;
    const left = sanitizeSpec(rawComparison.left);
    const right = sanitizeSpec(rawComparison.right);
    const measures = ['versiculos', 'capitulos', 'livros', 'palavras', 'caracteres'];
    if (left && right && measures.includes(String(rawComparison.measure))) {
      comparison = {
        left,
        right,
        measure: rawComparison.measure as ComparisonMeasure,
      };
    }
  }
  return {
    query: typeof item.query === 'string' ? item.query.slice(0, 600) : '',
    kind: item.kind as QuestionIntentKind,
    scope,
    maxWords: clampInt(item.maxWords, 1, 30) ?? 6,
    maxChars: clampInt(item.maxChars, 5, 300),
    term: cleanText(item.term),
    themeTerm: cleanText(item.themeTerm),
    structureUnit:
      item.structureUnit === 'livros' ||
      item.structureUnit === 'capitulos' ||
      item.structureUnit === 'versiculos'
        ? item.structureUnit
        : null,
    listCount: clampInt(item.listCount, 1, MAX_LIST_COUNT),
    listOffset: clampInt(item.listOffset, 0, 500) ?? 0,
    order:
      item.order === 'menores' ||
      item.order === 'maiores' ||
      item.order === 'primeiros' ||
      item.order === 'ultimos'
        ? item.order
        : null,
    metric: item.metric === 'caracteres' ? 'caracteres' : 'palavras',
    comparison,
    measure:
      item.measure === 'versiculos' ||
      item.measure === 'capitulos' ||
      item.measure === 'livros' ||
      item.measure === 'palavras' ||
      item.measure === 'caracteres'
        ? item.measure
        : null,
  };
}

export function intentToContext(
  intent: QuestionIntent,
  query: string,
): QuestionContext {
  return {
    query: query.slice(0, 600),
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
    comparison: intent.comparison,
    measure: intent.measure,
  };
}

interface ParsedQuestion {
  text: string;
  scope: QuestionScope;
  mentions: BookMention[];
  wantsExplanation: boolean;
  wantsCommentaries: boolean;
  asksCount: boolean;
  asksList: boolean;
  aboutVerses: boolean;
  aboutBooks: boolean;
  aboutChapters: boolean;
  order: QuestionOrder | null;
  metric: QuestionMetric;
  listCount: number | null;
  explicitMaxWords: number | null;
  explicitMaxChars: number | null;
  term: string | null;
  themeTerm: string | null;
  comparison: QuestionComparison | null;
}

function parseQuestion(query: string, reference: string): ParsedQuestion {
  const text = fixDictation(normalizeQuestion(query));
  const mentions = findBookMentions(text);
  const scope = extractScope(text, reference);
  const wordsMatch = text.match(
    new RegExp(
      `\\b(?:ate|no maximo|maximo de|menos de|com)\\s+${NUMBER_PATTERN}\\s+palavras\\b`,
    ),
  );
  const charsMatch = text.match(
    new RegExp(
      `\\b(?:ate|no maximo|maximo de|menos de|com)\\s+${NUMBER_PATTERN}\\s+(?:letras|caracteres)\\b`,
    ),
  );
  return {
    text,
    scope,
    mentions,
    wantsExplanation:
      // Identidade e fato ("quem foi Jesus?", "onde nasceu...?",
      // "quando...?", "como era...?") também são explicação a partir
      // do texto e dos comentários — antes "quem foi Jesus?" caía em
      // tema genérico e os termos de fonte vinham vazios (21 dez 2026).
      /\b(significa|significado|quer dizer|explica|explicar|explique|por que|porque|o que e|o que sao|quem foi|quem e|quem era|quem foram|quem sao|onde fica|onde ficava|onde nasceu|onde morreu|onde esta|onde estava|onde aconteceu|quando nasceu|quando morreu|quando aconteceu|quando foi|quando comecou|como era|como foi|como aconteceu|como funcionava|como se chamava|diferenca entre|sentido|interpreta|interpretacao|ensina|fala sobre|queria entender|me ajuda a entender|entender esses|entender essas|explica esses|explica cada)\b/.test(
        text,
      ) ||
      // Verbo afastado do interrogativo: "quando Jesus morreu?",
      // "onde Jesus nasceu?", "como Jesus era?".
      /\b(quem|onde|quando|como)\b[^?]*\b(foi|era|nasceu|morreu|aconteceu|ficava|estava|comecou|voltou|volta|funcionava)\b/.test(
        text,
      ),
    wantsCommentaries:
      /\b(comentarios|comentarista|comentaristas|henry|mackintosh|spurgeon|calvino|clarke|gill|barnes|wesley|jamieson|o que dizem|quem comentou)\b/.test(
        text,
      ),
    asksCount:
      /\b(quantos|quantas|quanto|quantas vezes|numero de|total de|qual o total|conta para mim|conta ai)\b/.test(
        text,
      ),
    asksList:
      /\b(quais|qual|liste|lista|mostra|mostre|me da|me de|me passa|me fala|exemplos de|cade|top|ranking|classificacao|ordena|ordenados|ordenadas)\b/.test(
        text,
      ),
    aboutVerses: /\b(versiculo|versiculos)\b/.test(text),
    aboutBooks: /\b(livro|livros)\b/.test(text),
    aboutChapters: /\b(capitulo|capitulos)\b/.test(text),
    order: extractOrder(text),
    metric: extractMetric(text),
    listCount: extractListCount(text),
    explicitMaxWords: parseSmallNumber(wordsMatch?.[1]),
    explicitMaxChars: parseSmallNumber(charsMatch?.[1]),
    term: extractTerm(query, text),
    themeTerm: (() => {
      const theme = extractThemeTerm(query, text);
      if (!theme) return null;
      const isBookName = BIBLICAL_BOOKS.some(
        (book) => normalizeQuestion(book.name) === theme,
      );
      return isBookName ? null : theme;
    })(),
    comparison: extractComparison(text, mentions),
  };
}

/**
 * Pergunta de seguimento: curta, ou começando com "e/agora/mas/só",
 * ou sem o assunto principal — ela só faz sentido com a anterior.
 * Pergunta completa e nova nunca herda a anterior.
 */
function isFollowUpText(parsed: ParsedQuestion): boolean {
  const { text } = parsed;
  const words = text.replace(/[^a-z0-9\s]/g, ' ').split(/\s+/).filter(Boolean);
  if (/^(e|agora|mas|so|tambem|entao)\b/.test(text)) return true;
  if (/\b(mostra mais|mostre mais|mais \d|proximos|outros|continua|continuando|ordena|ordenar|por caracteres|por palavras|por letras)\b/.test(text)) {
    return true;
  }
  const hasSubject =
    parsed.aboutVerses || parsed.aboutBooks || parsed.aboutChapters;
  if (!hasSubject && words.length <= 9) return true;
  // Pergunta curta mas completa ("quantos capítulos tem a Bíblia?")
  // não é seguimento.
  if (words.length <= 5 && !parsed.asksCount && !parsed.comparison) return true;
  return false;
}

function blankIntent(parsed: ParsedQuestion): QuestionIntent {
  return {
    kind: 'geral',
    scope: parsed.scope,
    maxWords: 6,
    maxChars: null,
    criterionAssumed: false,
    term: parsed.term,
    themeTerm: parsed.themeTerm,
    structureUnit: null,
    listCount: null,
    listCountClamped: false,
    listOffset: 0,
    order: parsed.order,
    metric: parsed.metric,
    comparison: parsed.comparison,
    measure: null,
    wantsExplanation: parsed.wantsExplanation,
    wantsCommentaries: parsed.wantsCommentaries,
    isFollowUp: false,
    understoodAs: '',
  };
}

function classify(parsed: ParsedQuestion, intent: QuestionIntent): void {
  const { text } = parsed;
  const shortVerseTopic =
    parsed.aboutVerses &&
    (/\b(linha|curto|curtos|curta|curtas)\b/.test(text) ||
      parsed.explicitMaxWords !== null ||
      parsed.explicitMaxChars !== null) &&
    parsed.order === null;

  // Tamanho do texto: "quantas palavras tem João 11:35 / Gênesis 1?"
  const textMeasure =
    /\bquantas?\s+(palavras|letras|caracteres)\b/.test(text) &&
    !/\b(ate|menos de|no maximo)\b/.test(text);

  // Ranking de livros/capítulos: "qual livro tem mais versículos?",
  // "maior capítulo", "os 5 livros com mais capítulos".
  const structureRanking =
    (parsed.aboutBooks || parsed.aboutChapters || /\bcapitulo\b/.test(text)) &&
    (parsed.order !== null ||
      /\b(com mais|com menos|tem mais|tem menos|mais versiculos|mais capitulos|mais palavras)\b/.test(
        text,
      )) &&
    // "versículos" como medida do livro/capítulo ("livros com mais
    // versículos") não é lista de versículos; como assunto, é.
    (!parsed.aboutVerses ||
      /\b(?:livros|capitulos)\b[^?]*\bcom (?:mais|menos)\b/.test(text) ||
      /\bqual (?:livro|capitulo)\b/.test(text)) &&
    !parsed.comparison;

  if (parsed.comparison) {
    intent.kind = 'comparacao';
  } else if (textMeasure) {
    intent.kind = 'medida_texto';
  } else if (structureRanking) {
    intent.kind = 'lista_estrutura';
    intent.structureUnit = parsed.aboutBooks && !/\bcapitulo mais\b/.test(text)
      ? 'livros'
      : 'capitulos';
    if (!intent.order) {
      intent.order = /\b(menos|menor|mais curto)\b/.test(text)
        ? 'menores'
        : 'maiores';
    }
    intent.listCount = parsed.listCount ?? 1;
    intent.measure = /\bcaracteres|letras\b/.test(text)
      ? 'caracteres'
      : /\bpalavras\b/.test(text)
        ? 'palavras'
        : /\bcapitulos\b/.test(text) && intent.structureUnit === 'livros'
          ? 'capitulos'
          : 'versiculos';
  } else if (
    parsed.aboutVerses &&
    parsed.order !== null &&
    (parsed.asksList || parsed.listCount !== null || /\bqual\b/.test(text))
  ) {
    // A pergunta de Genildo: "liste os 10 menores versículos".
    intent.kind = 'lista_versiculos_ordenados';
    intent.listCount = parsed.listCount ?? DEFAULT_LIST_COUNT;
  } else if (shortVerseTopic && (parsed.asksCount || parsed.asksList || parsed.wantsExplanation)) {
    intent.kind =
      parsed.asksList && !parsed.asksCount
        ? 'lista_versiculos_curtos'
        : 'contagem_versiculos_curtos';
    if (intent.kind === 'lista_versiculos_curtos') {
      intent.listCount = parsed.listCount ?? DEFAULT_LIST_COUNT;
    }
  } else if (
    parsed.themeTerm &&
    parsed.aboutVerses &&
    (parsed.asksList || parsed.listCount !== null)
  ) {
    intent.kind = 'lista_versiculos_ordenados';
    intent.order = parsed.order ?? 'primeiros';
    intent.listCount = parsed.listCount ?? DEFAULT_LIST_COUNT;
  } else if (parsed.themeTerm && parsed.asksCount && parsed.aboutVerses) {
    intent.kind = 'contagem_tema';
  } else if (
    parsed.term &&
    (/\b(quantas vezes|aparece|ocorrencia|ocorrencias)\b/.test(text) ||
      parsed.asksCount)
  ) {
    intent.kind = 'contagem_palavra';
  } else if (
    parsed.asksCount &&
    // A unidade contada manda: "quantos versículos tem o livro de
    // Salmos" conta versículos, não livros.
    /\bquantos?\s+(livros|capitulos)\b|\bnumero de\s+(livros|capitulos)\b|\btotal de\s+(livros|capitulos)\b/.test(
      text,
    )
  ) {
    intent.kind = 'contagem_estrutura';
    intent.structureUnit = /\bquantos?\s+livros\b|\b(?:numero|total) de livros\b/.test(text)
      ? 'livros'
      : 'capitulos';
  } else if (parsed.asksCount && parsed.aboutVerses) {
    intent.kind = 'contagem_total_versiculos';
    intent.structureUnit = 'versiculos';
  } else if (
    (parsed.order === 'primeiros' || parsed.order === 'ultimos') &&
    (parsed.aboutBooks || parsed.aboutChapters) &&
    parsed.asksList
  ) {
    intent.kind = 'lista_estrutura';
    intent.structureUnit = parsed.aboutBooks ? 'livros' : 'capitulos';
    intent.listCount = parsed.listCount ?? DEFAULT_LIST_COUNT;
  } else if (parsed.wantsCommentaries) {
    intent.kind = 'comentarios';
  } else if (parsed.wantsExplanation) {
    intent.kind = 'explicacao';
  } else if (text.length >= 12) {
    intent.kind = 'tema';
  }
}

/**
 * Aplica o seguimento: herda a pergunta anterior e troca só o que
 * a nova pergunta pede ("e no Novo Testamento?", "e os maiores?",
 * "mostra mais 10", "e por caracteres?", "e quantos são?").
 */
function applyFollowUp(
  parsed: ParsedQuestion,
  previous: QuestionContext,
): QuestionIntent {
  const intent: QuestionIntent = {
    kind: previous.kind,
    scope: specToScope(previous.scope),
    maxWords: previous.maxWords,
    maxChars: previous.maxChars,
    criterionAssumed: false,
    term: previous.term,
    themeTerm: previous.themeTerm,
    structureUnit: previous.structureUnit,
    listCount: previous.listCount,
    listCountClamped: false,
    listOffset: previous.listOffset,
    order: previous.order,
    metric: previous.metric,
    comparison: previous.comparison,
    measure: previous.measure,
    wantsExplanation: parsed.wantsExplanation,
    wantsCommentaries: parsed.wantsCommentaries,
    isFollowUp: true,
    understoodAs: '',
  };
  const { text } = parsed;

  // Escopo novo pedido na pergunta curta.
  if (parsed.scope.book) {
    intent.scope = parsed.scope;
  } else if (parsed.scope.testament) {
    intent.scope = makeScope(parsed.scope.testament, null, null);
  } else if (/\b(biblia inteira|toda a biblia|biblia toda)\b/.test(text)) {
    intent.scope = makeScope(null, null, null);
  }

  if (parsed.order) intent.order = parsed.order;
  if (/\b(caracteres|letras)\b/.test(text)) intent.metric = 'caracteres';
  if (/\bpalavras\b/.test(text) && !/\bquantas palavras\b/.test(text)) {
    intent.metric = 'palavras';
  }
  if (parsed.themeTerm) intent.themeTerm = parsed.themeTerm;
  if (parsed.term && /\bpalavra\b/.test(text)) intent.term = parsed.term;

  const wantsMore = /\b(mais|proximos|outros|continua|seguintes)\b/.test(text);
  if (wantsMore && isMeasuredKind(intent.kind)) {
    const step = parsed.listCount ?? intent.listCount ?? DEFAULT_LIST_COUNT;
    intent.listOffset = previous.listOffset + (previous.listCount ?? DEFAULT_LIST_COUNT);
    intent.listCount = step;
    if (intent.kind === 'contagem_versiculos_curtos') {
      intent.kind = 'lista_versiculos_curtos';
    }
  } else if (parsed.listCount !== null) {
    intent.listCount = parsed.listCount;
    intent.listOffset = 0;
  }

  // Troca contagem <-> lista mantendo o resto.
  if (/\bquantos sao|quantas sao|qual o total|quantos tem\b/.test(text)) {
    if (intent.kind === 'lista_versiculos_ordenados' && intent.themeTerm) {
      intent.kind = 'contagem_tema';
    } else if (intent.kind === 'lista_versiculos_curtos') {
      intent.kind = 'contagem_versiculos_curtos';
    } else if (intent.kind === 'lista_versiculos_ordenados') {
      intent.kind = 'contagem_total_versiculos';
    }
  }
  if (/\b(quais sao|me lista|liste|mostra eles|mostra elas)\b/.test(text)) {
    if (intent.kind === 'contagem_versiculos_curtos') {
      intent.kind = 'lista_versiculos_curtos';
      intent.listCount = intent.listCount ?? DEFAULT_LIST_COUNT;
    } else if (intent.kind === 'contagem_tema') {
      intent.kind = 'lista_versiculos_ordenados';
      intent.order = intent.order ?? 'primeiros';
      intent.listCount = intent.listCount ?? DEFAULT_LIST_COUNT;
    }
  }

  // Ordem nova sobre contagem de curtos vira lista ordenada.
  if (
    parsed.order &&
    (intent.kind === 'contagem_versiculos_curtos' ||
      intent.kind === 'lista_versiculos_curtos' ||
      intent.kind === 'contagem_total_versiculos')
  ) {
    intent.kind = 'lista_versiculos_ordenados';
    intent.listCount = intent.listCount ?? DEFAULT_LIST_COUNT;
    intent.listOffset = wantsMore ? intent.listOffset : 0;
  }
  return intent;
}

/**
 * Entende a pergunta. `reference` é o campo de referência da tela
 * (pode vir vazio); `previous` é o contexto da conversa, quando a
 * tela o devolve — só entra se a pergunta for de seguimento.
 */
export function understandQuestion(
  query: string,
  reference = '',
  previous: QuestionContext | null = null,
): QuestionIntent {
  const parsed = parseQuestion(query, reference);

  let intent: QuestionIntent;
  if (previous && isFollowUpText(parsed)) {
    intent = applyFollowUp(parsed, previous);
  } else {
    intent = blankIntent(parsed);
    classify(parsed, intent);
    intent.maxWords = parsed.explicitMaxWords ?? 6;
    intent.maxChars = parsed.explicitMaxChars;
  }

  intent.maxWords = Math.min(Math.max(intent.maxWords, 1), 30);
  if (intent.maxChars !== null) {
    intent.maxChars = Math.min(Math.max(intent.maxChars, 5), 300);
  }
  if (intent.listCount !== null && intent.listCount > MAX_LIST_COUNT) {
    intent.listCount = MAX_LIST_COUNT;
    intent.listCountClamped = true;
  }
  intent.criterionAssumed =
    (intent.kind === 'contagem_versiculos_curtos' ||
      intent.kind === 'lista_versiculos_curtos') &&
    parsed.explicitMaxWords === null &&
    parsed.explicitMaxChars === null &&
    !intent.isFollowUp;
  intent.understoodAs = describeIntent(intent);
  return intent;
}

function orderLabel(order: QuestionOrder | null): string {
  switch (order) {
    case 'menores': return 'menores';
    case 'maiores': return 'maiores';
    case 'primeiros': return 'primeiros';
    case 'ultimos': return 'últimos';
    default: return '';
  }
}

function describeIntent(intent: QuestionIntent): string {
  const scope = intent.scope.label;
  const follow = intent.isFollowUp ? ' (seguindo a pergunta anterior)' : '';
  switch (intent.kind) {
    case 'lista_versiculos_ordenados': {
      const count = intent.listCount ?? DEFAULT_LIST_COUNT;
      const offset = intent.listOffset > 0 ? `, a partir do ${intent.listOffset + 1}º` : '';
      const theme = intent.themeTerm ? ` com a palavra "${intent.themeTerm}"` : '';
      const metric =
        intent.order === 'primeiros' || intent.order === 'ultimos'
          ? 'na ordem da Bíblia'
          : `ordenados por ${intent.metric} no texto ARC`;
      return `Listar os ${count} ${orderLabel(intent.order)} versículos ${scope}${theme}, ${metric}${offset}${follow}.`;
    }
    case 'lista_estrutura': {
      const count = intent.listCount ?? DEFAULT_LIST_COUNT;
      return `Listar os ${count} ${orderLabel(intent.order)} ${intent.structureUnit ?? 'itens'} ${scope}, medidos na base ARC${follow}.`;
    }
    case 'contagem_versiculos_curtos':
    case 'lista_versiculos_curtos': {
      const criterion = intent.maxChars
        ? `até ${intent.maxChars} caracteres`
        : `até ${intent.maxWords} palavras`;
      return `${intent.kind === 'lista_versiculos_curtos' ? 'Listar' : 'Contar'} os versículos curtos ${scope}, com o critério medido de ${criterion} no texto ARC${intent.criterionAssumed ? ' (critério assumido para "uma linha", declarado na resposta)' : ''}${follow}.`;
    }
    case 'contagem_total_versiculos':
      return `Contar quantos versículos há ${scope}, na base ARC do Dalet${follow}.`;
    case 'contagem_palavra':
      return `Contar em quantos versículos a palavra "${intent.term ?? ''}" aparece ${scope}, no texto ARC do Dalet${follow}.`;
    case 'contagem_tema':
      return `Contar os versículos ${scope} com a palavra "${intent.themeTerm ?? ''}" no texto ARC${follow}.`;
    case 'contagem_estrutura':
      return `Contar quantos ${intent.structureUnit ?? 'itens'} há ${scope}${follow}.`;
    case 'medida_texto':
      return `Medir quantas ${intent.metric} há ${scope}, no texto ARC${follow}.`;
    case 'comparacao':
      return intent.comparison
        ? `Comparar ${intent.comparison.left.label} com ${intent.comparison.right.label} por ${intent.comparison.measure}, medido na base ARC${follow}.`
        : `Comparar medindo na base ARC${follow}.`;
    case 'comentarios':
      return 'Responder com os comentários que já existem no Dalet, com crédito de cada autor.';
    case 'explicacao':
      return 'Explicar a partir do texto bíblico e dos comentários que já existem no Dalet.';
    case 'tema':
      return 'Buscar o tema no texto bíblico e nos comentários que já existem no Dalet.';
    default:
      return 'Responder a partir das bases do Dalet.';
  }
}

const STOP_WORDS = new Set([
  'sobre', 'quais', 'qual', 'como', 'entre', 'para', 'com', 'sem',
  'dos', 'das', 'nos', 'nas', 'uma', 'que', 'por', 'significa',
  'quer', 'dizer', 'biblia', 'versiculo', 'versiculos', 'texto',
  'palavra', 'palavras', 'explique', 'explica', 'explicar', 'analise',
  'investigue', 'compare', 'resuma', 'estudo', 'quantos', 'quantas',
  'quanto', 'tem', 'sao', 'foi', 'era', 'ser', 'esta', 'estao',
  'isso', 'esse', 'essa', 'este', 'dele', 'dela',
  'linha', 'linhas', 'apenas', 'ocupa', 'ocupam', 'aparece',
  'comentarios', 'comentarista', 'comentaristas', 'dizem', 'fala',
  'falam', 'ensina', 'sentido', 'porque', 'quando', 'onde', 'quem',
  'muito', 'mais', 'menos', 'tambem', 'ainda', 'depois', 'antes',
  'menores', 'maiores', 'menor', 'maior', 'primeiros', 'ultimos',
  'primeiro', 'ultimo', 'liste', 'lista', 'mostra', 'mostre',
  'curtos', 'curto', 'longos', 'longo', 'caracteres', 'letras',
  'livro', 'livros', 'capitulo', 'capitulos', 'testamento',
  'antigo', 'novo', 'velho', 'mim', 'para', 'cade', 'top',
  'deus', 'jesus', 'cristo', 'senhor',
]);

/**
 * Termos de busca da pergunta, já sem as palavras da própria pergunta
 * ("quantos", "versículos", "menores" não são tema) e com singular
 * leve do português. É o que alimenta concordância e comentários.
 */
export function questionTerms(query: string, max = 4): string[] {
  const text = fixDictation(normalizeQuestion(query));
  const terms: string[] = [];
  for (const raw of text.replace(/[^a-z0-9\s-]/g, ' ').split(/\s+/)) {
    if (raw.length < 4 || STOP_WORDS.has(raw)) continue;
    const singular = raw
      .replace(/oes$/, 'ao')
      .replace(/ns$/, 'm')
      .replace(/s$/, '');
    const term = singular.length >= 4 ? singular : raw;
    if (!terms.includes(term)) terms.push(term);
    if (terms.length >= max) break;
  }
  // Assunto central sozinho ("quem foi Jesus?", "quem é Deus?"):
  // Jesus/Deus/Cristo são palavras vazias quando há outro tema, mas
  // sem nenhum termo a concordância e os comentários não consultam
  // fonte nenhuma. Nesse caso o assunto volta como termo de fonte.
  if (terms.length === 0) {
    for (const raw of text.replace(/[^a-z0-9\s-]/g, ' ').split(/\s+/)) {
      if (['jesus', 'deus', 'cristo', 'senhor'].includes(raw)) {
        terms.push(raw);
        break;
      }
    }
  }
  return terms;
}

/** Conta as palavras de um versículo (token com letra ou número). */
export function countVerseWords(text: string): number {
  return text
    .split(/\s+/)
    .filter((token) => /[\p{L}\p{N}]/u.test(token)).length;
}

/** Caracteres do texto como está escrito (com espaços e pontuação). */
export function countVerseChars(text: string): number {
  return text.replace(/\s+/g, ' ').trim().length;
}
