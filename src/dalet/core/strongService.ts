/**
 * Strong com dono único (Lote 4 do isolamento do core, 15 dez 2026).
 *
 * Único lugar do cliente que consulta a base Strong real: verbete por
 * código, busca por código/original/português, linhas da tabela
 * `strong_entries` (categoria, raiz, definição PT, contagem de
 * ocorrências) e as RPCs de léxico hebraico/grego. Tudo sobre o portal
 * de dados do core (Lote 3), com cache e erro tipado.
 *
 * O resultado separa as situações que antes se confundiam:
 * - `ok`: verbete encontrado;
 * - `absent`: a base respondeu e o código não existe nela (ex.: número
 *   grego nunca atribuído, G2717) — ausência de verdade;
 * - `invalid`: código fora do formato/faixa Strong, sem consulta;
 * - `not_configured` / `error`: a consulta não pôde ser feita ou falhou
 *   (rede, HTTP, cancelamento) — NUNCA vira "ficha não encontrada".
 *
 * Era essa confusão — `fetchStrongEntry` apagava qualquer erro e
 * devolvia vazio — a causa provável do defeito intermitente do H7225
 * ("princípio", Gênesis 1:1) em 13 dez 2026.
 *
 * O servidor (`api/`) continua fronteira separada, com variáveis de
 * servidor próprias; ele consulta a mesma tabela pela sua via e não
 * importa este serviço (a cerca proíbe `api/` → `core/`). O contrato
 * compartilhado é só o formato da base (tabela e RPCs), documentado
 * aqui e em CORE-FRONTIERAS.md.
 *
 * As amostras demonstrativas NÃO moram aqui: são fallback de tela e
 * continuam em `services/strongLexiconService.ts`, que reexporta os
 * tipos e delega as consultas para este dono.
 */
import {
  dataPortal,
  DataPortalError,
  type DataPortal,
  type DataResult,
} from './dataPortal';
import {
  buscarStrongLocal,
  carregarStrongLocal,
  linhasStrongLocal,
  type LinhaStrongLocal,
} from './downloadsOfflineLeitura';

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
  /** Origem da definição em português: 'ia' = traduzida por IA, não
   * revisada; 'revisada' = revisada por especialista; null/ausente =
   * sem tradução, definição no inglês original de Strong. */
  definitionPtStatus?: 'ia' | 'revisada' | null;
  occurrences: StrongOccurrenceItem[];
  /** Total real de ocorrências no interlinear (occurrences_count). */
  occurrencesCount?: number;
  derivedWords: StrongDerivedRelation[];
  isDemonstrativeSample: boolean;
  sourceNotice: string;
}

export const HEBREW_MAX_ID = 8674;
export const GREEK_MAX_ID = 5624;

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

  const prefix =
    (match[1] as 'H' | 'G' | undefined) ??
    (fallbackArea === 'grego' ? 'G' : 'H');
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

/** Resultado tipado da busca de um verbete: falha ≠ ausência. */
export type StrongEntryResult =
  | { status: 'ok'; entry: StrongLexicalEntry }
  | { status: 'absent'; code: string }
  | { status: 'invalid'; code: string }
  | { status: 'not_configured'; error: DataPortalError }
  | { status: 'error'; error: DataPortalError };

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
  const rootInfo = root?.consonants?.trim()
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
    item.lexicalDefinitions?.[0] ?? 'Sem definição.';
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
    // Com definition_pt, a RPC devolve a definição em português e o
    // status dela; sem PT, devolve o inglês original. O aviso honesto
    // da RPC é exibido na ficha nos dois casos.
    sourceNotice: verificationNote
      ? `${verificationNote} Fonte: ${sourceName}.`
      : `Fonte: ${sourceName}. Definição original em inglês (Strong); tradução para o português ainda não revisada.`,
  };
}

export interface StrongLexiconSearchRaw<TItem> {
  items: TItem[];
  totalCount: number;
}

const STRONG_ENTRY_CACHE_MAX = 200;

export function createStrongService(portal: DataPortal = dataPortal) {
  // Cache compartilhado em memória, por código normalizado, para todos
  // os chamadores (ficha, Dicionário, Workspace, Exegese, assistente):
  // a mesma ficha não é buscada de novo a cada abertura e pedidos
  // simultâneos viram uma consulta só. Falha NÃO fica guardada: a
  // próxima tentativa consulta de novo. Ausência fica guardada, pois é
  // resposta definitiva da base. Teto simples, sai o mais antigo.
  const entryCache = new Map<string, Promise<StrongEntryResult>>();

  function isConfigured(): boolean {
    return portal.isConfigured();
  }

  /**
   * RPC de léxico crua, no formato que os provedores de Léxico
   * Hebraico/Grego já consomem. Resultado do portal sem tradução:
   * quem chama decide o fallback, sem confundir falha com ausência.
   */
  async function searchLexiconRaw<TItem>(args: {
    area: StrongLexiconArea;
    term: string;
    mode: string;
    limit: number;
    offset: number;
    partOfSpeech?: string | null;
    signal?: AbortSignal;
  }): Promise<DataResult<StrongLexiconSearchRaw<TItem>>> {
    // Pacote Estudo baixado: a ficha e a busca respondem do
    // aparelho, sem rede (Fase 2 offline). Sem pacote, segue o
    // caminho de sempre — e sem rede a falha continua honesta,
    // nunca vira ausência.
    const locais = await carregarStrongLocal(args.area);
    if (locais) {
      const resultado = buscarStrongLocal(locais, {
        area: args.area,
        term: args.term,
        mode: args.mode,
        limit: args.limit,
        offset: args.offset,
        partOfSpeech: args.partOfSpeech ?? null,
      });
      return {
        status: 'ok',
        httpStatus: 200,
        headers: new Headers(),
        data: {
          items: resultado.items as unknown as TItem[],
          totalCount: resultado.totalCount,
        },
      };
    }
    const rpc =
      args.area === 'hebraico'
        ? 'dalet_hebrew_lexicon_search'
        : 'dalet_greek_lexicon_search';
    const resultado = await portal.rpc<{
      items?: TItem[];
      total_count?: number;
    }>(
      rpc,
      {
        p_term: args.term.trim(),
        p_mode: args.mode,
        p_pos: args.partOfSpeech ?? null,
        p_limit: args.limit,
        p_offset: args.offset,
      },
      { signal: args.signal },
    );
    if (resultado.status !== 'ok') return resultado;
    const items = Array.isArray(resultado.data?.items)
      ? resultado.data.items
      : [];
    return {
      status: 'ok',
      httpStatus: resultado.httpStatus,
      headers: resultado.headers,
      data: {
        items,
        totalCount:
          typeof resultado.data?.total_count === 'number'
            ? resultado.data.total_count
            : items.length,
      },
    };
  }

  async function fetchEntryUncached(
    code: string,
    area: StrongLexiconArea,
  ): Promise<StrongEntryResult> {
    const resultado = await searchLexiconRaw<RpcLexiconItem>({
      area,
      term: code,
      mode: 'strong',
      limit: 1,
      offset: 0,
    });
    if (resultado.status === 'not_configured') {
      return {
        status: 'not_configured',
        error: new DataPortalError(
          'not_configured',
          'Não consegui carregar agora. Tente de novo.',
        ),
      };
    }
    if (resultado.status === 'absent') {
      // A RPC em si não existe/retornou 404: é falha de consulta, não
      // ausência do verbete.
      return {
        status: 'error',
        error: new DataPortalError(
          'http',
          `RPC de léxico retornou HTTP ${resultado.httpStatus}.`,
          { status: resultado.httpStatus },
        ),
      };
    }
    if (resultado.status === 'error') {
      const rpc =
        area === 'hebraico'
          ? 'dalet_hebrew_lexicon_search'
          : 'dalet_greek_lexicon_search';
      return {
        status: 'error',
        error:
          resultado.error.kind === 'http'
            ? new DataPortalError(
                'http',
                `RPC ${rpc} retornou HTTP ${resultado.error.status}.`,
                { status: resultado.error.status, cause: resultado.error },
              )
            : resultado.error,
      };
    }
    const found = resultado.data.items.find(
      (item) => item.id.toUpperCase() === code,
    );
    return found
      ? { status: 'ok', entry: mapRpcItemToEntry(found) }
      : { status: 'absent', code };
  }

  /** Verbete por código, com resultado tipado (falha ≠ ausência). */
  function getEntry(code: string): Promise<StrongEntryResult> {
    const parsed = parseStrongCode(code);
    if (!parsed) {
      return Promise.resolve({ status: 'invalid', code: code.trim() });
    }
    const cached = entryCache.get(parsed.code);
    if (cached) return cached;

    const request = fetchEntryUncached(parsed.code, parsed.area);
    if (entryCache.size >= STRONG_ENTRY_CACHE_MAX) {
      const oldestKey = entryCache.keys().next().value;
      if (oldestKey) entryCache.delete(oldestKey);
    }
    entryCache.set(parsed.code, request);
    request.then((result) => {
      // Falha e falta de configuração não ficam guardadas: tentar de
      // novo consulta de verdade.
      if (
        (result.status === 'error' || result.status === 'not_configured') &&
        entryCache.get(parsed.code) === request
      ) {
        entryCache.delete(parsed.code);
      }
    });
    return request;
  }

  /**
   * Compatibilidade com quem já tratava falha com exceção: devolve o
   * verbete, `null` só na ausência real, e lança o erro tipado na
   * falha. Nunca apaga o erro.
   */
  async function getEntryOrThrow(
    code: string,
  ): Promise<StrongLexicalEntry | null> {
    const result = await getEntry(code);
    if (result.status === 'ok') return result.entry;
    if (result.status === 'absent' || result.status === 'invalid') {
      return null;
    }
    throw result.error;
  }

  /**
   * Pesquisa na base Strong real. O modo do Dicionário é traduzido
   * para o modo da RPC: 'code' -> 'strong', 'original' ->
   * 'hebrew'/'greek', 'portuguese' -> 'portuguese', 'all' -> 'all'.
   * Lança o erro tipado na falha (para o chamador usar o fallback
   * demonstrativo); 0 resultados NÃO é erro.
   */
  async function searchEntries(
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
    const resultado = await searchLexiconRaw<RpcLexiconItem>({
      area,
      term: query,
      mode: rpcMode,
      limit: pageSize,
      offset: 0,
      signal,
    });
    if (resultado.status === 'ok') {
      return {
        entries: resultado.data.items.map(mapRpcItemToEntry),
        totalCount: resultado.data.totalCount,
      };
    }
    if (resultado.status === 'not_configured') {
      throw new DataPortalError('not_configured', 'Não consegui carregar agora. Tente de novo.');
    }
    if (resultado.status === 'absent') {
      throw new DataPortalError(
        'http',
        `RPC de léxico retornou HTTP ${resultado.httpStatus}.`,
        { status: resultado.httpStatus },
      );
    }
    throw resultado.error.kind === 'http'
      ? new DataPortalError(
          'http',
          `RPC de léxico retornou HTTP ${resultado.error.status}.`,
          { status: resultado.error.status, cause: resultado.error },
        )
      : resultado.error;
  }

  /**
   * Linhas da tabela Strong com os campos pedidos por quem chama
   * (vitrine do Descobrir, palavras-chave, significados do
   * interlinear). A consulta mora aqui; o formato da linha é de quem
   * pede. Resultado tipado do portal, sem apagar falha.
   */
  /** Todas as linhas do pacote Estudo, ou null sem pacote completo. */
  async function linhasLocaisCompletas(): Promise<LinhaStrongLocal[] | null> {
    const [hebraico, grego] = await Promise.all([
      carregarStrongLocal('hebraico'),
      carregarStrongLocal('grego'),
    ]);
    if (!hebraico || !grego) return null;
    return [...hebraico, ...grego];
  }

  async function fetchRows<TRow>(
    params: Record<string, string>,
    options?: { signal?: AbortSignal },
  ): Promise<DataResult<TRow[]>> {
    // Com o pacote Estudo baixado, as linhas vêm do aparelho
    // (mesmo select/filtros que iriam ao Supabase). Filtro que o
    // leitor local não conhece cai para a rede, sem inventar.
    const locais = await linhasLocaisCompletas();
    if (locais) {
      const linhas = linhasStrongLocal(locais, params);
      if (linhas) {
        return {
          status: 'ok',
          data: linhas as unknown as TRow[],
          httpStatus: 200,
          headers: new Headers(),
        };
      }
    }
    return portal.table<TRow[]>('strong_entries', params, options);
  }

  /** Mesmas linhas, lançando o erro tipado com as mensagens atuais. */
  async function fetchRowsOrThrow<TRow>(
    params: Record<string, string>,
    options?: { cacheKey?: string; cacheTtlMs?: number },
  ): Promise<TRow[]> {
    const locais = await linhasLocaisCompletas();
    if (locais) {
      const linhas = linhasStrongLocal(locais, params);
      if (linhas) return linhas as unknown as TRow[];
    }
    const { data } = await portal.tableOrThrow<unknown>(
      'strong_entries',
      params,
      {
        notConfiguredMessage: 'Não consegui carregar agora. Tente de novo.',
        httpMessage: (status) => `O dicionário Strong não respondeu agora.`,
        // Cache só para quem pede, com validade declarada
        // (vitrine do Descobrir, 20 dez 2026).
        cacheKey: options?.cacheKey,
        cacheTtlMs: options?.cacheTtlMs,
      },
    );
    return Array.isArray(data) ? (data as TRow[]) : [];
  }

  /** Linhas de códigos específicos, em lotes para a URL não estourar. */
  async function fetchRowsByCodes<TRow>(
    codes: string[],
    select: string,
    chunkSize = 120,
  ): Promise<DataResult<TRow[]>> {
    const unique = [...new Set(codes.map((c) => c.toUpperCase()))];
    const rows: TRow[] = [];
    for (let i = 0; i < unique.length; i += chunkSize) {
      const chunk = unique.slice(i, i + chunkSize);
      const resultado = await fetchRows<TRow>({
        select,
        strong_number: `in.(${chunk.join(',')})`,
        limit: String(chunkSize),
      });
      if (resultado.status !== 'ok') return resultado;
      rows.push(...resultado.data);
    }
    return {
      status: 'ok',
      data: rows,
      httpStatus: 200,
      headers: new Headers(),
    };
  }

  /**
   * Contagem de ocorrências por código, direto de
   * `occurrences_count`. Resultado tipado: falha não vira zero.
   */
  async function fetchOccurrenceCounts(
    codes: string[],
  ): Promise<DataResult<Record<string, number>>> {
    const resultado = await fetchRowsByCodes<{
      strong_number: string;
      occurrences_count: number | null;
    }>(codes, 'strong_number,occurrences_count');
    if (resultado.status !== 'ok') return resultado;
    const counts: Record<string, number> = {};
    for (const row of resultado.data) {
      counts[String(row.strong_number).toUpperCase()] =
        row.occurrences_count ?? 0;
    }
    return { ...resultado, data: counts };
  }

  function clearCache(): void {
    entryCache.clear();
  }

  return {
    isConfigured,
    getEntry,
    getEntryOrThrow,
    searchEntries,
    searchLexiconRaw,
    fetchRows,
    fetchRowsOrThrow,
    fetchRowsByCodes,
    fetchOccurrenceCounts,
    clearCache,
  };
}

export type StrongService = ReturnType<typeof createStrongService>;

/** Dono único do Strong no aplicativo. */
export const strongService: StrongService = createStrongService();
