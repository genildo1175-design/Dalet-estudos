// Helper compartilhado do ADM do Dalet Estudos (arquivo com "_"
// na frente para a Vercel não transformar isto em rota).
// Concentra: configuração do servidor, conferência de sessão +
// dono, chamadas REST com a chave secreta e o registro de ações.
// A chave secreta (service_role) mora só nas variáveis do
// servidor, nunca na tela e nunca numa resposta.
// Módulos que nunca desligam: sem eles a pessoa fica sem entrada,
// sem leitura, sem conta ou o dono fica sem o próprio ADM.
export const MODULOS_PROTEGIDOS = [
  'inicio',
  'leitura-biblica',
  'conta-sincronizacao',
  'adm',
] as const;

export function moduloProtegido(moduloId: string): boolean {
  return (MODULOS_PROTEGIDOS as readonly string[]).includes(moduloId);
}

export interface PedidoAdm {
  method?: string;
  query?: Record<string, string | string[] | undefined>;
  headers?: Record<string, string | string[] | undefined>;
  body?: unknown;
}

export interface RespostaAdm {
  status: (codigo: number) => RespostaAdm;
  setHeader: (nome: string, valor: string) => void;
  json: (corpo: unknown) => void;
  end: () => void;
}

export interface ConfigServidor {
  url: string;
  anon: string;
  secreta: string;
}

export interface ContextoDono extends ConfigServidor {
  usuario: { id: string; email: string };
}

export function configServidor(): ConfigServidor | null {
  const url = (process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || '').replace(/\/+$/, '');
  const anon = process.env.SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_ANON_KEY || '';
  const secreta = process.env.SUPABASE_SERVICE_ROLE_KEY || '';
  if (!url || !anon || !secreta) return null;
  return { url, anon, secreta };
}

export function responder(
  res: RespostaAdm,
  codigo: number,
  corpo: unknown,
  cache = 'no-store',
): void {
  res.status(codigo);
  res.setHeader('Cache-Control', cache);
  res.json(corpo);
}

export function cabecalhoSecreto(secreta: string): Record<string, string> {
  return {
    apikey: secreta,
    Authorization: `Bearer ${secreta}`,
    Accept: 'application/json',
  };
}

type Conferencia =
  | { ok: true; contexto: ContextoDono }
  | { ok: false; codigo: number; erro: string };

// Sessão de verdade (quem diz é o Supabase Auth, não a tela) +
// user_id em dalet_adm_donos. Sem sessão: 401. Logado mas não é
// o dono: 403. Esconder o menu não é trava — isto aqui é.
export async function conferirDono(req: PedidoAdm): Promise<Conferencia> {
  const config = configServidor();
  if (!config) {
    return { ok: false, codigo: 503, erro: 'ADM ainda não configurado no servidor.' };
  }
  const cabecalho = req.headers?.authorization;
  const bruto = Array.isArray(cabecalho) ? cabecalho[0] : cabecalho;
  const token = bruto?.startsWith('Bearer ') ? bruto.slice(7).trim() : '';
  if (!token) {
    return { ok: false, codigo: 401, erro: 'Entre na sua conta para abrir o ADM.' };
  }
  const usuarioResposta = await fetch(`${config.url}/auth/v1/user`, {
    headers: { apikey: config.anon, Authorization: `Bearer ${token}` },
  }).catch(() => null);
  if (!usuarioResposta || !usuarioResposta.ok) {
    return { ok: false, codigo: 401, erro: 'Sessão inválida ou vencida. Entre de novo.' };
  }
  const usuario = (await usuarioResposta.json().catch(() => null)) as
    | { id?: string; email?: string }
    | null;
  if (!usuario?.id) {
    return { ok: false, codigo: 401, erro: 'Sessão inválida ou vencida. Entre de novo.' };
  }
  const donoResposta = await fetch(
    `${config.url}/rest/v1/dalet_adm_donos?select=user_id&user_id=eq.${encodeURIComponent(usuario.id)}&limit=1`,
    { headers: cabecalhoSecreto(config.secreta) },
  ).catch(() => null);
  if (!donoResposta || !donoResposta.ok) {
    // Não confundir falha de leitura com "não é o dono": erro
    // honesto, sem sumir em silêncio.
    return { ok: false, codigo: 502, erro: 'Não foi possível conferir o dono agora. Tente de novo.' };
  }
  const donos = (await donoResposta.json().catch(() => [])) as unknown[];
  if (!Array.isArray(donos) || donos.length === 0) {
    return { ok: false, codigo: 403, erro: 'Esta área é só do dono do Dalet.' };
  }
  return {
    ok: true,
    contexto: {
      ...config,
      usuario: { id: usuario.id, email: (usuario.email || '').toLowerCase() },
    },
  };
}

export interface ResultadoRest {
  ok: boolean;
  status: number;
  dados: unknown;
}

// Chamada REST (PostgREST) com a chave secreta. Devolve status e
// corpo já lido; quem chama decide a mensagem — o corpo cru do
// Supabase nunca vai para a tela.
export async function chamarRest(
  config: ConfigServidor,
  caminho: string,
  opcoes: { method?: string; corpo?: unknown; prefer?: string } = {},
): Promise<ResultadoRest> {
  const headers: Record<string, string> = { ...cabecalhoSecreto(config.secreta) };
  if (opcoes.corpo !== undefined) headers['Content-Type'] = 'application/json';
  if (opcoes.prefer) headers.Prefer = opcoes.prefer;
  const resposta = await fetch(`${config.url}/rest/v1/${caminho}`, {
    method: opcoes.method || 'GET',
    headers,
    body: opcoes.corpo !== undefined ? JSON.stringify(opcoes.corpo) : undefined,
  }).catch(() => null);
  if (!resposta) return { ok: false, status: 0, dados: null };
  const texto = await resposta.text().catch(() => '');
  let dados: unknown = null;
  if (texto) {
    try {
      dados = JSON.parse(texto) as unknown;
    } catch {
      dados = null;
    }
  }
  return { ok: resposta.ok, status: resposta.status, dados };
}

// O erro é "tabela/coluna do SQL 013 ainda não existe"? Códigos do
// PostgREST (PGRST204 coluna, PGRST205 tabela) e do Postgres
// (42703 coluna, 42P01 tabela). Serve para responder 503 honesto
// na escrita e para o dashboard/público caírem nos padrões.
export function falta013(resultado: ResultadoRest): boolean {
  if (resultado.ok) return false;
  const dados = resultado.dados as { code?: string; message?: string } | null;
  const codigo = dados?.code || '';
  if (['PGRST204', 'PGRST205', '42703', '42P01'].includes(codigo)) return true;
  const mensagem = (dados?.message || '').toLowerCase();
  return (
    mensagem.includes('schema cache') ||
    (mensagem.includes('does not exist') &&
      (mensagem.includes('dalet_adm') || mensagem.includes('column') || mensagem.includes('relation')))
  );
}

// Registro da ação feita, em dalet_adm_acoes. Melhor esforço: se o
// registro falhar, a ação já feita não é desfeita nem vira erro.
export async function registrarAcao(
  config: ConfigServidor,
  acao: string,
  alvo: string | null,
): Promise<void> {
  await chamarRest(config, 'dalet_adm_acoes', {
    method: 'POST',
    corpo: { acao, alvo },
    prefer: 'return=minimal',
  }).catch(() => null);
}
