export type StrongLexiconArea = 'hebraico' | 'grego';

export type StrongSearchMode = 'all' | 'code' | 'original' | 'portuguese';

export interface StrongOccurrenceItem {
  id: string;
  reference: string;
  bookName: string;
  chapter: number;
  verse: number;
  snippetNote: string;
}

export interface StrongDerivedRelation {
  code: string;
  originalWord: string;
  transliteration: string;
  relationLabel: string;
}

export interface StrongLexicalEntry {
  code: string;
  numericId: number;
  area: StrongLexiconArea;
  originalWord: string;
  scriptText: string;
  transliteration: string;
  pronunciation: string;
  rootInfo: string;
  rootCode?: string;
  partOfSpeech: string;
  definition: string;
  /** Origem da definição em português (Fase 1-PT): 'ia' = traduzida por IA,
   * não revisada; 'revisada' = revisada por especialista; null/ausente =
   * sem tradução, definição no inglês original de Strong. */
  definitionPtStatus?: 'ia' | 'revisada' | null;
  occurrences: StrongOccurrenceItem[];
  /** Total real de ocorrências no interlinear (occurrences_count da
   * base, via RPC ot/ntOccurrencesCount). Ausente nas amostras demo. */
  occurrencesCount?: number;
  derivedWords: StrongDerivedRelation[];
  isDemonstrativeSample: boolean;
  sourceNotice: string;
}

export const HEBREW_MAX_ID = 8674;
export const GREEK_MAX_ID = 5624;

/**
 * FONTE PRIMÁRIA (desde dez/2026): base Strong real no Supabase
 * (`strong_entries`, 14.197 verbetes) via RPCs `dalet_hebrew_lexicon_search`
 * e `dalet_greek_lexicon_search` — ver `fetchStrongEntryFromSupabase` e
 * `searchStrongEntriesFromSupabase` abaixo.
 *
 * As amostras abaixo são APENAS FALLBACK: usadas somente quando o Supabase
 * NÃO está configurado (sem VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY)
 * ou quando a RPC falha (rede/HTTP). Nunca são a fonte principal quando
 * a base real está disponível. Ver AJUSTE-BASE-NOVA.md.
 *
 * Amostras estruturais identificadas explicitamente como conteúdo
 * demonstrativo, sem atribuição de definições proprietárias ou não
 * verificadas.
 */
const DEMONSTRATIVE_ENTRIES: StrongLexicalEntry[] = [
  // Hebraico (H0001 - H8674)
  {
    code: 'H0001',
    numericId: 1,
    area: 'hebraico',
    originalWord: 'אָב',
    scriptText: 'אָב',
    transliteration: 'ʼāb',
    pronunciation: 'av (demonstração fonética)',
    rootInfo: 'Raiz primária semítica (estrutura demonstrativa)',
    partOfSpeech: 'Substantivo masculino',
    definition:
      '[Demonstração estrutural] Termo referente a pai, ancestral, fundador ou cabeça de família. A definição integral depende da integração com dicionário licenciado.',
    occurrences: [
      {
        id: 'occ-h0001-1',
        reference: 'Gênesis 2:24',
        bookName: 'Gênesis',
        chapter: 2,
        verse: 24,
        snippetNote: 'Ocorrência estrutural demonstrativa no Pentateuco.',
      },
      {
        id: 'occ-h0001-2',
        reference: 'Êxodo 20:12',
        bookName: 'Êxodo',
        chapter: 20,
        verse: 12,
        snippetNote: 'Ocorrência estrutural demonstrativa no Decálogo.',
      },
    ],
    derivedWords: [
      {
        code: 'H0002',
        originalWord: 'אַב',
        transliteration: 'ʼab',
        relationLabel: 'Correspondente aramaico (demonstração)',
      },
    ],
    isDemonstrativeSample: true,
    sourceNotice:
      'Entrada demonstrativa para exibição da estrutura lexical. Aguardando integração com dicionário hebraico licenciado.',
  },
  {
    code: 'H1254',
    numericId: 1254,
    area: 'hebraico',
    originalWord: 'בָּרָא',
    scriptText: 'בָּרָא',
    transliteration: 'bārāʼ',
    pronunciation: 'ba-rá (demonstração fonética)',
    rootInfo: 'Raiz verbal trilítera ב-ר-א (b-r-ʼ)',
    partOfSpeech: 'Verbo',
    definition:
      '[Demonstração estrutural] Verbo associado a criar, formar ou produzir algo novo. O verbete completo será carregado após integração com base léxica licenciada.',
    occurrences: [
      {
        id: 'occ-h1254-1',
        reference: 'Gênesis 1:1',
        bookName: 'Gênesis',
        chapter: 1,
        verse: 1,
        snippetNote: 'Ocorrência estrutural demonstrativa na narrativa da criação.',
      },
      {
        id: 'occ-h1254-2',
        reference: 'Isaías 40:28',
        bookName: 'Isaías',
        chapter: 40,
        verse: 28,
        snippetNote: 'Ocorrência estrutural demonstrativa nos escritos proféticos.',
      },
    ],
    derivedWords: [
      {
        code: 'H1278',
        originalWord: 'בְּרִיאָה',
        transliteration: 'bərîʼâ',
        relationLabel: 'Derivação nominal (demonstração)',
      },
    ],
    isDemonstrativeSample: true,
    sourceNotice:
      'Entrada demonstrativa para exibição da estrutura lexical. Aguardando integração com dicionário hebraico licenciado.',
  },
  {
    code: 'H1696',
    numericId: 1696,
    area: 'hebraico',
    originalWord: 'דָּבַר',
    scriptText: 'דָּבַר',
    transliteration: 'dābar',
    pronunciation: 'da-var (demonstração fonética)',
    rootInfo: 'Raiz verbal primária ד-ב-ר (d-b-r)',
    partOfSpeech: 'Verbo',
    definition:
      '[Demonstração estrutural] Verbo ligado ao ato de falar, declarar ou pronunciar palavras. Conteúdo provisório até conexão com dicionário licenciado.',
    occurrences: [
      {
        id: 'occ-h1696-1',
        reference: 'Êxodo 20:1',
        bookName: 'Êxodo',
        chapter: 20,
        verse: 1,
        snippetNote: 'Ocorrência estrutural demonstrativa.',
      },
    ],
    derivedWords: [
      {
        code: 'H1697',
        originalWord: 'דָּבָר',
        transliteration: 'dābār',
        relationLabel: 'Substantivo derivado da raiz ד-ב-ר',
      },
    ],
    isDemonstrativeSample: true,
    sourceNotice:
      'Entrada demonstrativa para exibição da estrutura lexical. Aguardando integração com dicionário hebraico licenciado.',
  },
  {
    code: 'H1697',
    numericId: 1697,
    area: 'hebraico',
    originalWord: 'דָּבָר',
    scriptText: 'דָּבָר',
    transliteration: 'dābār',
    pronunciation: 'da-vár (demonstração fonética)',
    rootInfo: 'Derivado da raiz ד-ב-ר (H1696)',
    rootCode: 'H1696',
    partOfSpeech: 'Substantivo masculino',
    definition:
      '[Demonstração estrutural] Palavra, fala, assunto, decreto ou acontecimento. Definição técnica integral será exibida via dicionário licenciado.',
    occurrences: [
      {
        id: 'occ-h1697-1',
        reference: 'Salmos 119:105',
        bookName: 'Salmos',
        chapter: 119,
        verse: 105,
        snippetNote: 'Ocorrência estrutural demonstrativa na literatura poética.',
      },
      {
        id: 'occ-h1697-2',
        reference: 'Isaías 40:8',
        bookName: 'Isaías',
        chapter: 40,
        verse: 8,
        snippetNote: 'Ocorrência estrutural demonstrativa nos Profetas Maiores.',
      },
    ],
    derivedWords: [
      {
        code: 'H1696',
        originalWord: 'דָּבַר',
        transliteration: 'dābar',
        relationLabel: 'Verbo raiz relacionado',
      },
    ],
    isDemonstrativeSample: true,
    sourceNotice:
      'Entrada demonstrativa para exibição da estrutura lexical. Aguardando integração com dicionário hebraico licenciado.',
  },

  // Grego (G0001 - G5624)
  {
    code: 'G0026',
    numericId: 26,
    area: 'grego',
    originalWord: 'ἀγάπη',
    scriptText: 'ἀγάπη',
    transliteration: 'agápē',
    pronunciation: 'a-gá-pê (demonstração fonética)',
    rootInfo: 'Relacionado ao radical verbal ἀγαπάω (G0025)',
    rootCode: 'G0025',
    partOfSpeech: 'Substantivo feminino',
    definition:
      '[Demonstração estrutural] Amor abnegado, benevolência, afeição deliberada. A definição lexicográfica completa aguarda base licenciada.',
    occurrences: [
      {
        id: 'occ-g0026-1',
        reference: '1 Coríntios 13:4',
        bookName: '1 Coríntios',
        chapter: 13,
        verse: 4,
        snippetNote: 'Ocorrência estrutural demonstrativa nas Cartas de Paulo.',
      },
      {
        id: 'occ-g0026-2',
        reference: '1 João 4:8',
        bookName: '1 João',
        chapter: 4,
        verse: 8,
        snippetNote: 'Ocorrência estrutural demonstrativa nas Cartas Gerais.',
      },
    ],
    derivedWords: [
      {
        code: 'G0025',
        originalWord: 'ἀγαπάω',
        transliteration: 'agapáō',
        relationLabel: 'Verbo correspondente (demonstração)',
      },
      {
        code: 'G0027',
        originalWord: 'ἀγαπητός',
        transliteration: 'agapētós',
        relationLabel: 'Adjetivo derivado (demonstração)',
      },
    ],
    isDemonstrativeSample: true,
    sourceNotice:
      'Entrada demonstrativa para exibição da estrutura lexical. Aguardando integração com dicionário grego licenciado.',
  },
  {
    code: 'G2316',
    numericId: 2316,
    area: 'grego',
    originalWord: 'θεός',
    scriptText: 'θεός',
    transliteration: 'theós',
    pronunciation: 'the-ós (demonstração fonética)',
    rootInfo: 'Substantivo grego primário (estrutura demonstrativa)',
    partOfSpeech: 'Substantivo masculino',
    definition:
      '[Demonstração estrutural] Divindade; no Novo Testamento, referência ao Deus único. Definição completa condicionada à base lexical licenciada.',
    occurrences: [
      {
        id: 'occ-g2316-1',
        reference: 'João 1:1',
        bookName: 'João',
        chapter: 1,
        verse: 1,
        snippetNote: 'Ocorrência estrutural demonstrativa no Evangelho de João.',
      },
      {
        id: 'occ-g2316-2',
        reference: 'Romanos 8:1',
        bookName: 'Romanos',
        chapter: 8,
        verse: 1,
        snippetNote: 'Ocorrência estrutural demonstrativa em Romanos.',
      },
    ],
    derivedWords: [
      {
        code: 'G2304',
        originalWord: 'θεῖος',
        transliteration: 'theîos',
        relationLabel: 'Adjetivo relacionado (demonstração)',
      },
    ],
    isDemonstrativeSample: true,
    sourceNotice:
      'Entrada demonstrativa para exibição da estrutura lexical. Aguardando integração com dicionário grego licenciado.',
  },
  {
    code: 'G3056',
    numericId: 3056,
    area: 'grego',
    originalWord: 'λόγος',
    scriptText: 'λόγος',
    transliteration: 'lógos',
    pronunciation: 'ló-gos (demonstração fonética)',
    rootInfo: 'Derivado do verbo λέγω (G3004)',
    rootCode: 'G3004',
    partOfSpeech: 'Substantivo masculino',
    definition:
      '[Demonstração estrutural] Palavra, discurso, mensagem, razão ou relato. Verbete completo será carregado após integração com dicionário licenciado.',
    occurrences: [
      {
        id: 'occ-g3056-1',
        reference: 'João 1:1',
        bookName: 'João',
        chapter: 1,
        verse: 1,
        snippetNote: 'Ocorrência estrutural demonstrativa no prólogo joanino.',
      },
      {
        id: 'occ-g3056-2',
        reference: 'Hebreus 4:12',
        bookName: 'Hebreus',
        chapter: 4,
        verse: 12,
        snippetNote: 'Ocorrência estrutural demonstrativa em Hebreus.',
      },
    ],
    derivedWords: [
      {
        code: 'G3004',
        originalWord: 'λέγω',
        transliteration: 'légō',
        relationLabel: 'Verbo raiz relacionado (demonstração)',
      },
      {
        code: 'G3049',
        originalWord: 'λογίζομαι',
        transliteration: 'logízomai',
        relationLabel: 'Forma cognata (demonstração)',
      },
    ],
    isDemonstrativeSample: true,
    sourceNotice:
      'Entrada demonstrativa para exibição da estrutura lexical. Aguardando integração com dicionário grego licenciado.',
  },
  {
    code: 'G5485',
    numericId: 5485,
    area: 'grego',
    originalWord: 'χάρις',
    scriptText: 'χάρις',
    transliteration: 'cháris',
    pronunciation: 'khá-ris (demonstração fonética)',
    rootInfo: 'Relacionado ao radical χαίρω (G5463)',
    rootCode: 'G5463',
    partOfSpeech: 'Substantivo feminino',
    definition:
      '[Demonstração estrutural] Graça, favor imerecido, benignidade ou dádiva. Conteúdo demonstrativo até a integração com dicionário grego licenciado.',
    occurrences: [
      {
        id: 'occ-g5485-1',
        reference: 'Efésios 2:8',
        bookName: 'Efésios',
        chapter: 2,
        verse: 8,
        snippetNote: 'Ocorrência estrutural demonstrativa em Efésios.',
      },
    ],
    derivedWords: [
      {
        code: 'G5486',
        originalWord: 'χάρισμα',
        transliteration: 'chárisma',
        relationLabel: 'Substantivo derivado (demonstração)',
      },
    ],
    isDemonstrativeSample: true,
    sourceNotice:
      'Entrada demonstrativa para exibição da estrutura lexical. Aguardando integração com dicionário grego licenciado.',
  },
];

/**
 * Normaliza um identificador Strong válido (H0001-H8674 ou G0001-G5624).
 */
export function parseStrongCode(
  input: string,
  fallbackArea?: StrongLexiconArea,
): { code: string; area: StrongLexiconArea; numericId: number } | null {
  const cleaned = input.trim().toUpperCase();
  if (!cleaned) return null;

  const match = cleaned.match(/^([HG])?(\d{1,4})$/);
  if (!match) return null;

  const prefix = (match[1] as 'H' | 'G' | undefined) ?? (fallbackArea === 'grego' ? 'G' : 'H');
  const num = Number(match[2]);
  const maxId = prefix === 'H' ? HEBREW_MAX_ID : GREEK_MAX_ID;

  if (!Number.isInteger(num) || num < 1 || num > maxId) {
    return null;
  }

  return {
    code: `${prefix}${String(num).padStart(4, '0')}`,
    area: prefix === 'H' ? 'hebraico' : 'grego',
    numericId: num,
  };
}

/**
 * Acesso à base Strong REAL no Supabase (RPCs criadas em
 * `supabase/migrations/002_strong_rpcs.sql`). Lê apenas as variáveis
 * públicas VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY — nunca service_role.
 * Lança erro em falha de rede/HTTP para que o chamador caia para o
 * acervo demonstrativo (fallback) — um RPC que responde com 0 itens NÃO
 * é erro: significa apenas que não há resultado para a busca.
 */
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

export function isSupabaseConfigured(): boolean {
  return readSupabaseConfig() !== null;
}

interface RpcLexiconItem {
  id: string;
  hebrewWord?: string;
  greekWord?: string;
  transliteration?: string;
  pronunciation?: string;
  root?: {
    consonants?: string;
    transliteration?: string;
    status?: string;
    note?: string;
    identifiable?: boolean;
    rootForm?: string;
  };
  lexicalDefinitions?: string[];
  definitionPtStatus?: 'ia' | 'revisada' | null;
  partOfSpeech?: string;
  otOccurrencesCount?: number;
  ntOccurrencesCount?: number;
  derivedWords?: Array<{
    hebrewWord?: string;
    greekWord?: string;
    transliteration?: string;
    strongNumber?: string;
    relationNote?: string;
  }>;
  strongNumbers?: string[];
  lexicalSource?: {
    sourceName?: string;
    licenseType?: string;
    verificationNote?: string;
    isDemonstrativeSpecimen?: boolean;
  };
  lexicalSources?: Array<{ sourceName?: string; summaryNote?: string }>;
}

function mapRpcItemToEntry(item: RpcLexiconItem): StrongLexicalEntry {
  const code = item.id.toUpperCase();
  const area: StrongLexiconArea = code.startsWith('G') ? 'grego' : 'hebraico';
  const originalWord = item.hebrewWord ?? item.greekWord ?? code;
  const pronunciation = item.pronunciation?.trim()
    ? item.pronunciation
    : 'Pronúncia não informada';
  const root = item.root;
  const rootInfo =
    root?.consonants?.trim()
      ? `Raiz ${root.consonants}${root.transliteration ? ` (${root.transliteration})` : ''}`
      : (root?.note ?? 'Raiz ainda não mapeada nesta base.');
  // A RPC monta `derivedWords` a partir de root_code; o derivado cuja
  // nota é de raiz/derivação carrega o código da raiz.
  const rootDerived = item.derivedWords?.find((d) =>
    (d.relationNote ?? '').startsWith('Raiz/derivação'),
  );
  const verificationNote =
    item.lexicalSource?.verificationNote ??
    item.lexicalSources?.[0]?.summaryNote ??
    '';
  const sourceName =
    item.lexicalSource?.sourceName ??
    item.lexicalSources?.[0]?.sourceName ??
    'Strong — Open Scriptures (domínio público)';
  const definition =
    item.lexicalDefinitions?.[0] ?? 'Definição não disponível nesta edição.';
  return {
    code,
    numericId: Number(code.slice(1)) || 0,
    area,
    originalWord,
    scriptText: originalWord,
    transliteration: item.transliteration ?? '',
    pronunciation,
    rootInfo,
    rootCode: rootDerived?.strongNumber,
    partOfSpeech: item.partOfSpeech ?? 'Não classificado',
    definition,
    definitionPtStatus: item.definitionPtStatus ?? null,
    occurrences: [],
    occurrencesCount: item.otOccurrencesCount ?? item.ntOccurrencesCount,
    derivedWords: (item.derivedWords ?? []).map((d) => ({
      code: d.strongNumber ?? '',
      originalWord: d.hebrewWord ?? d.greekWord ?? '',
      transliteration: d.transliteration ?? '',
      relationLabel: d.relationNote ?? '',
    })),
    isDemonstrativeSample: false,
    // Com definition_pt (Fase 1-PT), a RPC devolve a definição em
    // português e o status dela; sem PT, devolve o inglês original.
    // O aviso honesto da RPC é exibido na ficha nos dois casos.
    sourceNotice: verificationNote
      ? `${verificationNote} Fonte: ${sourceName}.`
      : `Fonte: ${sourceName}. Definição original em inglês (Strong); tradução para o português ainda não revisada.`,
  };
}

async function callLexiconRpc(
  area: StrongLexiconArea,
  term: string,
  mode: string,
  limit: number,
  offset: number,
  signal?: AbortSignal,
): Promise<{ items: RpcLexiconItem[]; totalCount: number }> {
  const config = readSupabaseConfig();
  if (!config) throw new Error('Supabase não configurado.');
  const rpc =
    area === 'hebraico'
      ? 'dalet_hebrew_lexicon_search'
      : 'dalet_greek_lexicon_search';
  const res = await fetch(`${config.url}/rest/v1/rpc/${rpc}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      apikey: config.anonKey,
      Authorization: `Bearer ${config.anonKey}`,
    },
    body: JSON.stringify({
      p_term: term.trim(),
      p_mode: mode,
      p_pos: null,
      p_limit: limit,
      p_offset: offset,
    }),
    signal,
  });
  if (!res.ok) {
    throw new Error(`RPC ${rpc} retornou HTTP ${res.status}.`);
  }
  const payload = (await res.json()) as {
    items?: RpcLexiconItem[];
    total_count?: number;
  };
  const items = Array.isArray(payload?.items) ? payload.items : [];
  return {
    items,
    totalCount:
      typeof payload?.total_count === 'number' ? payload.total_count : items.length,
  };
}

// Cache compartilhado em memória, por código normalizado (ex.: 'H7225'),
// para todos os chamadores desta função (Leitor, Dicionário, Exegese):
// a mesma ficha não é buscada de novo na rede a cada abertura. Guarda a
// Promise, então pedidos simultâneos do mesmo código viram uma consulta
// só. Falha NÃO fica guardada: se a consulta rejeitar, a entrada sai do
// cache e a próxima tentativa consulta de novo (comportamento atual).
// Resultado null (código válido fora da base) fica guardado, pois é
// resposta definitiva da base. Teto simples com saída do mais antigo.
const STRONG_ENTRY_CACHE_MAX = 200;
const strongEntryCache = new Map<
  string,
  Promise<StrongLexicalEntry | null>
>();

/**
 * Busca UM verbete na base Strong real, por código (ex.: 'H1254', 'G3056').
 * Lança erro se o Supabase não estiver configurado ou a RPC falhar.
 * Retorna null quando o código é válido mas não existe na base
 * (ex.: números gregos nunca atribuídos por Strong, como G2717).
 */
export async function fetchStrongEntryFromSupabase(
  code: string,
): Promise<StrongLexicalEntry | null> {
  const parsed = parseStrongCode(code);
  if (!parsed) return null;

  const cached = strongEntryCache.get(parsed.code);
  if (cached) return cached;

  const request = (async (): Promise<StrongLexicalEntry | null> => {
    const { items } = await callLexiconRpc(parsed.area, parsed.code, 'strong', 1, 0);
    const found = items.find((item) => item.id.toUpperCase() === parsed.code);
    return found ? mapRpcItemToEntry(found) : null;
  })();

  if (strongEntryCache.size >= STRONG_ENTRY_CACHE_MAX) {
    const oldestKey = strongEntryCache.keys().next().value;
    if (oldestKey) {
      strongEntryCache.delete(oldestKey);
    }
  }
  strongEntryCache.set(parsed.code, request);
  request.catch(() => {
    if (strongEntryCache.get(parsed.code) === request) {
      strongEntryCache.delete(parsed.code);
    }
  });
  return request;
}

/**
 * Pesquisa na base Strong real. O modo do Dicionário é traduzido para o
 * modo da RPC: 'code' -> 'strong', 'original' -> 'hebrew'/'greek',
 * 'portuguese' -> 'portuguese', 'all' -> 'all'. Lança erro se o Supabase
 * não estiver configurado ou a RPC falhar (para o chamador usar o
 * fallback demonstrativo); 0 resultados NÃO é erro.
 */
export async function searchStrongEntriesFromSupabase(
  area: StrongLexiconArea,
  query: string,
  mode: StrongSearchMode,
  pageSize = 20,
  signal?: AbortSignal,
): Promise<{ entries: StrongLexicalEntry[]; totalCount: number }> {
  const rpcMode =
    mode === 'code'
      ? 'strong'
      : mode === 'original'
        ? area === 'hebraico'
          ? 'hebrew'
          : 'greek'
        : mode;
  const { items, totalCount } = await callLexiconRpc(
    area,
    query,
    rpcMode,
    pageSize,
    0,
    signal,
  );
  return { entries: items.map(mapRpcItemToEntry), totalCount };
}

/**
 * Retorna a entrada lexical demonstrativa se disponível, ou constrói a ficha estrutural
 * transparente para qualquer código válido dentro de H0001–H8674 ou G0001–G5624,
 * sem inventar definições sem fonte.
 * FALLBACK APENAS: use `fetchStrongEntryFromSupabase` primeiro quando o
 * Supabase estiver configurado; esta função só é fonte quando não há base.
 */
export function resolveStrongEntry(code: string): StrongLexicalEntry | null {
  const parsed = parseStrongCode(code);
  if (!parsed) return null;

  const found = DEMONSTRATIVE_ENTRIES.find((entry) => entry.code === parsed.code);
  if (found) return found;

  const isHebrew = parsed.area === 'hebraico';
  return {
    code: parsed.code,
    numericId: parsed.numericId,
    area: parsed.area,
    originalWord: 'Aguardando dicionário licenciado',
    scriptText: isHebrew ? '— (Escrita hebraica não conectada)' : '— (Escrita grega não conectada)',
    transliteration: 'Não atribuída sem fonte',
    pronunciation: 'Não atribuída sem fonte',
    rootInfo: 'Disponível após integração com base etimológica licenciada',
    partOfSpeech: 'Não atribuída sem fonte',
    definition:
      'Entrada lexical estrutural preparada para o identificador solicitado. Nenhuma definição foi inventada ou copiada de bases proprietárias; o conteúdo integral será exibido após a conexão de um dicionário licenciado.',
    occurrences: [],
    derivedWords: [],
    isDemonstrativeSample: false,
    sourceNotice: `Identificador válido (${parsed.code} dentro da faixa ${
      isHebrew ? 'H0001–H8674' : 'G0001–G5624'
    }). Aguardando integração com dicionário licenciado.`,
  };
}

export function getDemonstrativeEntriesByArea(
  area: StrongLexiconArea,
): StrongLexicalEntry[] {
  return DEMONSTRATIVE_ENTRIES.filter((entry) => entry.area === area);
}

/**
 * Pesquisa nas amostras demonstrativas por código Strong, palavra original ou significado em português.
 * FALLBACK APENAS: use `searchStrongEntriesFromSupabase` primeiro quando o
 * Supabase estiver configurado; esta função só é fonte quando não há base
 * ou quando a RPC falha.
 */
export function searchStrongEntries(
  area: StrongLexiconArea,
  query: string,
  mode: StrongSearchMode,
): { entries: StrongLexicalEntry[]; directParsedEntry: StrongLexicalEntry | null } {
  const trimmed = query.trim();
  const areaEntries = getDemonstrativeEntriesByArea(area);

  if (!trimmed) {
    return { entries: areaEntries, directParsedEntry: null };
  }

  const parsedCode =
    mode === 'code' || mode === 'all' ? parseStrongCode(trimmed, area) : null;
  const directParsedEntry =
    parsedCode && parsedCode.area === area ? resolveStrongEntry(parsedCode.code) : null;

  const qLower = trimmed.toLowerCase();

  const matches = areaEntries.filter((entry) => {
    if (mode === 'code') {
      return (
        entry.code.toLowerCase().includes(qLower) ||
        (parsedCode ? entry.code === parsedCode.code : false)
      );
    }
    if (mode === 'original') {
      return (
        entry.originalWord.toLowerCase().includes(qLower) ||
        entry.scriptText.toLowerCase().includes(qLower) ||
        entry.transliteration.toLowerCase().includes(qLower)
      );
    }
    if (mode === 'portuguese') {
      return (
        entry.definition.toLowerCase().includes(qLower) ||
        entry.partOfSpeech.toLowerCase().includes(qLower)
      );
    }
    return (
      entry.code.toLowerCase().includes(qLower) ||
      (parsedCode ? entry.code === parsedCode.code : false) ||
      entry.originalWord.toLowerCase().includes(qLower) ||
      entry.transliteration.toLowerCase().includes(qLower) ||
      entry.definition.toLowerCase().includes(qLower)
    );
  });

  return { entries: matches, directParsedEntry };
}
