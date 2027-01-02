// Ações de escrita do ADM do Dalet Estudos (POST).
// Arquivo com "_" na frente: não vira função própria na Vercel
// (limite de 12 do Hobby). Quem recebe a chamada é
// api/adm/dashboard.ts, que repassa todo POST para cá.
// Toda chamada confere sessão + dono no servidor (401 sem sessão,
// 403 não-dono) antes de qualquer escrita. Cada ação feita fica
// registrada em dalet_adm_acoes. Erros curtos em português, sem
// vazar chave nem link de convite (o link vai só por e-mail; a
// única exceção é o QR de convite, que volta só para a tela do
// dono que pediu, para a pessoa apontar a câmera na frente dele).
// Se o SQL 013 ainda não rodou, responde 503 orientando rodar o
// SQL antes — nada é gravado pela metade.
// Nenhum conteúdo privado é tocado aqui.
import {
  chamarRest,
  conferirDono,
  falta013,
  moduloProtegido,
  registrarAcao,
  responder,
  type ContextoDono,
  type PedidoAdm,
  type RespostaAdm,
} from './_dono.ts';
import {
  criarCodigoQr,
  expiracaoConviteQr,
  revogarQrConvite,
} from '../_lib/loginQr.ts';

const URL_APP = 'https://dalet-estudos.vercel.app/';
const ERRO_013 =
  'A escrita do ADM ainda não foi liberada no banco. Rode o SQL 013_adm_escrita.sql no Supabase e tente de novo.';

// ---------- Validações puras (testáveis sem rede) ----------

export const DIAS_CONVITE = [30, 90, 180, 365] as const;
export const TEMAS = ['atual', 'azul', 'branco'] as const;
// Reexportado do helper para teste local das validações puras.
export { MODULOS_PROTEGIDOS, moduloProtegido } from './_dono.ts';

export function normalizarEmail(valor: unknown): string {
  return typeof valor === 'string' ? valor.trim().toLowerCase() : '';
}

export function emailValido(email: string): boolean {
  return email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
}

export function diasConviteValido(dias: unknown): boolean {
  return typeof dias === 'number' && (DIAS_CONVITE as readonly number[]).includes(dias);
}

export function podeMudarModulo(moduloId: string, ligado: boolean): boolean {
  return ligado || !moduloProtegido(moduloId);
}

// Confirmação de remoção: precisa ser o e-mail exato, caractere a
// caractere, como está na lista. Sem isso, nada é apagado.
export function confirmacaoRemocaoValida(email: unknown, confirmacao: unknown): boolean {
  return (
    typeof email === 'string' &&
    typeof confirmacao === 'string' &&
    email.length > 0 &&
    confirmacao === email
  );
}

export function temaValido(tema: unknown): boolean {
  return typeof tema === 'string' && (TEMAS as readonly string[]).includes(tema);
}

// Aviso ativo exige texto de 1 a 280. Desativar pode vir sem texto
// (é só desligar o aviso atual).
export function textoAvisoValido(texto: unknown, ativo: boolean): boolean {
  if (typeof texto !== 'string') return false;
  const limpo = texto.trim();
  if (!ativo && limpo.length === 0) return true;
  return limpo.length >= 1 && limpo.length <= 280;
}

export function dataISO(hoje = new Date()): string {
  return hoje.toISOString().slice(0, 10);
}

export function somarDiasISO(data: string, dias: number): string {
  const base = new Date(`${data.slice(0, 10)}T00:00:00Z`);
  base.setUTCDate(base.getUTCDate() + dias);
  return base.toISOString().slice(0, 10);
}

function maiorData(a: string, b: string | null): string {
  return b && b.slice(0, 10) > a ? b.slice(0, 10) : a;
}

// Renovar: +90 dias a partir do maior entre hoje e o vencimento
// atual (renovar cedo não perde dias; vencido recomeça de hoje).
export function calcularRenovacao(
  validoAte: string | null,
  estudoAte: string | null,
  estudoLigado: boolean,
  hoje: string,
): { validoAte: string; estudoAte: string | null } {
  return {
    validoAte: somarDiasISO(maiorData(hoje, validoAte), 90),
    estudoAte: estudoLigado ? somarDiasISO(maiorData(hoje, estudoAte), 90) : estudoAte,
  };
}

// Ligar o estudo sem data futura: vale até o fim do acesso; se o
// acesso já venceu (ou não tem data), 90 dias a partir de hoje.
export function estudoAteAoLigar(
  estudoAte: string | null,
  validoAte: string | null,
  hoje: string,
): string {
  if (estudoAte && estudoAte.slice(0, 10) >= hoje) return estudoAte.slice(0, 10);
  if (validoAte && validoAte.slice(0, 10) >= hoje) return validoAte.slice(0, 10);
  return somarDiasISO(hoje, 90);
}

// ---------- Leitura do pedido (validação antes de tocar no banco) ----------

type PedidoValido =
  | { acao: 'convidar' | 'convite-qr'; nome: string | null; email: string; dias: number; comEstudo: boolean }
  | { acao: 'convite-qr-existente' | 'convite-qr-cancelar'; email: string }
  | { acao: 'reenviar' | 'renovar' | 'remover'; email: string }
  | { acao: 'estudo'; email: string; ligado: boolean }
  | { acao: 'modulo'; moduloId: string; ligado: boolean }
  | { acao: 'aviso'; texto: string; ativo: boolean }
  | { acao: 'tema'; tema: string };

type Analise = { ok: true; pedido: PedidoValido } | { ok: false; erro: string };

export function analisarPedido(corpo: Record<string, unknown>): Analise {
  const acao = corpo.acao;
  const email = normalizarEmail(corpo.email);
  switch (acao) {
    case 'convidar':
    case 'convite-qr': {
      if (!emailValido(email)) return { ok: false, erro: 'E-mail inválido. Confira e tente de novo.' };
      if (!diasConviteValido(corpo.dias))
        return { ok: false, erro: 'Prazo inválido. Use 30, 90, 180 ou 365 dias.' };
      if (typeof corpo.comEstudo !== 'boolean')
        return { ok: false, erro: 'Diga se o convite é com ou sem o Modo Estudo.' };
      const nomeBruto = corpo.nome;
      if (nomeBruto !== undefined && nomeBruto !== null && typeof nomeBruto !== 'string')
        return { ok: false, erro: 'Nome inválido.' };
      const nome = typeof nomeBruto === 'string' ? nomeBruto.trim().slice(0, 120) : '';
      return {
        ok: true,
        pedido: { acao, nome: nome || null, email, dias: corpo.dias as number, comEstudo: corpo.comEstudo },
      };
    }
    case 'convite-qr-existente':
    case 'convite-qr-cancelar': {
      if (!emailValido(email)) return { ok: false, erro: 'E-mail inválido. Confira e tente de novo.' };
      return { ok: true, pedido: { acao, email } };
    }
    case 'reenviar':
    case 'renovar': {
      if (!emailValido(email)) return { ok: false, erro: 'E-mail inválido. Confira e tente de novo.' };
      return { ok: true, pedido: { acao, email } };
    }
    case 'remover': {
      // Comparação exata com o e-mail como veio no pedido; só
      // depois normaliza para procurar no banco.
      if (!confirmacaoRemocaoValida(corpo.email, corpo.confirmacao))
        return { ok: false, erro: 'Para remover, digite o e-mail exato da pessoa.' };
      if (!emailValido(email)) return { ok: false, erro: 'E-mail inválido. Confira e tente de novo.' };
      return { ok: true, pedido: { acao, email } };
    }
    case 'estudo': {
      if (!emailValido(email)) return { ok: false, erro: 'E-mail inválido. Confira e tente de novo.' };
      if (typeof corpo.ligado !== 'boolean')
        return { ok: false, erro: 'Diga se o estudo fica ligado ou desligado.' };
      return { ok: true, pedido: { acao, email, ligado: corpo.ligado } };
    }
    case 'modulo': {
      const moduloId = typeof corpo.moduloId === 'string' ? corpo.moduloId.trim() : '';
      if (!/^[a-z0-9-]{1,80}$/.test(moduloId)) return { ok: false, erro: 'Módulo inválido.' };
      if (typeof corpo.ligado !== 'boolean')
        return { ok: false, erro: 'Diga se o módulo fica ligado ou desligado.' };
      if (!podeMudarModulo(moduloId, corpo.ligado))
        return { ok: false, erro: 'Este módulo é protegido e não pode ser desligado.' };
      return { ok: true, pedido: { acao, moduloId, ligado: corpo.ligado } };
    }
    case 'aviso': {
      if (typeof corpo.ativo !== 'boolean')
        return { ok: false, erro: 'Diga se o aviso fica ativo ou não.' };
      if (!textoAvisoValido(corpo.texto, corpo.ativo))
        return { ok: false, erro: 'O aviso precisa ter de 1 a 280 caracteres.' };
      return {
        ok: true,
        pedido: { acao, texto: (corpo.texto as string).trim(), ativo: corpo.ativo },
      };
    }
    case 'tema': {
      if (!temaValido(corpo.tema)) return { ok: false, erro: 'Tema inválido. Use atual, azul ou branco.' };
      return { ok: true, pedido: { acao, tema: corpo.tema as string } };
    }
    default:
      return { ok: false, erro: 'Ação desconhecida.' };
  }
}

// ---------- Banco (só depois de dono conferido e pedido válido) ----------

interface LinhaAcesso {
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

interface Saida {
  codigo: number;
  corpo: Record<string, unknown>;
}

function falha(codigo: number, erro: string): Saida {
  return { codigo, corpo: { erro } };
}

// Antes de qualquer escrita: as tabelas/colunas do 013 existem?
// Se não, 503 honesto e nada gravado pela metade.
async function garantir013(ctx: ContextoDono): Promise<Saida | null> {
  const sondas = await Promise.all([
    chamarRest(ctx, 'dalet_adm_acessos?select=user_id,estudo_ligado&limit=1'),
    chamarRest(ctx, 'dalet_adm_modulos?select=ligado&limit=1'),
    chamarRest(ctx, 'dalet_adm_avisos?select=id&limit=1'),
    chamarRest(ctx, 'dalet_adm_config?select=chave&limit=1'),
  ]);
  if (sondas.some((s) => falta013(s))) return falha(503, ERRO_013);
  if (sondas.some((s) => !s.ok))
    return falha(502, 'Não foi possível falar com o banco agora. Tente de novo.');
  return null;
}

async function lerAcesso(
  ctx: ContextoDono,
  email: string,
): Promise<{ linha: LinhaAcesso | null } | Saida> {
  const r = await chamarRest(
    ctx,
    `dalet_adm_acessos?select=nome,email,papel,ativo,estudo_ate,valido_ate,convite_estado,estudo_ligado,user_id&email=eq.${encodeURIComponent(email)}&limit=1`,
  );
  if (!r.ok) {
    if (falta013(r)) return falha(503, ERRO_013);
    return falha(502, 'Não foi possível ler o acesso agora. Tente de novo.');
  }
  const linhas = Array.isArray(r.dados) ? (r.dados as LinhaAcesso[]) : [];
  return { linha: linhas[0] ?? null };
}

async function gravarAcesso(
  ctx: ContextoDono,
  email: string,
  campos: Record<string, unknown>,
): Promise<Saida | null> {
  const r = await chamarRest(ctx, `dalet_adm_acessos?email=eq.${encodeURIComponent(email)}`, {
    method: 'PATCH',
    corpo: { ...campos, atualizado_em: new Date().toISOString() },
    prefer: 'return=minimal',
  });
  if (!r.ok) {
    if (falta013(r)) return falha(503, ERRO_013);
    return falha(502, 'Não foi possível gravar agora. Tente de novo.');
  }
  return null;
}

// ---------- E-mail de convite / link de entrada ----------

type Envio =
  | { estado: 'convite' | 'link'; userId: string | null }
  | { estado: 'limite' | 'erro' };

function ehLimiteEmail(status: number, dados: unknown): boolean {
  if (status === 429) return true;
  const d = dados as { error_code?: string; code?: string; msg?: string; message?: string } | null;
  const texto = `${d?.error_code || ''} ${d?.code || ''} ${d?.msg || ''} ${d?.message || ''}`.toLowerCase();
  return texto.includes('rate_limit') || texto.includes('rate limit');
}

function contaJaExiste(status: number, dados: unknown): boolean {
  const d = dados as { error_code?: string; code?: string; msg?: string; message?: string } | null;
  const texto = `${d?.error_code || ''} ${d?.code || ''} ${d?.msg || ''} ${d?.message || ''}`.toLowerCase();
  return (
    texto.includes('email_exists') ||
    texto.includes('user_already_exists') ||
    texto.includes('already registered') ||
    texto.includes('already exists') ||
    (status === 422 && texto.includes('email'))
  );
}

async function lerJson(resposta: Response | null): Promise<unknown> {
  if (!resposta) return null;
  const texto = await resposta.text().catch(() => '');
  try {
    return texto ? (JSON.parse(texto) as unknown) : null;
  } catch {
    return null;
  }
}

// Conta nova: convite do Supabase Auth (cria a conta e manda o
// e-mail). Conta que já existe: link de entrada por e-mail, com
// create_user:false para nunca criar duplicado. O link em si
// nunca aparece na resposta — vai só para o e-mail da pessoa.
async function enviarEmailAcesso(
  ctx: ContextoDono,
  email: string,
  nome: string | null,
): Promise<Envio> {
  const destino = encodeURIComponent(URL_APP);
  const convite = await fetch(`${ctx.url}/auth/v1/invite?redirect_to=${destino}`, {
    method: 'POST',
    headers: {
      apikey: ctx.secreta,
      Authorization: `Bearer ${ctx.secreta}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(nome ? { email, data: { nome } } : { email }),
  }).catch(() => null);
  if (convite?.ok) {
    const dados = (await lerJson(convite)) as { id?: string } | null;
    return { estado: 'convite', userId: dados?.id ?? null };
  }
  const dadosConvite = await lerJson(convite);
  if (convite && ehLimiteEmail(convite.status, dadosConvite)) return { estado: 'limite' };
  if (!convite || !contaJaExiste(convite.status, dadosConvite)) return { estado: 'erro' };

  const link = await fetch(`${ctx.url}/auth/v1/otp?redirect_to=${destino}`, {
    method: 'POST',
    headers: {
      apikey: ctx.anon,
      Authorization: `Bearer ${ctx.anon}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ email, create_user: false }),
  }).catch(() => null);
  if (link?.ok) return { estado: 'link', userId: null };
  const dadosLink = await lerJson(link);
  if (link && ehLimiteEmail(link.status, dadosLink)) return { estado: 'limite' };
  return { estado: 'erro' };
}

// ---------- Ações ----------

async function acaoConvidar(
  ctx: ContextoDono,
  pedido: Extract<PedidoValido, { acao: 'convidar' | 'convite-qr' }>,
): Promise<Saida> {
  const porQr = pedido.acao === 'convite-qr';
  const leitura = await lerAcesso(ctx, pedido.email);
  if (!('linha' in leitura)) return leitura;
  const existente = leitura.linha;
  // Nunca rebaixar o dono a testador por um convite.
  if (existente?.papel === 'dono' || pedido.email === ctx.usuario.email) {
    return falha(400, 'Este e-mail é do dono. Não precisa de convite.');
  }
  const hoje = dataISO();
  const validoAte = somarDiasISO(hoje, pedido.dias);
  const estudoAte = pedido.comEstudo ? validoAte : null;
  // Quem já aceitou continua 'aceito' (recebe link de entrada, não
  // volta a pendente). Novo, pendente ou cancelado: 'pendente'.
  const conviteEstado = existente?.convite_estado === 'aceito' ? 'aceito' : 'pendente';
  const r = await chamarRest(ctx, 'dalet_adm_acessos?on_conflict=email', {
    method: 'POST',
    corpo: {
      nome: pedido.nome ?? existente?.nome ?? null,
      email: pedido.email,
      papel: 'testador',
      ativo: true,
      convite_estado: conviteEstado,
      valido_ate: validoAte,
      estudo_ligado: pedido.comEstudo,
      estudo_ate: estudoAte,
      atualizado_em: new Date().toISOString(),
    },
    prefer: 'resolution=merge-duplicates,return=minimal',
  });
  if (!r.ok) {
    if (falta013(r)) return falha(503, ERRO_013);
    return falha(502, 'Não foi possível registrar o acesso agora. Tente de novo.');
  }
  if (porQr) {
    // Mesmo convite, outra entrega: sem e-mail, sem duplicar a
    // linha de acesso. QR pendente anterior deste e-mail morre.
    await revogarQrConvite(ctx, pedido.email);
    const expiraEm = expiracaoConviteQr(validoAte);
    if (!expiraEm) {
      return falha(400, 'A validade deste convite já venceu. Renove antes de gerar o QR code.');
    }
    const criado = await criarCodigoQr(ctx, {
      tipo: 'convite',
      userId: existente?.user_id ?? null,
      geradoPor: ctx.usuario.id,
      geradorAparelhoId: null,
      email: pedido.email,
      nome: pedido.nome ?? existente?.nome ?? null,
      expiraEm,
      authTipo: conviteEstado === 'aceito' ? 'magiclink' : 'invite',
    });
    if (!('qr' in criado)) return criado;
    await registrarAcao(ctx, 'convite por QR', pedido.email);
    return {
      codigo: 200,
      corpo: {
        ok: true,
        email: pedido.email,
        validoAte,
        estudoAte,
        estudoLigado: pedido.comEstudo,
        conviteEstado,
        qr: criado.qr,
        mensagem: `QR code do convite pronto para ${pedido.email}. Acesso válido até ${validoAte}.`,
      },
    };
  }
  // Convite por e-mail novo também aposenta QR pendente antigo:
  // uma entrega vigente por vez, sem duas chaves circulando.
  await revogarQrConvite(ctx, pedido.email);
  const envio = await enviarEmailAcesso(ctx, pedido.email, pedido.nome ?? existente?.nome ?? null);
  if (envio.estado === 'convite' && envio.userId) {
    // Liga a linha ao usuário criado; se falhar, a remoção acha
    // pelo e-mail depois. Não derruba o convite por isso.
    await gravarAcesso(ctx, pedido.email, { user_id: envio.userId }).catch(() => null);
  }
  await registrarAcao(ctx, 'convidar', pedido.email);
  const base = {
    ok: true,
    email: pedido.email,
    validoAte,
    estudoAte,
    estudoLigado: pedido.comEstudo,
    conviteEstado,
  };
  if (envio.estado === 'limite') {
    return {
      codigo: 200,
      corpo: {
        ...base,
        emailEnviado: false,
        mensagem:
          'Acesso registrado, mas o e-mail não saiu agora: limite de envio atingido. Use Reenviar daqui a pouco.',
      },
    };
  }
  if (envio.estado === 'erro') {
    return {
      codigo: 200,
      corpo: {
        ...base,
        emailEnviado: false,
        mensagem: 'Acesso registrado, mas o e-mail não saiu agora. Use Reenviar daqui a pouco.',
      },
    };
  }
  return {
    codigo: 200,
    corpo: {
      ...base,
      emailEnviado: true,
      mensagem:
        envio.estado === 'convite'
          ? `Convite enviado para ${pedido.email}. Acesso válido até ${validoAte}.`
          : `Link de entrada enviado para ${pedido.email}. Acesso válido até ${validoAte}.`,
    },
  };
}

// QR para um convite que já existe: não muda validade, Estudo
// nem estado — só troca a entrega. O QR vale até 7 dias, nunca
// além do fim do acesso já registrado.
async function acaoConviteQrExistente(ctx: ContextoDono, email: string): Promise<Saida> {
  const leitura = await lerAcesso(ctx, email);
  if (!('linha' in leitura)) return leitura;
  const linha = leitura.linha;
  if (!linha) return falha(404, 'Acesso não encontrado para este e-mail.');
  if (linha.papel === 'dono') return falha(400, 'Este e-mail é do dono. Não precisa de convite.');
  if (!linha.ativo) return falha(400, 'Este acesso está desligado. Renove antes de gerar o QR code.');
  const expiraEm = expiracaoConviteQr(linha.valido_ate);
  if (!expiraEm) {
    return falha(400, 'A validade deste convite já venceu. Renove antes de gerar o QR code.');
  }
  await revogarQrConvite(ctx, email);
  const criado = await criarCodigoQr(ctx, {
    tipo: 'convite',
    userId: linha.user_id,
    geradoPor: ctx.usuario.id,
    geradorAparelhoId: null,
    email,
    nome: linha.nome,
    expiraEm,
    authTipo: linha.convite_estado === 'aceito' ? 'magiclink' : 'invite',
  });
  if (!('qr' in criado)) return criado;
  await registrarAcao(ctx, 'convite por QR', email);
  return {
    codigo: 200,
    corpo: {
      ok: true,
      email,
      validoAte: linha.valido_ate,
      estudoAte: linha.estudo_ate,
      estudoLigado: linha.estudo_ligado,
      conviteEstado: linha.convite_estado,
      qr: criado.qr,
      mensagem: `QR code do convite pronto para ${email}.`,
    },
  };
}

async function acaoConviteQrCancelar(ctx: ContextoDono, email: string): Promise<Saida> {
  await revogarQrConvite(ctx, email);
  await registrarAcao(ctx, 'cancelar QR de convite', email);
  return {
    codigo: 200,
    corpo: { ok: true, email, mensagem: 'QR code do convite cancelado. Ele não vale mais.' },
  };
}

async function acaoReenviar(ctx: ContextoDono, email: string): Promise<Saida> {
  const leitura = await lerAcesso(ctx, email);
  if (!('linha' in leitura)) return leitura;
  if (!leitura.linha) return falha(404, 'Acesso não encontrado para este e-mail.');
  const linha = leitura.linha;
  // Mesmo envio do convite, sem duplicar linha e sem mexer na
  // validade. Quem já aceitou continua 'aceito'; os demais voltam
  // (ou ficam) 'pendente' até entrarem pelo link. O QR pendente
  // anterior morre: uma entrega vigente por vez.
  await revogarQrConvite(ctx, email);
  const envio = await enviarEmailAcesso(ctx, email, linha.nome);
  if (envio.estado === 'limite') {
    return falha(429, 'Limite de e-mails atingido agora. Tente reenviar daqui a pouco.');
  }
  if (envio.estado === 'erro') {
    return falha(502, 'Não foi possível enviar o e-mail agora. Tente de novo.');
  }
  const campos: Record<string, unknown> = {};
  if (linha.convite_estado !== 'aceito') campos.convite_estado = 'pendente';
  if (envio.estado === 'convite' && envio.userId) campos.user_id = envio.userId;
  if (Object.keys(campos).length > 0) {
    await gravarAcesso(ctx, email, campos).catch(() => null);
  }
  await registrarAcao(ctx, 'reenviar convite', email);
  return {
    codigo: 200,
    corpo: {
      ok: true,
      email,
      emailEnviado: true,
      mensagem:
        envio.estado === 'convite'
          ? `Convite reenviado para ${email}.`
          : `Link de entrada reenviado para ${email}.`,
    },
  };
}

async function acaoRenovar(ctx: ContextoDono, email: string): Promise<Saida> {
  const leitura = await lerAcesso(ctx, email);
  if (!('linha' in leitura)) return leitura;
  if (!leitura.linha) return falha(404, 'Acesso não encontrado para este e-mail.');
  const linha = leitura.linha;
  const datas = calcularRenovacao(linha.valido_ate, linha.estudo_ate, linha.estudo_ligado, dataISO());
  const erro = await gravarAcesso(ctx, email, {
    ativo: true,
    valido_ate: datas.validoAte,
    estudo_ate: datas.estudoAte,
  });
  if (erro) return erro;
  await registrarAcao(ctx, 'renovar', email);
  return {
    codigo: 200,
    corpo: {
      ok: true,
      email,
      validoAte: datas.validoAte,
      estudoAte: datas.estudoAte,
      mensagem: `Acesso de ${email} renovado até ${datas.validoAte}.`,
    },
  };
}

async function acharUsuarioAuth(
  ctx: ContextoDono,
  email: string,
  userIdConhecido: string | null,
): Promise<{ id: string | null } | Saida> {
  if (userIdConhecido) return { id: userIdConhecido };
  for (let pagina = 1; pagina <= 10; pagina += 1) {
    const resposta = await fetch(
      `${ctx.url}/auth/v1/admin/users?page=${pagina}&per_page=1000`,
      { headers: { apikey: ctx.secreta, Authorization: `Bearer ${ctx.secreta}` } },
    ).catch(() => null);
    if (!resposta?.ok) return falha(502, 'Não foi possível procurar a conta agora. Nada foi apagado.');
    const dados = (await lerJson(resposta)) as { users?: Array<{ id?: string; email?: string }> } | null;
    const usuarios = Array.isArray(dados?.users) ? dados.users : [];
    const achado = usuarios.find((u) => (u.email || '').toLowerCase() === email);
    if (achado?.id) return { id: achado.id };
    if (usuarios.length < 1000) break;
  }
  return { id: null };
}

async function acaoRemover(ctx: ContextoDono, email: string): Promise<Saida> {
  if (email === ctx.usuario.email) {
    return falha(400, 'O dono não pode ser removido.');
  }
  const leitura = await lerAcesso(ctx, email);
  if (!('linha' in leitura)) return leitura;
  if (!leitura.linha) return falha(404, 'Acesso não encontrado para este e-mail.');
  if (leitura.linha.papel === 'dono') {
    return falha(400, 'O dono não pode ser removido.');
  }
  // QR de convite pendente morre junto com a remoção.
  await revogarQrConvite(ctx, email);
  const achado = await acharUsuarioAuth(ctx, email, leitura.linha.user_id);
  if (!('id' in achado)) return achado;
  let authRemovido = false;
  if (achado.id) {
    // Apagar no Auth revoga as sessões da pessoa. Se isto falhar,
    // a linha de acesso fica, para poder tentar de novo.
    const resposta = await fetch(
      `${ctx.url}/auth/v1/admin/users/${encodeURIComponent(achado.id)}`,
      {
        method: 'DELETE',
        headers: { apikey: ctx.secreta, Authorization: `Bearer ${ctx.secreta}` },
      },
    ).catch(() => null);
    if (resposta?.ok) {
      authRemovido = true;
    } else if (resposta?.status !== 404) {
      return falha(502, 'Não foi possível apagar a conta agora. Nada foi apagado.');
    }
  }
  const r = await chamarRest(ctx, `dalet_adm_acessos?email=eq.${encodeURIComponent(email)}`, {
    method: 'DELETE',
    prefer: 'return=minimal',
  });
  if (!r.ok) {
    return falha(
      502,
      authRemovido
        ? 'A conta foi apagada, mas a linha de acesso ficou. Tente remover de novo.'
        : 'Não foi possível apagar a linha de acesso agora. Tente de novo.',
    );
  }
  await registrarAcao(ctx, 'remover', email);
  return {
    codigo: 200,
    corpo: {
      ok: true,
      email,
      authRemovido,
      mensagem: authRemovido
        ? `Conta e acesso de ${email} removidos.`
        : `Acesso de ${email} removido. A conta no Auth já não existia.`,
    },
  };
}

async function acaoEstudo(ctx: ContextoDono, email: string, ligado: boolean): Promise<Saida> {
  const leitura = await lerAcesso(ctx, email);
  if (!('linha' in leitura)) return leitura;
  if (!leitura.linha) return falha(404, 'Acesso não encontrado para este e-mail.');
  if (leitura.linha.papel === 'dono') {
    return falha(400, 'O estudo do dono fica sempre ligado.');
  }
  const campos: Record<string, unknown> = { estudo_ligado: ligado };
  let estudoAte = leitura.linha.estudo_ate;
  if (ligado) {
    estudoAte = estudoAteAoLigar(leitura.linha.estudo_ate, leitura.linha.valido_ate, dataISO());
    campos.estudo_ate = estudoAte;
  }
  const erro = await gravarAcesso(ctx, email, campos);
  if (erro) return erro;
  await registrarAcao(ctx, ligado ? 'ligar estudo' : 'desligar estudo', email);
  return {
    codigo: 200,
    corpo: {
      ok: true,
      email,
      estudoLigado: ligado,
      estudoAte,
      mensagem: ligado
        ? `Modo Estudo ligado para ${email} até ${estudoAte}.`
        : `Modo Estudo desligado para ${email}.`,
    },
  };
}

async function acaoModulo(ctx: ContextoDono, moduloId: string, ligado: boolean): Promise<Saida> {
  const r = await chamarRest(ctx, `dalet_adm_modulos?modulo_id=eq.${encodeURIComponent(moduloId)}`, {
    method: 'PATCH',
    corpo: {
      ligado,
      estado: ligado ? 'no ar' : 'desligado',
      atualizado_em: new Date().toISOString(),
    },
    prefer: 'return=representation',
  });
  if (!r.ok) {
    if (falta013(r)) return falha(503, ERRO_013);
    return falha(502, 'Não foi possível gravar agora. Tente de novo.');
  }
  const linhas = Array.isArray(r.dados) ? r.dados : [];
  if (linhas.length === 0) return falha(404, 'Módulo não encontrado.');
  await registrarAcao(ctx, ligado ? 'ligar módulo' : 'desligar módulo', moduloId);
  return {
    codigo: 200,
    corpo: {
      ok: true,
      moduloId,
      ligado,
      mensagem: ligado ? 'Módulo ligado.' : 'Módulo desligado.',
    },
  };
}

async function acaoAviso(ctx: ContextoDono, texto: string, ativo: boolean): Promise<Saida> {
  const agora = new Date().toISOString();
  if (!ativo && texto.length === 0) {
    // Só desligar o aviso atual, sem guardar texto novo.
    const r = await chamarRest(ctx, 'dalet_adm_avisos?ativo=eq.true', {
      method: 'PATCH',
      corpo: { ativo: false, atualizado_em: agora },
      prefer: 'return=minimal',
    });
    if (!r.ok) {
      if (falta013(r)) return falha(503, ERRO_013);
      return falha(502, 'Não foi possível gravar agora. Tente de novo.');
    }
    await registrarAcao(ctx, 'desativar aviso', null);
    return { codigo: 200, corpo: { ok: true, aviso: null, mensagem: 'Aviso desativado.' } };
  }
  // Grava o aviso novo já desligado; só depois desativa os outros
  // e ativa este. Assim, se algo falhar no caminho, o aviso que
  // estava no ar não some. O índice único do banco garante que
  // nunca ficam dois ativos, mesmo com dois cliques ao mesmo tempo.
  const inserido = await chamarRest(ctx, 'dalet_adm_avisos', {
    method: 'POST',
    corpo: { texto, ativo: false, atualizado_em: agora },
    prefer: 'return=representation',
  });
  if (!inserido.ok) {
    if (falta013(inserido)) return falha(503, ERRO_013);
    return falha(502, 'Não foi possível gravar o aviso agora. Tente de novo.');
  }
  const linhas = Array.isArray(inserido.dados)
    ? (inserido.dados as Array<{ id?: string }>)
    : [];
  const novoId = linhas[0]?.id;
  if (!ativo) {
    const r = await chamarRest(ctx, 'dalet_adm_avisos?ativo=eq.true', {
      method: 'PATCH',
      corpo: { ativo: false, atualizado_em: agora },
      prefer: 'return=minimal',
    });
    if (!r.ok) return falha(502, 'Aviso guardado, mas não foi possível desativar o atual.');
    await registrarAcao(ctx, 'desativar aviso', null);
    return { codigo: 200, corpo: { ok: true, aviso: null, mensagem: 'Aviso desativado.' } };
  }
  if (!novoId) return falha(502, 'Não foi possível gravar o aviso agora. Tente de novo.');
  const desligar = await chamarRest(
    ctx,
    `dalet_adm_avisos?ativo=eq.true&id=neq.${encodeURIComponent(novoId)}`,
    {
      method: 'PATCH',
      corpo: { ativo: false, atualizado_em: agora },
      prefer: 'return=minimal',
    },
  );
  if (!desligar.ok) {
    return falha(502, 'Não foi possível trocar o aviso agora. O aviso anterior continua no ar.');
  }
  const ativar = await chamarRest(ctx, `dalet_adm_avisos?id=eq.${encodeURIComponent(novoId)}`, {
    method: 'PATCH',
    corpo: { ativo: true, atualizado_em: new Date().toISOString() },
    prefer: 'return=minimal',
  });
  if (!ativar.ok) {
    const codigoBanco = (ativar.dados as { code?: string } | null)?.code;
    if (codigoBanco === '23505') {
      return falha(409, 'Outro aviso foi ativado ao mesmo tempo. Confira e tente de novo.');
    }
    return falha(502, 'Não foi possível ativar o aviso agora. Tente de novo.');
  }
  await registrarAcao(ctx, 'ativar aviso', null);
  return {
    codigo: 200,
    corpo: { ok: true, aviso: { texto }, mensagem: 'Aviso ativado.' },
  };
}

async function acaoTema(ctx: ContextoDono, tema: string): Promise<Saida> {
  const r = await chamarRest(ctx, 'dalet_adm_config?on_conflict=chave', {
    method: 'POST',
    corpo: { chave: 'tema', valor: tema, atualizado_em: new Date().toISOString() },
    prefer: 'resolution=merge-duplicates,return=minimal',
  });
  if (!r.ok) {
    if (falta013(r)) return falha(503, ERRO_013);
    return falha(502, 'Não foi possível gravar o tema agora. Tente de novo.');
  }
  await registrarAcao(ctx, 'tema', tema);
  return { codigo: 200, corpo: { ok: true, tema, mensagem: 'Tema guardado.' } };
}

// ---------- Entrada ----------

export async function handlerAcoes(req: PedidoAdm, res: RespostaAdm): Promise<void> {
  if (req.method !== 'POST') {
    responder(res, 405, { erro: 'Método não permitido.' });
    return;
  }
  const conferencia = await conferirDono(req);
  if (!conferencia.ok) {
    responder(res, conferencia.codigo, { erro: conferencia.erro });
    return;
  }
  const ctx = conferencia.contexto;
  let corpo: unknown = req.body;
  if (typeof corpo === 'string') {
    if (corpo.length > 10000) {
      responder(res, 400, { erro: 'Pedido grande demais.' });
      return;
    }
    try {
      corpo = JSON.parse(corpo) as unknown;
    } catch {
      responder(res, 400, { erro: 'Pedido inválido.' });
      return;
    }
  }
  if (!corpo || typeof corpo !== 'object' || Array.isArray(corpo)) {
    responder(res, 400, { erro: 'Pedido inválido.' });
    return;
  }
  const analise = analisarPedido(corpo as Record<string, unknown>);
  if (!analise.ok) {
    responder(res, 400, { erro: analise.erro });
    return;
  }
  const bloqueio = await garantir013(ctx);
  if (bloqueio) {
    responder(res, bloqueio.codigo, bloqueio.corpo);
    return;
  }
  const pedido = analise.pedido;
  let saida: Saida = falha(400, 'Ação desconhecida.');
  try {
    switch (pedido.acao) {
      case 'convidar':
      case 'convite-qr':
        saida = await acaoConvidar(ctx, pedido);
        break;
      case 'convite-qr-existente':
        saida = await acaoConviteQrExistente(ctx, pedido.email);
        break;
      case 'convite-qr-cancelar':
        saida = await acaoConviteQrCancelar(ctx, pedido.email);
        break;
      case 'reenviar':
        saida = await acaoReenviar(ctx, pedido.email);
        break;
      case 'renovar':
        saida = await acaoRenovar(ctx, pedido.email);
        break;
      case 'remover':
        saida = await acaoRemover(ctx, pedido.email);
        break;
      case 'estudo':
        saida = await acaoEstudo(ctx, pedido.email, pedido.ligado);
        break;
      case 'modulo':
        saida = await acaoModulo(ctx, pedido.moduloId, pedido.ligado);
        break;
      case 'aviso':
        saida = await acaoAviso(ctx, pedido.texto, pedido.ativo);
        break;
      case 'tema':
        saida = await acaoTema(ctx, pedido.tema);
        break;
    }
  } catch {
    saida = falha(502, 'Não foi possível concluir agora. Tente de novo.');
  }
  responder(res, saida.codigo, saida.corpo);
}
