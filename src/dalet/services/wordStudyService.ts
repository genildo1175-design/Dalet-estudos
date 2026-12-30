import {
  DEFAULT_SEARCH_FILTERS,
  executeAdvancedSearch,
  type AdvancedSearchResultItem,
} from './advancedSearchService';
import { dataPortal } from '../core/dataPortal';
import { createInterlinearProvider } from '../interlinear/interlinearProvider';
import {
  strongService,
  type StrongEntryResult,
  type StrongLexicalEntry,
} from '../core/strongService';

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
  if (!strongService.isConfigured() || codes.length === 0) return {};
  const resultado = await strongService.fetchOccurrenceCounts(codes);
  // Contagem é dado secundário da ficha: sem resposta, fica sem
  // contagem (a ficha em si distingue falha de ausência no dono).
  return resultado.status === 'ok' ? resultado.data : {};
}

export interface VerseTokenStrong {
  code: string;
  originalWord: string;
  transliteration: string;
  lexicalMeaning: string;
}

/** Token do interlinear na ordem original, para o mapeamento por posição. */
export interface OrderedInterlinearToken {
  code: string;
  partOfSpeech: string;
  lexicalMeaning: string;
}

/** Uma promessa que nunca fica pendurada: estoura para o fallback. */
function withTimeout<T>(promise: Promise<T>, ms: number, fallback: T): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<T>((resolve) => {
    timer = setTimeout(() => resolve(fallback), ms);
  });
  return Promise.race([promise, timeout]).finally(() => {
    if (timer !== undefined) clearTimeout(timer);
  });
}

/**
 * Amostras (até `limit`) de um código Strong, com teto de 8 s: se a
 * concordância demorar (ex.: H0853, com 10.978 ocorrências), devolve
 * lista vazia em vez de travar a tela.
 */
export async function fetchStrongSamples(
  code: string,
  limit = 3,
): Promise<AdvancedSearchResultItem[]> {
  try {
    const res = await withTimeout(
      searchStrongOccurrences(code, 1, limit),
      8000,
      null,
    );
    return res && res.status === 'ready' ? res.items : [];
  } catch {
    return [];
  }
}

/**
 * Strong de um versículo — CAMINHO RÁPIDO: tokens do interlinear +
 * contagem de ocorrências de cada código em toda a Bíblia, SEM as
 * amostras da concordância. As amostras chegam depois, em segundo
 * plano (ver enrichOccurrencesWithSamples).
 *
 * Motivo: a versão anterior esperava TODAS as buscas de amostra (uma
 * por Strong) antes de devolver qualquer coisa — a mais lenta (H0853,
 * ~3,5 s) travava a seção "Palavras deste versículo no original" em
 * "Consultando o interlinear…" sem timeout e sem botão de tentar de
 * novo. Sem token interlinear, retorna lista vazia.
 */
export async function fetchVerseStrongTokens(
  bookId: string,
  chapter: number,
  verse: number,
): Promise<{
  tokens: VerseTokenStrong[];
  occurrences: VerseStrongOccurrence[];
  orderedTokens: OrderedInterlinearToken[];
}> {
  const provider = createInterlinearProvider();
  const result = await provider.getVerse({ bookId, chapter, verse });
  const orderedTokens: OrderedInterlinearToken[] = [];
  const byCode = new Map<string, VerseTokenStrong>();
  for (const token of result.tokens) {
    const code = (token.strongCode ?? '').trim().toUpperCase();
    if (!code) continue;
    orderedTokens.push({
      code,
      partOfSpeech: token.partOfSpeech ?? '',
      lexicalMeaning: token.lexicalMeaning ?? '',
    });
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
  if (tokens.length === 0) return { tokens, occurrences: [], orderedTokens };

  const counts = await fetchStrongOccurrenceCounts(tokens.map((t) => t.code));
  const occurrences: VerseStrongOccurrence[] = tokens.map((token) => ({
    code: token.code,
    originalWord: token.originalWord,
    transliteration: token.transliteration,
    count: counts[token.code] ?? 0,
    samples: [],
  }));
  return { tokens, occurrences, orderedTokens };
}

/**
 * Códigos Strong confirmados por palavra do capítulo, chave
 * `${versículo}:${contentIndex}` (contentIndex como em
 * splitVerseWords). É a fonte única da pintura das palavras
 * ligadas (Modo Estudo) e do número Strong acima da palavra
 * (menu Aa, 20 dez 2026): os dois leem o MESMO mapa, da MESMA
 * consulta aos tokens do capítulo inteiro e do MESMO mapeamento
 * honesto do clique (mapClickedWordToStrong: posição + glossário).
 *
 * Cobertura real, sem inventar: só entra palavra de conteúdo em
 * português cuja correspondência com um token do original
 * (hebraico no AT, grego no NT) é confirmada por esse mapeamento.
 * Palavra funcional (artigo, preposição…), palavra fora do
 * glossário PT→EN do mapeamento, token sem Strong e versículo sem
 * tokens ficam SEM código — na tela, sem número e sem pintura.
 * Não há alinhamento PT por palavra no banco (Fase 2b); mostrar
 * número em toda palavra seria inventar correspondência.
 * Sem configuração/rede, mapa vazio.
 */
export function buildChapterWordStrongCodes(
  verses: { number: number; text: string }[],
  tokensByVerse: Map<number, OrderedInterlinearToken[]>,
): Map<string, string> {
  const codes = new Map<string, string>();
  for (const verse of verses) {
    const tokens = tokensByVerse.get(verse.number);
    if (!tokens || tokens.length === 0) continue;
    for (const part of splitVerseWords(verse.text)) {
      if (part.contentIndex === null || !part.clean) continue;
      const code = mapClickedWordToStrong({
        verseText: verse.text,
        wordContentIndex: part.contentIndex,
        clickedWord: part.clean,
        tokens,
      });
      if (code) codes.set(`${verse.number}:${part.contentIndex}`, code);
    }
  }
  return codes;
}

export async function fetchChapterWordStrongCodes(
  bookId: string,
  chapter: number,
  verses: { number: number; text: string }[],
): Promise<Map<string, string>> {
  if (!dataPortal.isConfigured() || verses.length === 0) return new Map();
  try {
    const params = new URLSearchParams({
      select: 'verse,token_order,strong_number,lexical_meaning,part_of_speech',
      book_id: `eq.${bookId}`,
      chapter: `eq.${chapter}`,
      order: 'verse.asc,token_order.asc',
      // Salmo 119 é o capítulo mais longo (~2,5 mil tokens).
      limit: '5000',
    });
    const resultado = await dataPortal.table<
      {
        verse: number;
        strong_number: string | null;
        lexical_meaning: string | null;
        part_of_speech: string | null;
      }[]
    >('interlinear_words', params);
    if (resultado.status !== 'ok') return new Map();
    const tokensByVerse = new Map<number, OrderedInterlinearToken[]>();
    for (const row of resultado.data) {
      const code = (row.strong_number ?? '').trim().toUpperCase();
      if (!code) continue;
      const list = tokensByVerse.get(row.verse) ?? [];
      list.push({
        code,
        partOfSpeech: row.part_of_speech ?? '',
        lexicalMeaning: row.lexical_meaning ?? '',
      });
      tokensByVerse.set(row.verse, list);
    }
    return buildChapterWordStrongCodes(verses, tokensByVerse);
  } catch {
    return new Map();
  }
}

/**
 * Tokens do interlinear do capítulo inteiro (palavra original +
 * Strong, na ordem), por versículo — fonte do número Strong sobre
 * a palavra dos originais na tela dividida (30 dez 2026). Uma
 * consulta só, a mesma do capítulo interlinear. Sem rede/base,
 * mapa vazio e o original fica sem número, sem inventar.
 */
export async function fetchChapterOriginalStrongTokens(
  bookId: string,
  chapter: number,
): Promise<Map<number, { originalWord: string; code: string; transliteration: string; pronunciation: string; lexicalMeaning: string }[]>> {
  const out = new Map<number, { originalWord: string; code: string; transliteration: string; pronunciation: string; lexicalMeaning: string }[]>();
  try {
    const provider = createInterlinearProvider();
    const result = await provider.getChapter(bookId, chapter);
    for (const [verse, tokens] of result.tokensByVerse) {
      out.set(
        verse,
        tokens
          .filter((t) => (t.strongCode ?? '').trim())
          .map((t) => ({
            originalWord: t.originalWord,
            code: t.strongCode.trim().toUpperCase(),
            transliteration: t.transliteration ?? '',
            pronunciation: t.pronunciation ?? '',
            lexicalMeaning: t.lexicalMeaning ?? '',
          })),
      );
    }
  } catch {
    return new Map();
  }
  return out;
}

/**
 * Palavras do capítulo com ligação confirmada ao original, para o
 * "Modo Estudo" pintar só o que tem correspondência real — as
 * chaves do mesmo mapa de códigos acima, sem segunda consulta.
 */
export async function fetchChapterLinkedWordKeys(
  bookId: string,
  chapter: number,
  verses: { number: number; text: string }[],
): Promise<Set<string>> {
  const codes = await fetchChapterWordStrongCodes(bookId, chapter, verses);
  return new Set(codes.keys());
}

export interface StrongOccurrenceHighlightTarget {
  id: string;
  bookId: string;
  chapter: number;
  verse: number;
  text: string;
}

/**
 * Palavra correspondente destacada nos cartões de ocorrência da ficha
 * web da palavra. Para cada versículo de ocorrência, consulta os tokens
 * do interlinear e passa cada palavra de conteúdo em português pelo
 * mesmo mapeamento honesto do clique (mapClickedWordToStrong: posição +
 * glossário). Só entra no retorno o contentIndex cuja palavra mapeia
 * para ESTE Strong — sem correspondência confirmada, o versículo fica
 * sem destaque (não há alinhamento PT por palavra no banco, Fase 2b;
 * destacar pela palavra clicada seria inventar).
 *
 * Retorna, por id do item, os contentIndex confirmados (lista vazia
 * quando nenhum). Sem configuração/rede, listas vazias.
 */
export async function fetchStrongOccurrenceHighlights(
  targets: StrongOccurrenceHighlightTarget[],
  strongCode: string,
): Promise<Record<string, number[]>> {
  const out: Record<string, number[]> = {};
  for (const target of targets) out[target.id] = [];
  const code = strongCode.trim().toUpperCase();
  if (!dataPortal.isConfigured() || targets.length === 0 || !code) return out;
  await Promise.all(
    targets.map(async (target) => {
      try {
        const params = new URLSearchParams({
          select: 'token_order,strong_number,lexical_meaning,part_of_speech',
          book_id: `eq.${target.bookId}`,
          chapter: `eq.${target.chapter}`,
          verse: `eq.${target.verse}`,
          order: 'token_order.asc',
          limit: '200',
        });
        const resultado = await dataPortal.table<
          {
            strong_number: string | null;
            lexical_meaning: string | null;
            part_of_speech: string | null;
          }[]
        >('interlinear_words', params);
        if (resultado.status !== 'ok') return;
        const rows = resultado.data;
        const tokens: OrderedInterlinearToken[] = [];
        for (const row of rows) {
          const tokenCode = (row.strong_number ?? '').trim().toUpperCase();
          if (!tokenCode) continue;
          tokens.push({
            code: tokenCode,
            partOfSpeech: row.part_of_speech ?? '',
            lexicalMeaning: row.lexical_meaning ?? '',
          });
        }
        if (tokens.length === 0) return;
        const confirmed: number[] = [];
        for (const part of splitVerseWords(target.text)) {
          if (part.contentIndex === null || !part.clean) continue;
          const mapped = mapClickedWordToStrong({
            verseText: target.text,
            wordContentIndex: part.contentIndex,
            clickedWord: part.clean,
            tokens,
          });
          if (mapped === code) confirmed.push(part.contentIndex);
        }
        out[target.id] = confirmed;
      } catch {
        // Sem rede nesta ocorrência: fica sem destaque, sem travar a lista.
      }
    }),
  );
  return out;
}

/**
 * Preenche as amostras de cada ocorrência em segundo plano. Cada
 * código tem seu próprio teto de 8 s; quem estourar fica sem amostras,
 * sem bloquear os demais nem a tela.
 */
export async function enrichOccurrencesWithSamples(
  occurrences: VerseStrongOccurrence[],
): Promise<VerseStrongOccurrence[]> {
  const enriched = await Promise.all(
    occurrences.map(async (occ) => ({
      ...occ,
      samples: await fetchStrongSamples(occ.code, 3),
    })),
  );
  return enriched;
}

/**
 * Ficha de um verbete Strong, com resultado tipado do dono único:
 * falha de consulta (`error`/`not_configured`) NUNCA vira ausência.
 * Era o `catch` que devolvia `null` aqui a causa provável do defeito
 * intermitente do H7225 ("Ficha não encontrada" em falha de rede).
 */
export async function fetchStrongEntryResult(
  code: string,
): Promise<StrongEntryResult> {
  return strongService.getEntry(code);
}

/**
 * Compatibilidade: verbete, `null` só na ausência real, erro tipado
 * lançado na falha — sem apagar o erro.
 */
export async function fetchStrongEntry(
  code: string,
): Promise<StrongLexicalEntry | null> {
  return strongService.getEntryOrThrow(code);
}

// ---------------------------------------------------------------------------
// SIGNIFICADOS: definição de Strong dividida em sentidos (segmentação
// honesta, sem traduzir nem inventar)
// ---------------------------------------------------------------------------
//
// A definição vem em português quando definition_pt existe (Fase 1-PT,
// selo 'ia'/'revisada') e no inglês original nos demais verbetes. A seção
// SIGNIFICADOS do painel segmenta ESSA MESMA definição em sentidos,
// sem traduzir nada: primeiro por ";" no nível superior (fora de
// parênteses) e, se houver um só trecho, por ", " fora de parênteses —
// só quando o resultado tem 2–5 trechos curtos. Exemplos reais:
// - H7225 "the first, in place, time, order or rank (specifically, a
//   firstfruit)" → ["the first", "in place", "time", "order or rank
//   (specifically, a firstfruit)"]
// - H0430 "gods in the ordinary sense; but specifically used (in the
//   plural thus, especially with the article) of the supreme God;
//   occasionally applied by way of deference to magistrates; and
//   sometimes as a superlative" → 4 sentidos por ";"
// - H1254 "(absolutely) to create; (qualified) to cut down (a wood),
//   select, feed (as formative processes)" → 2 sentidos por ";"
// A lista numerada segue o idioma da definição, com o aviso honesto
// do status (traduzida por IA / revisada / ainda em inglês).

function splitTopLevel(text: string, separator: string): string[] {
  const parts: string[] = [];
  let depth = 0;
  let current = '';
  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    if (ch === '(') depth += 1;
    if (ch === ')') depth = Math.max(0, depth - 1);
    if (depth === 0 && text.startsWith(separator, i)) {
      parts.push(current);
      current = '';
      i += separator.length - 1;
      continue;
    }
    current += ch;
  }
  parts.push(current);
  return parts
    .map((p) => p.trim().replace(/\s+/g, ' ').replace(/[.]+$/, ''))
    .filter((p) => p.length > 0);
}

export function splitDefinitionIntoSenses(definition: string): string[] {
  const clean = (definition ?? '').trim();
  if (!clean) return [];
  const bySemicolon = splitTopLevel(clean, ';');
  if (bySemicolon.length > 1) return bySemicolon;
  const byComma = splitTopLevel(clean, ', ');
  if (
    byComma.length >= 2 &&
    byComma.length <= 5 &&
    byComma.every((p) => p.split(' ').length <= 10)
  ) {
    return byComma;
  }
  return [clean.replace(/[.]+$/, '')];
}

// ---------------------------------------------------------------------------
// Mapeamento palavra clicada → Strong por POSIÇÃO (aproximação honesta)
// ---------------------------------------------------------------------------
//
// O banco NÃO tem alinhamento palavra PT → Strong: portuguese_text é
// NULL em todos os tokens (Fase 2b) e a RPC exact_word não devolve
// strong_codes. O que existe é a posição: a n-ésima palavra de
// conteúdo do versículo em português corresponde, na maioria dos
// versículos, ao n-ésimo token de conteúdo do interlinear. Isso é uma
// APROXIMAÇÃO, não um alinhamento revisado — por isso ela só é usada
// quando passa nas duas travas abaixo; se falhar qualquer uma, devolve
// null e o painel cai para o comportamento atual (primeiro Strong).
//
// Etapa 1 — posição com duas travas: nº de palavras de conteúdo em PT
// igual ao nº de tokens de conteúdo (com Strong, sem marcadores como
// H0853 'ēt e sem classes puramente funcionais: artigo, conjunção,
// preposição, partícula) E o significado lexical em inglês do token
// na posição tem que conter a tradução em inglês da palavra clicada
// (dicionário curto abaixo). Jo 1:1, por exemplo, tem as contagens
// iguais, mas o 2º "Deus" cairia em logos — o glossário rejeita, porque
// "god" não está no gloss de logos.
// Etapa 2 — busca por glossário: quando as contagens não batem (Rm 7:2:
// 15 palavras de conteúdo em PT para 11 tokens), procura tokens cujo
// gloss contém a palavra; um único código → ele; vários → o mais
// próximo da posição clicada. Sem candidato, devolve null e o painel
// abre no 1º token de conteúdo — nunca no 1º token do versículo, que
// pode ser um artigo (G3588).
//
// Validado ao vivo contra o Supabase (11 dez 2026):
// - Gn 1:1 "Deus" → H0430 ✓ · "princípio" → H7225 ✓ · "criou" → H1254 ✓
//   · "céus" → H8064 ✓ · "terra" → H0776 ✓
// - Jo 1:1 "Deus" (1ª) → G2316 ✓ · "Verbo" (1º) → G3056 ✓ ·
//   "princípio" → G0746 ✓ · 2º "Deus" e 3º "Verbo" rejeitados (ordem
//   grega invertida: "theos ēn ho logos") → caem para o 1º Strong.
// - Rm 8:28 "Deus" → null (contagens 10 ≠ 9) → cai para o 1º Strong.

function normalizePtWord(raw: string): string {
  return raw
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/^[^a-z]+|[^a-z]+$/g, '');
}

/** Palavras que não correspondem a um token de conteúdo (artigos,
 *  preposições, conjunções, pronomes, advérbios de ligação). Formas
 *  conjugadas de ser/estar (era, estava, são) NÃO estão aqui: são
 *  verbos e correspondem a tokens (G1510 ēn, "são" = ousin). */
const PORTUGUESE_FUNCTION_WORDS = new Set([
  'o', 'a', 'os', 'as', 'um', 'uma', 'uns', 'umas',
  'de', 'do', 'da', 'dos', 'das', 'em', 'no', 'na', 'nos', 'nas',
  'por', 'pelo', 'pela', 'pelos', 'pelas', 'para', 'com', 'sem',
  'sob', 'sobre', 'entre', 'ate', 'ao', 'aos', 'as', 'a',
  'e', 'ou', 'mas', 'que', 'se', 'como', 'quando', 'onde', 'entao',
  'pois', 'logo', 'ja', 'nao', 'sim',
  'me', 'te', 'lhe', 'vos', 'lhes',
  'meu', 'minha', 'meus', 'minhas', 'seu', 'sua', 'seus', 'suas',
  'nosso', 'nossa', 'nossos', 'nossas', 'vosso', 'vossa',
  'este', 'esta', 'isto', 'esse', 'essa', 'isso',
  'aquele', 'aquela', 'aqueles', 'aquelas',
  'daquele', 'daquela', 'daqueles', 'daquelas',
  'deste', 'desta', 'desse', 'dessa',
  'quem', 'qual', 'quais', 'cada', 'todo', 'toda', 'todos', 'todas',
  'porque', 'enquanto', 'ele', 'ela', 'eles', 'elas', 'eu', 'tu',
  'voce', 'voces', 'ainda', 'nenhum', 'nenhuma', 'nada', 'ninguem',
  'nunca',
  'muito', 'muita', 'muitos', 'muitas', 'mais', 'menos',
  'apenas', 'so', 'tambem', 'porem', 'contudo', 'entretanto',
  'portanto', 'assim', 'agora', 'hoje', 'ontem', 'amanha',
  'aqui', 'ali', 'la', 'antes', 'depois', 'durante', 'contra',
  'desde', 'perante', 'apos', 'atraves', 'segundo', 'nem', 'ora',
  'quer', 'seja', 'pela', 'pelo',
]);

export function isPortugueseFunctionWord(cleanWord: string): boolean {
  // 'está'/'estão' (verbo estar) colidem com 'esta' (demonstrativo)
  // depois de remover o acento — por isso a checagem é feita COM o
  // acento original, antes de normalizar. Formas de ser/estar são
  // verbos e correspondem a tokens (G1510 eimi) — nunca funcionais.
  // (Antes, 'está' virava 'esta' e caía no conjunto de funcionais, e
  // 'é' virava 'e' — o que desalinhava o mapeamento em Rm 7:2.)
  const lower = cleanWord.toLowerCase();
  if (
    [
      'está', 'estão', 'estás', 'estamos', 'estais',
      'é', 'sou', 'és', 'somos', 'sois', 'são',
      'era', 'eram', 'fui', 'foi', 'fomos', 'foram', 'ser', 'estar',
    ].includes(lower)
  ) {
    return false;
  }
  return PORTUGUESE_FUNCTION_WORDS.has(normalizePtWord(cleanWord));
}

/** Palavra em PT → palavras-chave em inglês do glossário curto de
 *  Strong (lexical_meaning). Só as mais frequentes na Bíblia; palavra
 *  fora daqui não é mapeada — cai para o 1º Strong. */
const PT_TO_EN_GLOSS: Record<string, string[]> = {
  deus: ['god'],
  senhor: ['lord'],
  jesus: ['jesus'],
  cristo: ['christ', 'anointed'],
  espirito: ['spirit'],
  ceu: ['heaven'],
  ceus: ['heaven'],
  terra: ['earth', 'land'],
  principio: ['beginning'],
  verbo: ['word'],
  palavra: ['word'],
  criar: ['create'],
  criou: ['create'],
  filho: ['son'],
  pai: ['father'],
  mae: ['mother'],
  homem: ['man'],
  mulher: ['woman'],
  rei: ['king'],
  reino: ['kingdom'],
  fe: ['faith'],
  amor: ['love'],
  amam: ['love'],
  amar: ['love'],
  paz: ['peace'],
  vida: ['life'],
  morte: ['death'],
  dia: ['day'],
  noite: ['night'],
  agua: ['water'],
  pao: ['bread'],
  luz: ['light'],
  trevas: ['darkness'],
  pecado: ['sin'],
  justica: ['righteousness'],
  graca: ['grace'],
  igreja: ['church'],
  templo: ['temple'],
  altar: ['altar'],
  sacrificio: ['sacrifice'],
  sangue: ['blood'],
  coracao: ['heart'],
  alma: ['soul'],
  anjo: ['angel'],
  demonio: ['devil', 'demon'],
  profeta: ['prophet'],
  sacerdote: ['priest'],
  povo: ['people'],
  casa: ['house'],
  era: ['was', 'am', 'is'],
  estava: ['was'],
  sao: ['are'],
  foi: ['was'],
  sabemos: ['know'],
  todas: ['all'],
  todo: ['all'],
  bem: ['good'],
  chamados: ['called', 'call'],
  proposito: ['purpose', 'proposal'],
  lei: ['law'],
  marido: ['husband', 'man'],
  esposa: ['wife', 'woman'],
  morto: ['dead', 'die', 'death'],
  morrer: ['die', 'dead', 'death'],
  viver: ['live', 'life', 'alive'],
  vivo: ['live', 'alive'],
  vivos: ['live', 'alive'],
  livre: ['free', 'loose', 'deliver'],
  ligado: ['bind', 'bound'],
  ligada: ['bind', 'bound'],
  esta: ['is', 'was', 'am', 'are', 'be'],
  estao: ['are', 'is'],
  sujeito: ['subject', 'subjection'],
  sujeita: ['subject', 'subjection'],
  fica: ['become', 'remain'],
  ficar: ['become', 'remain'],
};

export interface VerseWordPart {
  text: string;
  isSpace: boolean;
  /** Palavra limpa (sem pontuação), vazia para espaços/pontuação pura. */
  clean: string;
  /** Índice entre as palavras de conteúdo (0-based); null se não for. */
  contentIndex: number | null;
}

function cleanVerseWord(raw: string): string {
  return raw.replace(/^[^A-Za-zÀ-ÖØ-öø-ÿ]+|[^A-Za-zÀ-ÖØ-öø-ÿ]+$/g, '').trim();
}

/**
 * Divide o texto do versículo em partes clicáveis, marcando o índice
 * de cada palavra de conteúdo. Mesma divisão que o Leitor já usava
 * (espaços fora dos botões, para não quebrar a seleção de texto).
 */
/*
 * Cache limitado da divisão de palavras (lote 2 de velocidade,
 * 14 dez 2026): o mesmo texto de versículo é dividido uma vez e
 * reaproveitado nos renders seguintes e nas ocorrências. O teto
 * cobre um capítulo longo (Salmo 119, 176 versículos) com folga
 * sem crescer sem limite numa sessão longa de leitura. Quem chama
 * só lê o resultado — nunca mutar o array nem as partes.
 */
const SPLIT_VERSE_WORDS_CACHE_LIMIT = 512;
const splitVerseWordsCache = new Map<string, VerseWordPart[]>();

export function splitVerseWords(verseText: string): VerseWordPart[] {
  const cached = splitVerseWordsCache.get(verseText);
  if (cached) {
    // Uso recente vai para o fim: a remoção tira o mais antigo.
    splitVerseWordsCache.delete(verseText);
    splitVerseWordsCache.set(verseText, cached);
    return cached;
  }
  let contentCounter = -1;
  const parts = verseText.split(/(\s+)/).map((part) => {
    if (/^\s+$/.test(part)) {
      return { text: part, isSpace: true, clean: '', contentIndex: null };
    }
    const clean = cleanVerseWord(part);
    if (!clean || isPortugueseFunctionWord(clean)) {
      return { text: part, isSpace: false, clean, contentIndex: null };
    }
    contentCounter += 1;
    return { text: part, isSpace: false, clean, contentIndex: contentCounter };
  });
  splitVerseWordsCache.set(verseText, parts);
  if (splitVerseWordsCache.size > SPLIT_VERSE_WORDS_CACHE_LIMIT) {
    const oldest = splitVerseWordsCache.keys().next().value;
    if (oldest !== undefined) splitVerseWordsCache.delete(oldest);
  }
  return parts;
}

const CONTENT_POS = new Set([
  'substantivo', 'verbo', 'adjetivo', 'adverbio', 'numeral', 'pronome',
  'interjeicao', 'participio', 'gerundio', 'infinitivo',
]);

export function isContentToken(token: OrderedInterlinearToken): boolean {
  if (!token.code || token.code === 'H0853') return false;
  const parts = token.partOfSpeech
    .split('+')
    .map((p) => normalizePtWord(p.trim()));
  return parts.some((p) => CONTENT_POS.has(p));
}

/**
 * Primeiro token de conteúdo do versículo — nunca um artigo, conjunção
 * ou outra classe puramente funcional. É o fallback honesto quando o
 * mapeamento da palavra clicada falha: antes, a aba "No original"
 * caía no 1º token do versículo, que em Rm 7:2 é G3588, o artigo "o".
 */
export function firstContentTokenCode(
  tokens: OrderedInterlinearToken[],
): string | null {
  const found = tokens.find(isContentToken);
  return found ? found.code.toUpperCase() : null;
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Mapeia a palavra clicada ao Strong do token correspondente. Devolve
 * o código ou null quando o mapeamento é ambíguo — nunca inventa
 * correspondência.
 *
 * Em duas etapas (ver o bloco de comentário acima):
 * 1) Posição, quando as contagens batem e o glossário do token na
 *    posição confirma a palavra clicada.
 * 2) Busca por glossário: tokens cujo significado em inglês contém a
 *    palavra. Um único código → ele. Vários códigos → o mais próximo
 *    da posição clicada. Isso salva versículos em que as contagens não
 *    batem (ex.: Rm 7:2, 15 palavras de conteúdo em PT para 11 tokens
 *    — artigos e repetições desalinhavam a posição e a aba caía no 1º
 *    token do versículo, G3588, o artigo "o", para "lei" e "marido").
 */
export function mapClickedWordToStrong(args: {
  verseText: string;
  wordContentIndex: number | null;
  clickedWord: string;
  tokens: OrderedInterlinearToken[];
}): string | null {
  const { verseText, wordContentIndex, clickedWord, tokens } = args;
  if (wordContentIndex === null || wordContentIndex < 0) return null;
  const keywords = PT_TO_EN_GLOSS[normalizePtWord(clickedWord)];
  if (!keywords || keywords.length === 0) return null;
  const contentTokens = tokens.filter(isContentToken);
  if (contentTokens.length === 0) return null;
  const matches = (token: OrderedInterlinearToken) => {
    const gloss = (token.lexicalMeaning ?? '').toLowerCase();
    return keywords.some((kw) =>
      new RegExp(`\\b${escapeRegExp(kw.toLowerCase())}\\b`, 'i').test(gloss),
    );
  };
  // 1) Posição, quando as contagens batem e o glossário confirma.
  const contentWords = splitVerseWords(verseText).filter(
    (p) => p.contentIndex !== null,
  );
  if (contentWords.length === contentTokens.length) {
    const mapped = contentTokens[wordContentIndex];
    if (mapped && matches(mapped)) return mapped.code.toUpperCase();
  }
  // 2) Busca por glossário, com desempate pela posição mais próxima.
  const candidates = contentTokens
    .map((token, index) => ({ token, index }))
    .filter(({ token }) => matches(token));
  if (candidates.length === 0) return null;
  const distinct = new Set(
    candidates.map(({ token }) => token.code.toUpperCase()),
  );
  if (distinct.size === 1) return candidates[0].token.code.toUpperCase();
  candidates.sort(
    (a, b) =>
      Math.abs(a.index - wordContentIndex) -
        Math.abs(b.index - wordContentIndex) || a.index - b.index,
  );
  return candidates[0].token.code.toUpperCase();
}
