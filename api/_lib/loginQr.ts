// Login por QR code do Dalet Estudos (preparado 2 jan 2027,
// amostra aprovada por Genildo). Arquivo em api/_lib: não vira
// função própria na Vercel. Quem recebe as chamadas é
// api/conta/login-qr.ts (a 12ª função, dentro do limite do
// Hobby) e, para o convite, a escrita do ADM já consolidada.
//
// Desenho seguro:
// - código aleatório de 32 bytes, uso único, validade curta
//   (2 minutos para outro aparelho; convite até 7 dias, nunca
//   além da validade do acesso);
// - no banco fica só o SHA-256 do código (SQL 014), nunca o
//   código, nunca senha, nunca token de sessão;
// - o QR carrega só o endereço do Dalet com o código temporário
//   depois do # (não vai para servidor nem para registro);
// - o aparelho novo confirma na tela antes de entrar; só então
//   o código é consumido atomicamente (função do SQL 014) e a
//   sessão é criada pelo caminho oficial do Supabase Auth
//   (admin generate_link + verify token_hash), no servidor,
//   sem expor a chave secreta. A sessão devolvida é a do
//   aparelho novo, igual à resposta de um login comum.
// Nenhum conteúdo privado é lido aqui.
import { createHash, randomBytes } from 'node:crypto';
import {
  chamarRest,
  configServidor,
  type ConfigServidor,
  type PedidoAdm,
} from '../adm/_dono.ts';

export const URL_APP = 'https://dalet-estudos.vercel.app/';
export const VALIDADE_OUTRO_APARELHO_MS = 2 * 60 * 1000;
export const VALIDADE_CONVITE_QR_MS = 7 * 24 * 60 * 60 * 1000;
export const MAX_TENTATIVAS_CONFIRMACAO = 5;
export const MAX_GERACOES_POR_HORA = 10;
export const ERRO_014 =
  'O login por QR code ainda não foi liberado no banco. Rode o SQL 014_login_qr.sql no Supabase e tente de novo.';

export type TipoQr = 'outro-aparelho' | 'convite';
export type EstadoQr = 'pendente' | 'usado' | 'cancelado' | 'expirado' | 'falhou';

export interface LinhaQr {
  id: string;
  codigo_hash: string;
  tipo: TipoQr;
  user_id: string | null;
  gerado_por: string | null;
  gerador_aparelho_id: string | null;
  email: string;
  nome: string | null;
  estado: EstadoQr;
  tentativas_confirmacao: number;
  expira_em: string;
  criado_em: string;
  usado_em: string | null;
  aparelho_id: string | null;
  aparelho_nome: string | null;
  auth_tipo: 'magiclink' | 'invite';
}

export interface AcessoConta {
  nome: string | null;
  email: string;
  papel: string;
  ativo: boolean;
  estudo_ate: string | null;
  valido_ate: string | null;
  convite_estado: string;
  estudo_ligado: boolean;
  user_id: string | null;
}

export interface SaidaQr {
  codigo: number;
  corpo: Record<string, unknown>;
}

export function falhaQr(codigo: number, erro: string): SaidaQr {
  return { codigo, corpo: { erro } };
}

// ---------- Validações puras (testáveis sem rede) ----------

/** Código novo: 32 bytes aleatórios em base64url (43 caracteres). */
export function gerarCodigoQr(): string {
  return randomBytes(32).toString('base64url');
}

export function codigoQrValido(codigo: unknown): codigo is string {
  return typeof codigo === 'string' && /^[A-Za-z0-9_-]{43}$/.test(codigo);
}

export function hashCodigoQr(codigo: string): string {
  return createHash('sha256').update(codigo, 'utf8').digest('hex');
}

export function urlDoQr(codigo: string): string {
  return `${URL_APP}#entrar-qr=${codigo}`;
}

/** E-mail reconhecível sem expor inteiro na tela de confirmação. */
export function mascararEmail(email: string): string {
  const [local, dominio] = email.split('@');
  if (!local || !dominio) return '•••';
  if (local.length <= 2) return `${local[0] ?? ''}•••@${dominio}`;
  return `${local[0]}•••${local.slice(-2)}@${dominio}`;
}

export function estadoEfetivo(linha: Pick<LinhaQr, 'estado' | 'expira_em'>, agora = new Date()): EstadoQr {
  if (linha.estado === 'pendente' && new Date(linha.expira_em).getTime() <= agora.getTime()) {
    return 'expirado';
  }
  return linha.estado;
}

function dataISO(hoje = new Date()): string {
  return hoje.toISOString().slice(0, 10);
}

/**
 * O acesso continua valendo hoje? Dono não vence. Testador
 * precisa estar ativo e dentro da validade registrada no ADM —
 * o QR não estende acesso vencido nem ressuscita removido.
 */
export function acessoValeHoje(acesso: AcessoConta | null, hoje = dataISO()): boolean {
  if (!acesso || !acesso.ativo) return false;
  if (acesso.papel === 'dono') return true;
  return Boolean(acesso.valido_ate && acesso.valido_ate.slice(0, 10) >= hoje);
}

export function estudoIncluido(acesso: AcessoConta | null, hoje = dataISO()): boolean {
  if (!acesso) return false;
  if (acesso.papel === 'dono') return true;
  return Boolean(
    acesso.estudo_ligado &&
      acesso.estudo_ate &&
      acesso.estudo_ate.slice(0, 10) >= hoje,
  );
}

/**
 * Validade do QR de convite: até 7 dias, nunca além do fim do
 * acesso escolhido no ADM. Null quando o acesso já venceu.
 */
export function expiracaoConviteQr(validoAte: string | null, agora = new Date()): Date | null {
  if (!validoAte) return null;
  const fimDoAcesso = new Date(`${validoAte.slice(0, 10)}T23:59:59Z`);
  if (Number.isNaN(fimDoAcesso.getTime()) || fimDoAcesso.getTime() <= agora.getTime()) {
    return null;
  }
  return new Date(Math.min(agora.getTime() + VALIDADE_CONVITE_QR_MS, fimDoAcesso.getTime()));
}

export function aparelhoIdValido(valor: unknown): valor is string {
  return typeof valor === 'string' && /^[A-Za-z0-9-]{8,80}$/.test(valor);
}

export function nomeAparelhoValido(valor: unknown): string {
  const nome = typeof valor === 'string' ? valor.trim().slice(0, 60) : '';
  return nome || 'Aparelho';
}

// ---------- Sessão de quem gera (qualquer conta, não só o dono) ----------

export interface UsuarioConta {
  id: string;
  email: string;
}

export async function conferirUsuario(
  req: PedidoAdm,
): Promise<
  | { ok: true; config: ConfigServidor; usuario: UsuarioConta }
  | { ok: false; codigo: number; erro: string }
> {
  const config = configServidor();
  if (!config) {
    return { ok: false, codigo: 503, erro: 'Conta ainda não configurada no servidor.' };
  }
  const cabecalho = req.headers?.authorization;
  const bruto = Array.isArray(cabecalho) ? cabecalho[0] : cabecalho;
  const token = bruto?.startsWith('Bearer ') ? bruto.slice(7).trim() : '';
  if (!token) return { ok: false, codigo: 401, erro: 'Entre na sua conta primeiro.' };
  const resposta = await fetch(`${config.url}/auth/v1/user`, {
    headers: { apikey: config.anon, Authorization: `Bearer ${token}` },
  }).catch(() => null);
  if (!resposta?.ok) {
    return { ok: false, codigo: 401, erro: 'Sessão inválida ou vencida. Entre de novo.' };
  }
  const usuario = (await resposta.json().catch(() => null)) as
    | { id?: string; email?: string }
    | null;
  if (!usuario?.id || !usuario.email) {
    return { ok: false, codigo: 401, erro: 'Sessão inválida ou vencida. Entre de novo.' };
  }
  return {
    ok: true,
    config,
    usuario: { id: usuario.id, email: usuario.email.toLowerCase() },
  };
}

// ---------- Banco ----------

function falta014(status: number, dados: unknown): boolean {
  if (status === 404) return true;
  const d = dados as { code?: string; message?: string } | null;
  const codigo = d?.code || '';
  if (['PGRST202', 'PGRST204', 'PGRST205', '42703', '42P01', '42883'].includes(codigo)) {
    return true;
  }
  const mensagem = (d?.message || '').toLowerCase();
  return mensagem.includes('dalet_login_qr') && mensagem.includes('does not exist');
}

const COLUNAS_QR =
  'id,codigo_hash,tipo,user_id,gerado_por,gerador_aparelho_id,email,nome,estado,tentativas_confirmacao,expira_em,criado_em,usado_em,aparelho_id,aparelho_nome,auth_tipo';

export async function lerAcessoPorEmail(
  config: ConfigServidor,
  email: string,
): Promise<{ linha: AcessoConta | null } | SaidaQr> {
  const r = await chamarRest(
    config,
    `dalet_adm_acessos?select=nome,email,papel,ativo,estudo_ate,valido_ate,convite_estado,estudo_ligado,user_id&email=eq.${encodeURIComponent(email)}&limit=1`,
  );
  if (!r.ok) return falhaQr(502, 'Não foi possível conferir o acesso agora. Tente de novo.');
  const linhas = Array.isArray(r.dados) ? (r.dados as AcessoConta[]) : [];
  return { linha: linhas[0] ?? null };
}

async function lerQrPorHash(
  config: ConfigServidor,
  hash: string,
): Promise<{ linha: LinhaQr | null } | SaidaQr> {
  const r = await chamarRest(
    config,
    `dalet_login_qr?select=${COLUNAS_QR}&codigo_hash=eq.${hash}&limit=1`,
  );
  if (!r.ok) {
    if (falta014(r.status, r.dados)) return falhaQr(503, ERRO_014);
    return falhaQr(502, 'Não foi possível conferir o código agora. Tente de novo.');
  }
  const linhas = Array.isArray(r.dados) ? (r.dados as LinhaQr[]) : [];
  return { linha: linhas[0] ?? null };
}

async function atualizarQr(
  config: ConfigServidor,
  filtro: string,
  campos: Record<string, unknown>,
): Promise<boolean> {
  const r = await chamarRest(config, `dalet_login_qr?${filtro}`, {
    method: 'PATCH',
    corpo: campos,
    prefer: 'return=minimal',
  });
  return r.ok;
}

/** Cancela QRs pendentes de convite de um e-mail (reenviar/remover). */
export async function revogarQrConvite(
  config: ConfigServidor,
  email: string,
): Promise<void> {
  await atualizarQr(
    config,
    `email=eq.${encodeURIComponent(email)}&tipo=eq.convite&estado=eq.pendente`,
    { estado: 'cancelado', cancelado_em: new Date().toISOString() },
  ).catch(() => false);
}

export interface NovoQr {
  id: string;
  codigo: string;
  url: string;
  expiraEm: string;
}

export async function criarCodigoQr(
  config: ConfigServidor,
  dados: {
    tipo: TipoQr;
    userId: string | null;
    geradoPor: string;
    geradorAparelhoId: string | null;
    email: string;
    nome: string | null;
    expiraEm: Date;
    authTipo: 'magiclink' | 'invite';
  },
): Promise<{ qr: NovoQr } | SaidaQr> {
  const codigo = gerarCodigoQr();
  const r = await chamarRest(config, 'dalet_login_qr', {
    method: 'POST',
    corpo: {
      codigo_hash: hashCodigoQr(codigo),
      tipo: dados.tipo,
      user_id: dados.userId,
      gerado_por: dados.geradoPor,
      gerador_aparelho_id: dados.geradorAparelhoId,
      email: dados.email,
      nome: dados.nome,
      estado: 'pendente',
      expira_em: dados.expiraEm.toISOString(),
      auth_tipo: dados.authTipo,
    },
    prefer: 'return=representation',
  });
  if (!r.ok) {
    if (falta014(r.status, r.dados)) return falhaQr(503, ERRO_014);
    return falhaQr(502, 'Não foi possível gerar o QR code agora. Tente de novo.');
  }
  const linhas = Array.isArray(r.dados) ? (r.dados as LinhaQr[]) : [];
  if (!linhas[0]?.id) return falhaQr(502, 'Não foi possível gerar o QR code agora. Tente de novo.');
  return {
    qr: {
      id: linhas[0].id,
      codigo,
      url: urlDoQr(codigo),
      expiraEm: dados.expiraEm.toISOString(),
    },
  };
}

// ---------- Gerar / estado / cancelar (aparelho já logado) ----------

export async function gerarQrOutroAparelho(
  config: ConfigServidor,
  usuario: UsuarioConta,
  aparelhoId: string,
): Promise<SaidaQr> {
  const leitura = await lerAcessoPorEmail(config, usuario.email);
  if (!('linha' in leitura)) return leitura;
  const acesso = leitura.linha;
  if (!acessoValeHoje(acesso)) {
    return falhaQr(
      403,
      'Este acesso não está valendo hoje. Peça liberação ao dono do Dalet.',
    );
  }
  // Limite de geração por hora, para o QR não virar torneira.
  const desde = new Date(Date.now() - 60 * 60 * 1000).toISOString();
  const recentes = await chamarRest(
    config,
    `dalet_login_qr?select=id&gerado_por=eq.${usuario.id}&criado_em=gte.${encodeURIComponent(desde)}&limit=${MAX_GERACOES_POR_HORA}`,
  );
  if (!recentes.ok) {
    if (falta014(recentes.status, recentes.dados)) return falhaQr(503, ERRO_014);
    return falhaQr(502, 'Não foi possível gerar o QR code agora. Tente de novo.');
  }
  if (Array.isArray(recentes.dados) && recentes.dados.length >= MAX_GERACOES_POR_HORA) {
    return falhaQr(429, 'Muitos QR codes gerados em pouco tempo. Aguarde e tente de novo.');
  }
  // Um QR pendente por aparelho gerador: o novo cancela o anterior.
  await atualizarQr(
    config,
    `gerado_por=eq.${usuario.id}&tipo=eq.outro-aparelho&estado=eq.pendente&gerador_aparelho_id=eq.${encodeURIComponent(aparelhoId)}`,
    { estado: 'cancelado', cancelado_em: new Date().toISOString() },
  );
  const criado = await criarCodigoQr(config, {
    tipo: 'outro-aparelho',
    userId: usuario.id,
    geradoPor: usuario.id,
    geradorAparelhoId: aparelhoId,
    email: usuario.email,
    nome: acesso?.nome ?? null,
    expiraEm: new Date(Date.now() + VALIDADE_OUTRO_APARELHO_MS),
    authTipo: 'magiclink',
  });
  if (!('qr' in criado)) return criado;
  return { codigo: 200, corpo: { ok: true, ...criado.qr } };
}

export async function estadoQr(
  config: ConfigServidor,
  usuario: UsuarioConta,
  id: string,
): Promise<SaidaQr> {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return falhaQr(400, 'Código inválido.');
  const r = await chamarRest(
    config,
    `dalet_login_qr?select=${COLUNAS_QR}&id=eq.${encodeURIComponent(id)}&limit=1`,
  );
  if (!r.ok) {
    if (falta014(r.status, r.dados)) return falhaQr(503, ERRO_014);
    return falhaQr(502, 'Não foi possível conferir agora. Tente de novo.');
  }
  const linhas = Array.isArray(r.dados) ? (r.dados as LinhaQr[]) : [];
  const linha = linhas[0];
  // Só quem gerou (ou quem entrou) enxerga o estado.
  if (!linha || (linha.gerado_por !== usuario.id && linha.user_id !== usuario.id)) {
    return falhaQr(404, 'Código não encontrado.');
  }
  const estado = estadoEfetivo(linha);
  if (estado === 'expirado' && linha.estado === 'pendente') {
    await atualizarQr(config, `id=eq.${linha.id}&estado=eq.pendente`, {
      estado: 'expirado',
    });
  }
  return {
    codigo: 200,
    corpo: {
      ok: true,
      id: linha.id,
      estado,
      expiraEm: linha.expira_em,
      usadoEm: linha.usado_em,
      aparelhoNome: linha.aparelho_nome,
    },
  };
}

export async function cancelarQr(
  config: ConfigServidor,
  usuario: UsuarioConta,
  id: string,
): Promise<SaidaQr> {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return falhaQr(400, 'Código inválido.');
  const r = await chamarRest(
    config,
    `dalet_login_qr?id=eq.${encodeURIComponent(id)}&gerado_por=eq.${usuario.id}&estado=eq.pendente`,
    {
      method: 'PATCH',
      corpo: { estado: 'cancelado', cancelado_em: new Date().toISOString() },
      prefer: 'return=representation',
    },
  );
  if (!r.ok) {
    if (falta014(r.status, r.dados)) return falhaQr(503, ERRO_014);
    return falhaQr(502, 'Não foi possível cancelar agora. Tente de novo.');
  }
  const linhas = Array.isArray(r.dados) ? r.dados : [];
  return {
    codigo: 200,
    corpo: {
      ok: true,
      cancelado: linhas.length > 0,
      mensagem:
        linhas.length > 0
          ? 'QR code cancelado. Ele não vale mais.'
          : 'Este QR code já não estava valendo.',
    },
  };
}

/** Entradas por QR que este usuário gerou, para o aviso no PC. */
export async function listarEntradasQr(
  config: ConfigServidor,
  usuario: UsuarioConta,
): Promise<SaidaQr> {
  const r = await chamarRest(
    config,
    `dalet_login_qr?select=id,tipo,estado,usado_em,aparelho_id,aparelho_nome,email&gerado_por=eq.${usuario.id}&estado=eq.usado&order=usado_em.desc&limit=10`,
  );
  if (!r.ok) {
    if (falta014(r.status, r.dados)) return falhaQr(503, ERRO_014);
    return falhaQr(502, 'Não foi possível listar agora. Tente de novo.');
  }
  const linhas = Array.isArray(r.dados) ? (r.dados as LinhaQr[]) : [];
  return {
    codigo: 200,
    corpo: {
      ok: true,
      entradas: linhas.map((l) => ({
        id: l.id,
        tipo: l.tipo,
        usadoEm: l.usado_em,
        aparelhoId: l.aparelho_id,
        aparelhoNome: l.aparelho_nome,
        email: l.email,
      })),
    },
  };
}

// ---------- Prever e confirmar (aparelho novo, sem sessão) ----------

async function conferirCodigoPendente(
  config: ConfigServidor,
  codigo: unknown,
): Promise<{ linha: LinhaQr; acesso: AcessoConta } | SaidaQr> {
  // Erro genérico para código errado, usado, cancelado ou
  // vencido: a tela não vira oráculo de quem tem conta.
  const generico = falhaQr(
    400,
    'Este QR code não vale mais. Gere um novo no aparelho que já está dentro.',
  );
  if (!codigoQrValido(codigo)) return generico;
  const leitura = await lerQrPorHash(config, hashCodigoQr(codigo));
  if (!('linha' in leitura)) return leitura;
  const linha = leitura.linha;
  if (!linha || estadoEfetivo(linha) !== 'pendente') return generico;
  if (linha.tentativas_confirmacao >= MAX_TENTATIVAS_CONFIRMACAO) return generico;
  const leituraAcesso = await lerAcessoPorEmail(config, linha.email);
  if (!('linha' in leituraAcesso)) return leituraAcesso;
  const acesso = leituraAcesso.linha;
  if (!acessoValeHoje(acesso)) {
    return falhaQr(
      403,
      'Este acesso não está valendo hoje. Peça liberação ao dono do Dalet.',
    );
  }
  return { linha, acesso: acesso as AcessoConta };
}

/**
 * Limite de 2 aparelhos da sincronização, conferido antes de
 * consumir o código: aparelho novo além do limite não queima o
 * QR; a tela manda remover um aparelho antes.
 */
async function aparelhoCabe(
  config: ConfigServidor,
  userId: string | null,
  aparelhoId: string,
): Promise<boolean> {
  if (!userId) return true;
  const r = await chamarRest(
    config,
    `dalet_aparelhos?select=aparelho_id&user_id=eq.${userId}&ativo=eq.true&limit=10`,
  );
  if (!r.ok || !Array.isArray(r.dados)) return true;
  const ids = (r.dados as Array<{ aparelho_id: string }>).map((a) => a.aparelho_id);
  return ids.includes(aparelhoId) || ids.length < 2;
}

export async function preverQr(
  config: ConfigServidor,
  codigo: unknown,
  aparelhoId: unknown,
): Promise<SaidaQr> {
  const conferencia = await conferirCodigoPendente(config, codigo);
  if (!('linha' in conferencia)) return conferencia;
  const { linha, acesso } = conferencia;
  const cabe = aparelhoIdValido(aparelhoId)
    ? await aparelhoCabe(config, linha.user_id ?? acesso.user_id, aparelhoId)
    : true;
  return {
    codigo: 200,
    corpo: {
      ok: true,
      tipo: linha.tipo,
      nome: linha.nome ?? acesso.nome ?? 'Conta do Dalet',
      emailMascarado: mascararEmail(linha.email),
      expiraEm: linha.expira_em,
      estudoIncluido: estudoIncluido(acesso),
      admIncluido: acesso.papel === 'dono',
      validoAte: acesso.valido_ate,
      aparelhoCabe: cabe,
    },
  };
}

interface SessaoAuth {
  accessToken: string;
  refreshToken: string;
  expiraEm: number;
  email: string;
  userId: string;
}

async function lerJson(resposta: Response | null): Promise<Record<string, unknown> | null> {
  if (!resposta) return null;
  const texto = await resposta.text().catch(() => '');
  try {
    return texto ? (JSON.parse(texto) as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

/**
 * Cria a sessão pelo caminho oficial do Supabase Auth, no
 * servidor: admin generate_link (não envia e-mail) e verify do
 * token_hash com a chave pública. O link/token gerado nunca sai
 * daqui; quem volta é só a sessão do aparelho novo.
 */
async function criarSessaoAuth(
  config: ConfigServidor,
  linha: LinhaQr,
): Promise<SessaoAuth | null> {
  const tentar = async (tipo: 'magiclink' | 'invite'): Promise<SessaoAuth | null> => {
    const gerado = await fetch(`${config.url}/auth/v1/admin/generate_link`, {
      method: 'POST',
      headers: {
        apikey: config.secreta,
        Authorization: `Bearer ${config.secreta}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        type: tipo,
        email: linha.email,
        redirect_to: URL_APP,
        ...(tipo === 'invite' && linha.nome ? { data: { nome: linha.nome } } : {}),
      }),
    }).catch(() => null);
    if (!gerado?.ok) return null;
    const dados = await lerJson(gerado);
    const propriedades = (dados?.properties ?? {}) as Record<string, unknown>;
    const tokenHash =
      typeof propriedades.hashed_token === 'string' ? propriedades.hashed_token : '';
    const tipoVerificacao =
      typeof propriedades.verification_type === 'string'
        ? propriedades.verification_type
        : tipo === 'invite'
          ? 'invite'
          : 'email';
    if (!tokenHash) return null;
    const verificado = await fetch(`${config.url}/auth/v1/verify`, {
      method: 'POST',
      headers: {
        apikey: config.anon,
        Authorization: `Bearer ${config.anon}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ type: tipoVerificacao, token_hash: tokenHash }),
    }).catch(() => null);
    if (!verificado?.ok) return null;
    const sessao = await lerJson(verificado);
    const usuario = (sessao?.user ?? {}) as Record<string, unknown>;
    if (
      typeof sessao?.access_token !== 'string' ||
      typeof sessao?.refresh_token !== 'string' ||
      typeof usuario.id !== 'string' ||
      typeof usuario.email !== 'string' ||
      usuario.email.toLowerCase() !== linha.email
    ) {
      return null;
    }
    if (linha.user_id && usuario.id !== linha.user_id) return null;
    const expiresIn = typeof sessao.expires_in === 'number' ? sessao.expires_in : 3600;
    return {
      accessToken: sessao.access_token,
      refreshToken: sessao.refresh_token,
      expiraEm: Date.now() + expiresIn * 1000,
      email: usuario.email.toLowerCase(),
      userId: usuario.id,
    };
  };

  const principal = await tentar(linha.auth_tipo);
  if (principal) return principal;
  // Convite pendente de conta que já confirmou por outro caminho:
  // o tipo invite pode recusar; o magiclink entra igual.
  if (linha.auth_tipo === 'invite') return tentar('magiclink');
  return null;
}

export async function confirmarQr(
  config: ConfigServidor,
  codigo: unknown,
  aparelhoId: unknown,
  aparelhoNome: unknown,
): Promise<SaidaQr> {
  if (!aparelhoIdValido(aparelhoId)) {
    return falhaQr(400, 'Não foi possível identificar este aparelho. Tente de novo.');
  }
  const conferencia = await conferirCodigoPendente(config, codigo);
  if (!('linha' in conferencia)) return conferencia;
  const { linha, acesso } = conferencia;
  const cabe = await aparelhoCabe(
    config,
    linha.user_id ?? acesso.user_id,
    aparelhoId,
  );
  if (!cabe) {
    return falhaQr(
      409,
      'Esta conta já tem 2 aparelhos. Remova um em Conta → Aparelhos no aparelho que já está dentro e gere um novo QR code.',
    );
  }

  // Consumo atômico antes de criar a sessão: uso único de
  // verdade, mesmo com dois toques ao mesmo tempo.
  const consumo = await chamarRest(config, 'rpc/dalet_login_qr_consumir', {
    method: 'POST',
    corpo: {
      p_codigo_hash: linha.codigo_hash,
      p_aparelho_id: aparelhoId,
      p_aparelho_nome: nomeAparelhoValido(aparelhoNome),
    },
  });
  if (!consumo.ok) {
    if (falta014(consumo.status, consumo.dados)) return falhaQr(503, ERRO_014);
    return falhaQr(502, 'Não foi possível entrar agora. Gere um novo QR code e tente de novo.');
  }
  const consumidos = Array.isArray(consumo.dados) ? (consumo.dados as LinhaQr[]) : [];
  if (consumidos.length === 0) {
    return falhaQr(
      400,
      'Este QR code não vale mais. Gere um novo no aparelho que já está dentro.',
    );
  }

  const sessao = await criarSessaoAuth(config, linha);
  if (!sessao) {
    // Código queimado de propósito: sessão pela metade não
    // deixa o QR reutilizável. A tela manda gerar outro.
    await atualizarQr(config, `id=eq.${linha.id}`, { estado: 'falhou' });
    return falhaQr(
      502,
      'Não foi possível criar a sessão agora. Gere um novo QR code e tente de novo.',
    );
  }

  // Liga o código e o acesso ao usuário confirmado; convite
  // pendente vira aceito. Melhor esforço: a sessão já existe.
  await atualizarQr(config, `id=eq.${linha.id}`, { user_id: sessao.userId });
  await chamarRest(
    config,
    `dalet_adm_acessos?email=eq.${encodeURIComponent(linha.email)}`,
    {
      method: 'PATCH',
      corpo: {
        user_id: sessao.userId,
        convite_estado: 'aceito',
        atualizado_em: new Date().toISOString(),
      },
      prefer: 'return=minimal',
    },
  ).catch(() => null);

  return {
    codigo: 200,
    corpo: {
      ok: true,
      tipo: linha.tipo,
      sessao,
      mensagem: 'Você entrou neste aparelho.',
    },
  };
}
