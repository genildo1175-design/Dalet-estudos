/**
 * Cérebro de entendimento da pergunta (21 dez 2026) — servidor, puro.
 *
 * Antes, toda pergunta sem referência caía na concordância pelas
 * primeiras palavras soltas: "quantos versículos tem na Bíblia que
 * ocupam apenas uma linha?" virava busca pelas palavras "quantos",
 * "versículos" e "ocupam" — e a IA não tinha como contar nada.
 *
 * Aqui a pergunta é entendida ANTES da consulta:
 * - contagem/lista (versículos curtos, total, palavra, estrutura)
 *   é medida na base real pelo grounding, sem a IA chutar número;
 * - explicação/tema/comentários seguem para a IA, mas com as fontes
 *   certas já consultadas (texto, comentários existentes, Strong).
 *
 * Português informal e erro de ditado por voz são tratados por
 * normalização (sem acento, minúsculas) e correções conhecidas
 * ("versículo" ditado como "versiculo/verso", "quantos" etc.).
 * Nada aqui chama rede nem guarda dado da pessoa.
 */
import { BIBLICAL_BOOKS, type BiblicalBook } from '../../src/dalet/core/biblicalBooks.ts';

export type QuestionIntentKind =
  | 'contagem_versiculos_curtos'
  | 'lista_versiculos_curtos'
  | 'contagem_total_versiculos'
  | 'contagem_palavra'
  | 'contagem_estrutura'
  | 'explicacao'
  | 'comentarios'
  | 'tema'
  | 'geral';

export interface QuestionScope {
  testament: 'AT' | 'NT' | null;
  book: BiblicalBook | null;
  chapter: number | null;
  /** Rótulo em português para a resposta ("na Bíblia inteira (ARC)"). */
  label: string;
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
  /** Unidade da contagem de estrutura: livros, capítulos ou versículos. */
  structureUnit: 'livros' | 'capitulos' | 'versiculos' | null;
  wantsExplanation: boolean;
  wantsCommentaries: boolean;
  /** "Entendi assim: ..." em português simples, para a tela/prompt. */
  understoodAs: string;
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
  verso: 'versiculo',
  versos: 'versiculos',
  biblica: 'biblia',
  biblicas: 'biblia',
  biblicos: 'biblia',
  capitolos: 'capitulos',
  capituloo: 'capitulo',
  quantu: 'quanto',
  quantus: 'quantos',
  linhazinha: 'linha',
  curtinho: 'curto',
  curtinhos: 'curtos',
  pequenininho: 'pequeno',
  pequenininhos: 'pequenos',
  palavrinha: 'palavra',
  aparece: 'aparece',
  aparese: 'aparece',
  siguinifica: 'significa',
  siguinificado: 'significado',
  esplica: 'explica',
  esplicar: 'explicar',
  comentario: 'comentarios',
  comentaris: 'comentarios',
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
  quarenta: 40, cinquenta: 50, cem: 100,
};

function parseSmallNumber(raw: string | undefined): number | null {
  if (!raw) return null;
  const digits = Number(raw);
  if (Number.isInteger(digits) && digits > 0) return digits;
  return NUMBER_WORDS[raw] ?? null;
}

function findBookMention(text: string): BiblicalBook | null {
  const sorted = [...BIBLICAL_BOOKS].sort(
    (a, b) => b.name.length - a.name.length,
  );
  let best: { index: number; length: number; book: BiblicalBook } | null = null;
  for (const book of sorted) {
    const name = normalizeQuestion(book.name);
    const patterns = [
      new RegExp(`(?:^|\\s)(?:livro de |livro do |livro da |em |no |na |de |do |da )${escapeRegExp(name)}(?:\\s|$|[,.;?!])`),
      new RegExp(`(?:^|\\s)${escapeRegExp(name)}(?:\\s+\\d|\\s*$|[,.;?!])`),
    ];
    for (const pattern of patterns) {
      const match = text.match(pattern);
      if (!match || match.index === undefined) continue;
      if (
        !best ||
        match.index < best.index ||
        (match.index === best.index && name.length > best.length)
      ) {
        best = { index: match.index, length: name.length, book };
      }
    }
  }
  return best?.book ?? null;
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function extractScope(text: string, referenceText: string): QuestionScope {
  const book =
    findBookMention(text) ??
    (referenceText ? findBookMention(normalizeQuestion(referenceText)) : null);
  let testament: 'AT' | 'NT' | null = null;
  if (/\b(antigo testamento|velho testamento)\b/.test(text)) testament = 'AT';
  if (/\b(novo testamento)\b/.test(text)) testament = 'NT';
  if (book) testament = book.testament;

  let chapter: number | null = null;
  if (book) {
    const chapterMatch = text.match(
      new RegExp(
        `${escapeRegExp(normalizeQuestion(book.name))}\\s+(?:capitulo\\s+)?(\\d{1,3})`,
      ),
    );
    const parsed = chapterMatch ? Number(chapterMatch[1]) : NaN;
    if (Number.isInteger(parsed) && parsed >= 1 && parsed <= book.chapters) {
      chapter = parsed;
    }
  }

  const label = book
    ? chapter
      ? `em ${book.name} ${chapter}`
      : `no livro de ${book.name}`
    : testament === 'AT'
      ? 'no Antigo Testamento'
      : testament === 'NT'
        ? 'no Novo Testamento'
        : 'na Bíblia inteira';
  return { testament, book, chapter, label };
}

function extractTerm(original: string, text: string): string | null {
  const quoted = original.match(/["“]([^"”]{2,60})["”]/);
  if (quoted) return quoted[1].trim();
  const patterns = [
    /\bpalavra\s+([a-z][a-z-]{1,30})\b/,
    /\bquantas vezes\s+(?:a palavra\s+)?([a-z][a-z-]{1,30})\s+aparece\b/,
    /\b([a-z][a-z-]{1,30})\s+aparece quantas vezes\b/,
    /\bquantos versiculos\s+(?:tem|com|contendo|falam de|fala de)\s+(?:a palavra\s+)?([a-z][a-z-]{1,30})\b/,
    /\bexpressao\s+([a-z][a-z -]{1,40}?)(?:\s+aparece|\?|$)/,
  ];
  for (const pattern of patterns) {
    const match = text.match(pattern);
    const term = match?.[1]?.trim();
    if (term && !['na', 'no', 'de', 'que', 'tem'].includes(term)) return term;
  }
  return null;
}

/**
 * Entende a pergunta. `reference` é o campo de referência da tela
 * (pode vir vazio); a pergunta manda quando os dois existem.
 */
export function understandQuestion(
  query: string,
  reference = '',
): QuestionIntent {
  const text = fixDictation(normalizeQuestion(query));
  const scope = extractScope(text, reference);

  const wantsExplanation =
    /\b(significa|significado|quer dizer|explica|explicar|explique|por que|porque|o que e|o que sao|sentido|interpreta|interpretacao|ensina|fala sobre|queria entender|me ajuda a entender)\b/.test(
      text,
    );
  const wantsCommentaries =
    /\b(comentarios|comentarista|comentaristas|henry|mackintosh|spurgeon|calvino|clarke|gill|barnes|wesley|jamieson|o que dizem|quem comentou)\b/.test(
      text,
    );

  const asksCount = /\b(quantos|quantas|quanto|quantas vezes|numero de|total de)\b/.test(text);
  const asksList = /\b(quais|lista|liste|mostra|mostre|me da|me de|exemplos de)\b/.test(text);
  const aboutVerses = /\b(versiculo|versiculos)\b/.test(text);

  // Critério explícito: "até 5 palavras", "menos de 40 letras/caracteres".
  const wordsMatch = text.match(
    /\b(?:ate|no maximo|maximo de|menos de|com)\s+(\d{1,2}|um|uma|dois|duas|tres|quatro|cinco|seis|sete|oito|nove|dez|onze|doze|quinze|vinte)\s+palavras\b/,
  );
  const charsMatch = text.match(
    /\b(?:ate|no maximo|maximo de|menos de|com)\s+(\d{1,3}|dez|vinte|trinta|quarenta|cinquenta|cem)\s+(?:letras|caracteres)\b/,
  );
  const explicitMaxWords = parseSmallNumber(wordsMatch?.[1]);
  const explicitMaxChars = parseSmallNumber(charsMatch?.[1]);

  const shortVerseTopic =
    aboutVerses &&
    (/\b(linha|curto|curtos|curta|curtas|pequeno|pequenos|pequena|pequenas|menor|menores|mais curto|mais curtos)\b/.test(
      text,
    ) ||
      explicitMaxWords !== null ||
      explicitMaxChars !== null);

  const term = extractTerm(query, text);
  const wordCountTopic =
    term !== null &&
    (/\b(quantas vezes|quantos|quantas|aparece|ocorrencia|ocorrencias)\b/.test(text) ||
      asksCount);

  let kind: QuestionIntentKind = 'geral';
  let structureUnit: QuestionIntent['structureUnit'] = null;

  if (shortVerseTopic && (asksCount || asksList || wantsExplanation)) {
    kind = asksList && !asksCount
      ? 'lista_versiculos_curtos'
      : 'contagem_versiculos_curtos';
  } else if (wordCountTopic) {
    kind = 'contagem_palavra';
  } else if (
    asksCount &&
    /\b(livros|capitulos)\b/.test(text) &&
    (/\bbiblia\b/.test(text) || scope.book !== null || scope.testament !== null)
  ) {
    kind = 'contagem_estrutura';
    structureUnit = /\blivros\b/.test(text) ? 'livros' : 'capitulos';
  } else if (asksCount && aboutVerses) {
    kind = 'contagem_total_versiculos';
    structureUnit = 'versiculos';
  } else if (wantsCommentaries) {
    kind = 'comentarios';
  } else if (wantsExplanation) {
    kind = 'explicacao';
  } else if (text.length >= 12) {
    kind = 'tema';
  }

  const maxWords = explicitMaxWords ?? 6;
  const criterionAssumed =
    (kind === 'contagem_versiculos_curtos' ||
      kind === 'lista_versiculos_curtos') &&
    explicitMaxWords === null &&
    explicitMaxChars === null;

  const understoodAs = describeIntent(kind, scope, {
    maxWords,
    maxChars: explicitMaxChars,
    term,
    structureUnit,
    criterionAssumed,
  });

  return {
    kind,
    scope,
    maxWords: Math.min(Math.max(maxWords, 1), 30),
    maxChars:
      explicitMaxChars !== null
        ? Math.min(Math.max(explicitMaxChars, 5), 300)
        : null,
    criterionAssumed,
    term,
    structureUnit,
    wantsExplanation,
    wantsCommentaries,
    understoodAs,
  };
}

function describeIntent(
  kind: QuestionIntentKind,
  scope: QuestionScope,
  extra: {
    maxWords: number;
    maxChars: number | null;
    term: string | null;
    structureUnit: QuestionIntent['structureUnit'];
    criterionAssumed: boolean;
  },
): string {
  switch (kind) {
    case 'contagem_versiculos_curtos':
    case 'lista_versiculos_curtos': {
      const criterion = extra.maxChars
        ? `até ${extra.maxChars} caracteres`
        : `até ${extra.maxWords} palavras`;
      return `${kind === 'lista_versiculos_curtos' ? 'Listar' : 'Contar'} os versículos curtos ${scope.label}, com o critério medido de ${criterion} no texto ARC${extra.criterionAssumed ? ' (critério assumido para "uma linha", declarado na resposta)' : ''}.`;
    }
    case 'contagem_total_versiculos':
      return `Contar quantos versículos há ${scope.label}, na base ARC do Dalet.`;
    case 'contagem_palavra':
      return `Contar em quantos versículos a palavra "${extra.term ?? ''}" aparece ${scope.label}, na concordância ARC do Dalet.`;
    case 'contagem_estrutura':
      return `Contar quantos ${extra.structureUnit ?? 'itens'} há ${scope.label}.`;
    case 'comentarios':
      return `Responder com os comentários que já existem no Dalet, com crédito de cada autor.`;
    case 'explicacao':
      return `Explicar a partir do texto bíblico e dos comentários que já existem no Dalet.`;
    case 'tema':
      return `Buscar o tema no texto bíblico e nos comentários que já existem no Dalet.`;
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
  'isso', 'esse', 'essa', 'este', 'esta', 'dele', 'dela', 'dele',
  'linha', 'linhas', 'apenas', 'ocupa', 'ocupam', 'aparece',
  'comentarios', 'comentarista', 'comentaristas', 'dizem', 'fala',
  'falam', 'ensina', 'sentido', 'porque', 'quando', 'onde', 'quem',
  'muito', 'mais', 'menos', 'tambem', 'ainda', 'depois', 'antes',
  'deus', 'jesus', 'cristo', 'senhor',
]);

/**
 * Termos de busca da pergunta, já sem as palavras da própria pergunta
 * ("quantos", "versículos", "linha" não são tema) e com singular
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
  return terms;
}

/** Conta as palavras de um versículo (token com letra ou número). */
export function countVerseWords(text: string): number {
  return text
    .split(/\s+/)
    .filter((token) => /[\p{L}\p{N}]/u.test(token)).length;
}
