// Dashboard ADM do Dalet Estudos (base preparada em 1 jan 2027).
// Só o dono: a sessão é conferida no Supabase Auth e o user_id precisa
// estar em dalet_adm_donos. Esconder o menu não é trava — chamar este
// endereço direto sem ser dono recebe 403. A chave secreta
// (service_role) mora só nas variáveis do servidor, nunca na tela.
// Nenhum conteúdo privado é lido aqui: nada de anotação, oração,
// favorito ou leitura de ninguém — só acessos, módulos e registro
// de ações do próprio ADM.
export interface AcessoAdm {
  nome: string | null;
  email: string;
  papel: string;
  ativo: boolean;
  estudo_ate: string | null;
  valido_ate: string | null;
  convite_estado: string;
  criado_em: string;
}

export interface ModuloAdm {
  modulo_id: string;
  nome: string;
  estado: string;
  acesso: string;
  atualizado_em: string;
}

function diasAte(data: string | null, hoje: Date): number | null {
  if (!data) return null;
  const alvo = new Date(`${data.slice(0, 10)}T00:00:00Z`);
  if (Number.isNaN(alvo.getTime())) return null;
  const base = new Date(Date.UTC(hoje.getUTCFullYear(), hoje.getUTCMonth(), hoje.getUTCDate()));
  return Math.round((alvo.getTime() - base.getTime()) / 86400000);
}

export function resumoAcessos(acessos: AcessoAdm[], hoje = new Date()) {
  const ativos = acessos.filter((a) => a.ativo);
  return {
    total: acessos.length,
    ativos: ativos.length,
    comEstudo: ativos.filter((a) => {
      const dias = diasAte(a.estudo_ate, hoje);
      return dias !== null && dias >= 0;
    }).length,
    convitesPendentes: acessos.filter((a) => a.convite_estado === 'pendente').length,
    vencendo7Dias: ativos.filter((a) => {
      const dias = diasAte(a.valido_ate, hoje);
      return dias !== null && dias >= 0 && dias <= 7;
    }).length,
    vencidos: acessos.filter((a) => {
      const dias = diasAte(a.valido_ate, hoje);
      return dias !== null && dias < 0;
    }).length,
  };
}

interface PedidoAdm {
  method?: string;
  query?: Record<string, string | string[] | undefined>;
  headers?: Record<string, string | string[] | undefined>;
}
interface RespostaAdm {
  status: (codigo: number) => RespostaAdm;
  setHeader: (nome: string, valor: string) => void;
  json: (corpo: unknown) => void;
  end: () => void;
}

function responder(res: RespostaAdm, codigo: number, corpo: unknown): void {
  res.status(codigo);
  res.setHeader('Cache-Control', 'no-store');
  res.json(corpo);
}

export default async function handler(req: PedidoAdm, res: RespostaAdm): Promise<void> {
  if (req.method && req.method !== 'GET') {
    responder(res, 405, { erro: 'Método não permitido.' });
    return;
  }
  const url = (process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || '').replace(/\/+$/, '');
  const anon = process.env.SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_ANON_KEY || '';
  const secreta = process.env.SUPABASE_SERVICE_ROLE_KEY || '';
  if (!url || !anon || !secreta) {
    responder(res, 503, { erro: 'ADM ainda não configurado no servidor.' });
    return;
  }
  const cabecalho = req.headers?.authorization;
  const bruto = Array.isArray(cabecalho) ? cabecalho[0] : cabecalho;
  const token = bruto?.startsWith('Bearer ') ? bruto.slice(7).trim() : '';
  if (!token) {
    responder(res, 401, { erro: 'Entre na sua conta para abrir o ADM.' });
    return;
  }
  // 1) A sessão é de verdade? Quem diz é o Supabase Auth, não a tela.
  const usuarioResposta = await fetch(`${url}/auth/v1/user`, {
    headers: { apikey: anon, Authorization: `Bearer ${token}` },
  }).catch(() => null);
  if (!usuarioResposta || !usuarioResposta.ok) {
    responder(res, 401, { erro: 'Sessão inválida ou vencida. Entre de novo.' });
    return;
  }
  const usuario = (await usuarioResposta.json().catch(() => null)) as
    | { id?: string; email?: string }
    | null;
  if (!usuario?.id) {
    responder(res, 401, { erro: 'Sessão inválida ou vencida. Entre de novo.' });
    return;
  }
  const cabecalhoSecreto = {
    apikey: secreta,
    Authorization: `Bearer ${secreta}`,
    Accept: 'application/json',
  };
  // 2) É o dono? Só quem está em dalet_adm_donos passa.
  const donoResposta = await fetch(
    `${url}/rest/v1/dalet_adm_donos?select=user_id&user_id=eq.${encodeURIComponent(usuario.id)}&limit=1`,
    { headers: cabecalhoSecreto },
  ).catch(() => null);
  const donos = donoResposta?.ok
    ? ((await donoResposta.json().catch(() => [])) as unknown[])
    : [];
  if (!Array.isArray(donos) || donos.length === 0) {
    responder(res, 403, { erro: 'Esta área é só do dono do Dalet.' });
    return;
  }
  const soConferir = req.query?.so === 'conferir';
  if (soConferir) {
    responder(res, 200, { dono: true });
    return;
  }
  // 3) Dono conferido: acessos, módulos e ações recentes. Nada privado.
  const [acessosResposta, modulosResposta, acoesResposta] = await Promise.all([
    fetch(
      `${url}/rest/v1/dalet_adm_acessos?select=nome,email,papel,ativo,estudo_ate,valido_ate,convite_estado,criado_em&order=criado_em.asc&limit=500`,
      { headers: cabecalhoSecreto },
    ).catch(() => null),
    fetch(
      `${url}/rest/v1/dalet_adm_modulos?select=modulo_id,nome,estado,acesso,atualizado_em&order=nome.asc&limit=200`,
      { headers: cabecalhoSecreto },
    ).catch(() => null),
    fetch(
      `${url}/rest/v1/dalet_adm_acoes?select=acao,alvo,criado_em&order=criado_em.desc&limit=20`,
      { headers: cabecalhoSecreto },
    ).catch(() => null),
  ]);
  if (!acessosResposta?.ok || !modulosResposta?.ok) {
    responder(res, 502, { erro: 'Não foi possível ler os dados do ADM agora.' });
    return;
  }
  const acessos = (await acessosResposta.json().catch(() => [])) as AcessoAdm[];
  const modulos = (await modulosResposta.json().catch(() => [])) as ModuloAdm[];
  const acoes = acoesResposta?.ok
    ? ((await acoesResposta.json().catch(() => [])) as unknown[])
    : [];
  responder(res, 200, {
    dono: true,
    resumo: resumoAcessos(acessos),
    acessos,
    modulos,
    acoes,
    geradoEm: new Date().toISOString(),
  });
}
