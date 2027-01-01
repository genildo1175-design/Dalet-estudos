/**
 * Portal de dados do core (Lote 3 do isolamento do core, 15 dez 2026).
 *
 * Dono único, no cliente, de tudo que fala com o Supabase público:
 * configuração (variáveis públicas), cabeçalhos, chamadas REST/RPC,
 * cache em memória opt-in, cancelamento e erro tipado.
 *
 * Sem a biblioteca cliente do Supabase (15 dez 2026, velocidade): o
 * portal fala REST/RPC direto com `fetch`, então nenhum chunk do
 * cliente — nem a abertura — baixa/processa essa biblioteca. Ela
 * continua só no servidor (`api/`), fronteira separada.
 *
 * Quem usa pede uma tabela ou RPC e recebe um resultado tipado que separa
 * as situações que antes se confundiam num `null`/lista vazia:
 * - `ok`: a base respondeu (o dado pode ser lista vazia ou null — isso é
 *   resposta da base, quem chama decide o que significa);
 * - `absent`: a base respondeu que o registro não existe (HTTP 404/406);
 * - `not_configured`: sem variáveis públicas neste ambiente;
 * - `error`: falha de rede, HTTP ou resposta inválida, com o erro tipado.
 *
 * Ausência nunca é fabricada a partir de falha, e falha nunca vira
 * ausência: é essa separação que o Lote 4 (Strong com dono único) usa
 * para corrigir o defeito intermitente do H7225.
 *
 * Somente leitura pública via políticas RLS, com a chave anon. Nunca
 * service_role nem credencial administrativa. O servidor (`api/`) tem a
 * sua própria fronteira com variáveis de servidor e não usa este portal.
 */
export interface PublicSupabaseConfig {
  url: string;
  anonKey: string;
}

export type DataPortalErrorKind =
  | 'not_configured'
  | 'http'
  | 'network'
  | 'aborted'
  | 'invalid_response';

export class DataPortalError extends Error {
  readonly kind: DataPortalErrorKind;
  readonly status: number | null;

  constructor(
    kind: DataPortalErrorKind,
    message: string,
    options?: { status?: number | null; cause?: unknown },
  ) {
    super(message);
    this.name = kind === 'aborted' ? 'AbortError' : 'DataPortalError';
    this.kind = kind;
    this.status = options?.status ?? null;
    if (options?.cause !== undefined) {
      (this as { cause?: unknown }).cause = options.cause;
    }
  }
}

export type DataResult<T> =
  | { status: 'ok'; data: T; httpStatus: number; headers: Headers }
  | { status: 'absent'; httpStatus: number; headers: Headers }
  | { status: 'not_configured'; error: DataPortalError }
  | { status: 'error'; error: DataPortalError };

export interface DataRequestOptions {
  method?: 'GET' | 'POST';
  /** Corpo JSON (objeto) ou texto já serializado. */
  body?: unknown;
  headers?: Record<string, string>;
  signal?: AbortSignal;
  /** Formato da resposta: JSON (padrão) ou texto (ex.: CSV da CVC). */
  responseType?: 'json' | 'text';
  /**
   * Cache em memória opt-in: só entra quem pede, com chave própria e
   * validade declarada. Sem chave, nenhuma resposta é guardada.
   */
  cacheKey?: string;
  cacheTtlMs?: number;
}

export interface DataThrowOptions extends DataRequestOptions {
  /** Mensagem exata quando a base não está configurada. */
  notConfiguredMessage?: string;
  /** Mensagem exata por status HTTP (preserva as mensagens atuais). */
  httpMessage?: (status: number) => string;
}

type FetchFn = (input: string, init?: RequestInit) => Promise<Response>;

export interface DataPortalDeps {
  readConfig?: () => PublicSupabaseConfig | null;
  fetchFn?: FetchFn;
  now?: () => number;
}

const DEFAULT_CACHE_TTL_MS = 60_000;

function readEnvConfig(): PublicSupabaseConfig | null {
  const env = (import.meta as { env?: Record<string, string | undefined> }).env;
  const url = env?.VITE_SUPABASE_URL?.trim();
  const anonKey = env?.VITE_SUPABASE_ANON_KEY?.trim();
  if (!url || !anonKey) return null;
  return { url: url.replace(/\/+$/, ''), anonKey };
}

function isAbortError(error: unknown): boolean {
  return (
    error instanceof Error &&
    (error.name === 'AbortError' || error.name === 'TimeoutError')
  );
}

export function createDataPortal(deps: DataPortalDeps = {}) {
  const rawReadConfig = deps.readConfig ?? readEnvConfig;
  const readConfig = (): PublicSupabaseConfig | null => {
    const raw = rawReadConfig();
    if (!raw) return null;
    return { url: raw.url.replace(/\/+$/, ''), anonKey: raw.anonKey };
  };
  const fetchFn: FetchFn =
    deps.fetchFn ?? ((input, init) => fetch(input, init));
  const now = deps.now ?? (() => Date.now());

  const cache = new Map<
    string,
    { expiresAt: number; result: DataResult<unknown> }
  >();
  const inFlight = new Map<string, Promise<DataResult<unknown>>>();

  function getConfig(): PublicSupabaseConfig | null {
    return readConfig();
  }

  function isConfigured(): boolean {
    return readConfig() !== null;
  }

  async function perform<T>(
    path: string,
    options: DataRequestOptions,
  ): Promise<DataResult<T>> {
    const config = readConfig();
    if (!config) {
      return {
        status: 'not_configured',
        error: new DataPortalError(
          'not_configured',
          'Não consegui carregar agora. Tente de novo.',
        ),
      };
    }
    const cleanPath = path.replace(/^\/+/, '');
    let response: Response;
    try {
      response = await fetchFn(`${config.url}/rest/v1/${cleanPath}`, {
        method: options.method ?? 'GET',
        signal: options.signal,
        headers: {
          ...(options.body !== undefined
            ? { 'Content-Type': 'application/json' }
            : {}),
          apikey: config.anonKey,
          Authorization: `Bearer ${config.anonKey}`,
          ...options.headers,
        },
        body:
          options.body === undefined
            ? undefined
            : typeof options.body === 'string'
              ? options.body
              : JSON.stringify(options.body),
      });
    } catch (error) {
      if (isAbortError(error) || options.signal?.aborted) {
        return {
          status: 'error',
          error: new DataPortalError(
            'aborted',
            error instanceof Error ? error.message : 'Consulta cancelada.',
            { cause: error },
          ),
        };
      }
      return {
        status: 'error',
        error: new DataPortalError(
          'network',
          error instanceof Error ? error.message : 'Falha de rede.',
          { cause: error },
        ),
      };
    }

    if (response.status === 404 || response.status === 406) {
      return {
        status: 'absent',
        httpStatus: response.status,
        headers: response.headers,
      };
    }
    if (!response.ok) {
      // Preserva a mensagem da base (PostgREST devolve { message }),
      // como a biblioteca cliente fazia em error.message.
      let detail = '';
      try {
        const payload = (await response.clone().json()) as {
          message?: unknown;
        } | null;
        if (payload && typeof payload.message === 'string') {
          detail = payload.message;
        }
      } catch {
        // Corpo não-JSON: fica o status HTTP.
      }
      return {
        status: 'error',
        error: new DataPortalError(
          'http',
          detail || `HTTP ${response.status}`,
          { status: response.status },
        ),
      };
    }
    try {
      const data =
        options.responseType === 'text'
          ? ((await response.text()) as T)
          : ((await response.json()) as T);
      return {
        status: 'ok',
        data,
        httpStatus: response.status,
        headers: response.headers,
      };
    } catch (error) {
      return {
        status: 'error',
        error: new DataPortalError(
          'invalid_response',
          error instanceof Error ? error.message : 'Não consegui carregar o texto agora. Tente de novo.',
          { status: response.status, cause: error },
        ),
      };
    }
  }

  function request<T>(
    path: string,
    options: DataRequestOptions = {},
  ): Promise<DataResult<T>> {
    const { cacheKey } = options;
    if (!cacheKey) return perform<T>(path, options);

    const hit = cache.get(cacheKey);
    if (hit && hit.expiresAt > now()) {
      return Promise.resolve(hit.result as DataResult<T>);
    }
    if (hit) cache.delete(cacheKey);

    // Deduplica pedidos iguais em andamento. Com sinal de cancelamento
    // próprio não dedupica: cancelar um não pode cancelar o outro.
    if (!options.signal) {
      const pending = inFlight.get(cacheKey);
      if (pending) return pending as Promise<DataResult<T>>;
    }

    const promise = perform<T>(path, options).then((result) => {
      inFlight.delete(cacheKey);
      if (result.status === 'ok') {
        cache.set(cacheKey, {
          expiresAt: now() + (options.cacheTtlMs ?? DEFAULT_CACHE_TTL_MS),
          result: result as DataResult<unknown>,
        });
      }
      return result;
    });
    if (!options.signal) {
      inFlight.set(cacheKey, promise as Promise<DataResult<unknown>>);
    }
    return promise;
  }

  /**
   * Mesma consulta, lançando o erro tipado — para quem já tratava falha
   * com exceção e mensagem própria. As mensagens atuais são preservadas
   * via `notConfiguredMessage`/`httpMessage`.
   */
  async function requestOrThrow<T>(
    path: string,
    options: DataThrowOptions = {},
  ): Promise<{ data: T; httpStatus: number; headers: Headers }> {
    const result = await request<T>(path, options);
    if (result.status === 'ok') {
      return {
        data: result.data,
        httpStatus: result.httpStatus,
        headers: result.headers,
      };
    }
    if (result.status === 'not_configured') {
      throw new DataPortalError(
        'not_configured',
        options.notConfiguredMessage ?? result.error.message,
      );
    }
    if (result.status === 'absent') {
      throw new DataPortalError(
        'http',
        options.httpMessage
          ? options.httpMessage(result.httpStatus)
          : `HTTP ${result.httpStatus}`,
        { status: result.httpStatus },
      );
    }
    if (result.error.kind === 'http' && options.httpMessage) {
      throw new DataPortalError(
        'http',
        options.httpMessage(result.error.status ?? 0),
        { status: result.error.status, cause: result.error },
      );
    }
    throw result.error;
  }

  function rpc<T>(
    name: string,
    args: Record<string, unknown>,
    options: DataRequestOptions = {},
  ): Promise<DataResult<T>> {
    return request<T>(`rpc/${name}`, { ...options, method: 'POST', body: args });
  }

  function rpcOrThrow<T>(
    name: string,
    args: Record<string, unknown>,
    options: DataThrowOptions = {},
  ): Promise<{ data: T; httpStatus: number; headers: Headers }> {
    return requestOrThrow<T>(`rpc/${name}`, {
      ...options,
      method: 'POST',
      body: args,
    });
  }

  function table<T>(
    tableName: string,
    params: URLSearchParams | Record<string, string>,
    options: DataRequestOptions = {},
  ): Promise<DataResult<T>> {
    const search =
      params instanceof URLSearchParams ? params : new URLSearchParams(params);
    return request<T>(`${tableName}?${search.toString()}`, options);
  }

  function tableOrThrow<T>(
    tableName: string,
    params: URLSearchParams | Record<string, string>,
    options: DataThrowOptions = {},
  ): Promise<{ data: T; httpStatus: number; headers: Headers }> {
    const search =
      params instanceof URLSearchParams ? params : new URLSearchParams(params);
    return requestOrThrow<T>(`${tableName}?${search.toString()}`, options);
  }

  /**
   * Chamada autenticada da conta (sincronização, lote 1 da
   * arquitetura, 1 jan 2027): Auth e tabelas com a sessão do
   * usuário, devolvendo a resposta crua para quem chama tratar
   * status e mensagens como já fazia. O caminho do REST/Auth mora
   * só aqui, no portal designado; fora dele ninguém monta URL do
   * Supabase. Sem configuração, lança a mensagem que a
   * sincronização já mostrava.
   */
  async function chamarConta(
    prefixo: 'auth/v1' | 'rest/v1',
    caminho: string,
    init: RequestInit,
    accessToken?: string | null,
  ): Promise<Response> {
    const config = readConfig();
    if (!config) throw new Error('Base não configurada neste aparelho.');
    return fetchFn(`${config.url}/${prefixo}/${caminho.replace(/^\/+/, '')}`, {
      ...init,
      headers: {
        apikey: config.anonKey,
        'Content-Type': 'application/json',
        ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
        ...((init.headers as Record<string, string> | undefined) ?? {}),
      },
    });
  }

  function authConta(
    caminho: string,
    init: RequestInit,
    accessToken?: string | null,
  ): Promise<Response> {
    return chamarConta('auth/v1', caminho, init, accessToken);
  }

  function restConta(
    tabelaEQuery: string,
    init: RequestInit,
    accessToken?: string | null,
  ): Promise<Response> {
    return chamarConta('rest/v1', tabelaEQuery, init, accessToken);
  }

  function clearCache(): void {
    cache.clear();
    inFlight.clear();
  }

  return {
    getConfig,
    isConfigured,
    request,
    requestOrThrow,
    rpc,
    rpcOrThrow,
    table,
    tableOrThrow,
    authConta,
    restConta,
    clearCache,
  };
}

export type DataPortal = ReturnType<typeof createDataPortal>;

/** Portal padrão do aplicativo (configuração das variáveis públicas). */
export const dataPortal: DataPortal = createDataPortal();

/** Compatibilidade com os nomes que os serviços já usavam. */
export function getPublicSupabaseConfig(): PublicSupabaseConfig | null {
  return dataPortal.getConfig();
}

export function isSupabaseClientConfigured(): boolean {
  return dataPortal.isConfigured();
}


/** Status HTTP de um resultado, quando houver (para mensagens atuais). */
export function dataResultHttpStatus<T>(result: DataResult<T>): number | null {
  if (result.status === 'ok' || result.status === 'absent') {
    return result.httpStatus;
  }
  return result.error.status;
}
