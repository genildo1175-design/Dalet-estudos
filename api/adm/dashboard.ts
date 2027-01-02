// Função única do ADM do Dalet Estudos (base preparada em
// 1 jan 2027, escrita acrescentada na preparação do ADM novo,
// consolidada numa função só em 2 jan 2027 para caber no
// limite de 12 Serverless Functions do plano Hobby da Vercel:
// acoes e publico viraram _acoes.ts e _publico.ts, que não
// contam como função, e este arquivo repassa a chamada).
// Roteamento: POST -> ações de escrita (_acoes.ts, dono
// conferido lá em toda chamada); GET ?so=publico -> parte
// pública sem login (_publico.ts, sem dado pessoal, cache
// curto); GET ?so=conferir -> { dono: true }; GET -> dados
// do painel. Qualquer outro método: 405.
// Só o dono: a sessão é conferida no Supabase Auth e o user_id
// precisa estar em dalet_adm_donos. Esconder o menu não é trava —
// chamar este endereço direto sem ser dono recebe 403. A chave
// secreta (service_role) mora só nas variáveis do servidor, nunca
// na tela. Nenhum conteúdo privado é lido aqui: nada de anotação,
// oração, favorito ou leitura de ninguém — só acessos, módulos,
// tema, aviso ativo e registro de ações do próprio ADM.
//
// Tolerância pré-013: se o SQL 013 ainda não rodou (sem colunas
// estudo_ligado/ligado e sem tabelas de config/avisos), o painel
// continua respondendo com os padrões (tema 'atual', aviso null,
// tudo ligado) em vez de quebrar. A ordem recomendada continua
// sendo rodar o SQL 013 antes de publicar o código.
import {
  chamarRest,
  conferirDono,
  falta013,
  responder,
  type ConfigServidor,
  type PedidoAdm,
  type RespostaAdm,
} from './_dono.ts';
import { handlerAcoes } from './_acoes.ts';
import { handlerPublico } from './_publico.ts';

export interface AcessoAdm {
  nome: string | null;
  email: string;
  papel: string;
  ativo: boolean;
  estudo_ate: string | null;
  valido_ate: string | null;
  convite_estado: string;
  criado_em: string;
  // Ausente só em leitura pré-013; a resposta sempre traz boolean.
  estudo_ligado?: boolean;
}

export interface ModuloAdm {
  modulo_id: string;
  nome: string;
  estado: string;
  acesso: string;
  atualizado_em: string;
  // Ausente só em leitura pré-013; a resposta sempre traz boolean.
  ligado?: boolean;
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
    // Com estudo = chave ligada E data dentro do prazo. Desligar
    // a chave tira a pessoa desta conta mesmo com data futura.
    comEstudo: ativos.filter((a) => {
      if (a.estudo_ligado === false) return false;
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

const TEMAS = ['atual', 'azul', 'branco'];

// Acessos com estudo_ligado; pré-013, relê sem a coluna e assume
// ligado (era o comportamento antes da chave existir).
async function lerAcessos(config: ConfigServidor): Promise<AcessoAdm[] | null> {
  const base = 'nome,email,papel,ativo,estudo_ate,valido_ate,convite_estado,criado_em';
  const comColuna = await chamarRest(
    config,
    `dalet_adm_acessos?select=${base},estudo_ligado&order=criado_em.asc&limit=500`,
  );
  if (comColuna.ok && Array.isArray(comColuna.dados)) {
    return (comColuna.dados as AcessoAdm[]).map((a) => ({
      ...a,
      estudo_ligado: a.estudo_ligado !== false,
    }));
  }
  if (!falta013(comColuna)) return null;
  const semColuna = await chamarRest(
    config,
    `dalet_adm_acessos?select=${base}&order=criado_em.asc&limit=500`,
  );
  if (!semColuna.ok || !Array.isArray(semColuna.dados)) return null;
  return (semColuna.dados as AcessoAdm[]).map((a) => ({ ...a, estudo_ligado: true }));
}

// Módulos com ligado; pré-013, relê sem a coluna e assume ligado.
async function lerModulos(config: ConfigServidor): Promise<ModuloAdm[] | null> {
  const base = 'modulo_id,nome,estado,acesso,atualizado_em';
  const comColuna = await chamarRest(
    config,
    `dalet_adm_modulos?select=${base},ligado&order=nome.asc&limit=200`,
  );
  if (comColuna.ok && Array.isArray(comColuna.dados)) {
    return (comColuna.dados as ModuloAdm[]).map((m) => ({
      ...m,
      ligado: m.ligado !== false,
    }));
  }
  if (!falta013(comColuna)) return null;
  const semColuna = await chamarRest(
    config,
    `dalet_adm_modulos?select=${base}&order=nome.asc&limit=200`,
  );
  if (!semColuna.ok || !Array.isArray(semColuna.dados)) return null;
  return (semColuna.dados as ModuloAdm[]).map((m) => ({ ...m, ligado: true }));
}

// Tema guardado; sem tabela/linha/valor válido, padrão 'atual'.
async function lerTema(config: ConfigServidor): Promise<string> {
  const r = await chamarRest(config, 'dalet_adm_config?select=valor&chave=eq.tema&limit=1');
  if (!r.ok || !Array.isArray(r.dados)) return 'atual';
  const valor = (r.dados[0] as { valor?: string } | undefined)?.valor;
  return valor && TEMAS.includes(valor) ? valor : 'atual';
}

// Aviso ativo; sem tabela ou sem ativo, null.
async function lerAviso(config: ConfigServidor): Promise<{ texto: string } | null> {
  const r = await chamarRest(config, 'dalet_adm_avisos?select=texto&ativo=eq.true&limit=1');
  if (!r.ok || !Array.isArray(r.dados)) return null;
  const texto = (r.dados[0] as { texto?: string } | undefined)?.texto;
  return typeof texto === 'string' && texto.length > 0 ? { texto } : null;
}

async function handlerDashboard(req: PedidoAdm, res: RespostaAdm): Promise<void> {
  const conferencia = await conferirDono(req);
  if (!conferencia.ok) {
    responder(res, conferencia.codigo, { erro: conferencia.erro });
    return;
  }
  const ctx = conferencia.contexto;
  if (req.query?.so === 'conferir') {
    responder(res, 200, { dono: true });
    return;
  }
  // Dono conferido: acessos, módulos, tema, aviso e ações
  // recentes. Nada privado.
  const [acessos, modulos, tema, aviso, acoesResposta] = await Promise.all([
    lerAcessos(ctx),
    lerModulos(ctx),
    lerTema(ctx),
    lerAviso(ctx),
    chamarRest(ctx, 'dalet_adm_acoes?select=acao,alvo,criado_em&order=criado_em.desc&limit=20'),
  ]);
  if (!acessos || !modulos) {
    responder(res, 502, { erro: 'Não foi possível ler os dados do ADM agora.' });
    return;
  }
  const acoes =
    acoesResposta.ok && Array.isArray(acoesResposta.dados) ? acoesResposta.dados : [];
  responder(res, 200, {
    dono: true,
    resumo: resumoAcessos(acessos),
    acessos,
    modulos,
    tema,
    aviso,
    acoes,
    geradoEm: new Date().toISOString(),
  });
}

// Entrada única da função do ADM: repassa pelo método e pelo
// ?so=, sem afrouxar trava nenhuma — escrita continua exigindo
// sessão + dono dentro de _acoes.ts, e a parte pública continua
// sem dado pessoal dentro de _publico.ts.
export default async function handler(req: PedidoAdm, res: RespostaAdm): Promise<void> {
  if (req.query?.so === 'publico') {
    await handlerPublico(req, res);
    return;
  }
  if (req.method === 'POST') {
    await handlerAcoes(req, res);
    return;
  }
  if (!req.method || req.method === 'GET') {
    await handlerDashboard(req, res);
    return;
  }
  responder(res, 405, { erro: 'Método não permitido.' });
}
