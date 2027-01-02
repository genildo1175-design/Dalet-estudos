/**
 * Sincronização entre aparelhos (30 dez 2026, autorização de Genildo).
 * Conta somente por convite no Supabase existente; sem biblioteca nova:
 * Auth e tabelas por REST direto, chave anon pública + sessão do usuário.
 * Senha nunca é guardada. Oração privada nasce desligada (opt-in).
 */
import { dataPortal } from '../core/dataPortal';

export const SYNC_SESSAO_KEY = 'dalet-sync-sessao-v1';
export const SYNC_ESTADO_KEY = 'dalet-sync-estado-v1';
export const SYNC_APARELHO_KEY = 'dalet-sync-aparelho-v1';
export const SYNC_ORACAO_KEY = 'dalet-sync-oracao-optin-v1';

const TIPOS_ORACAO = new Set(['oracao', 'testemunho', 'gratidao']);
const CHAVES_FORA = new Set([
  SYNC_SESSAO_KEY, SYNC_ESTADO_KEY, SYNC_APARELHO_KEY, SYNC_ORACAO_KEY,
  'dalet-ultima-tela-v1',
]);

export interface SessaoSync {
  accessToken: string;
  refreshToken: string;
  expiraEm: number;
  email: string;
  userId: string;
}

export interface ResultadoSync {
  enviados: number;
  recebidos: number;
  conflitos: number;
  mensagem: string;
}

function lerJSON<T>(chave: string): T | null {
  try {
    const bruto = localStorage.getItem(chave);
    return bruto ? (JSON.parse(bruto) as T) : null;
  } catch { return null; }
}

export function sessaoAtual(): SessaoSync | null {
  return lerJSON<SessaoSync>(SYNC_SESSAO_KEY);
}

export function oracaoSyncLigada(): boolean {
  return localStorage.getItem(SYNC_ORACAO_KEY) === '1';
}

export function aparelhoId(): string {
  let id = localStorage.getItem(SYNC_APARELHO_KEY);
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem(SYNC_APARELHO_KEY, id);
  }
  return id;
}

function hash(texto: string): string {
  let h = 5381;
  for (let i = 0; i < texto.length; i += 1) h = ((h << 5) + h + texto.charCodeAt(i)) >>> 0;
  return h.toString(36) + ':' + texto.length;
}

/** Chaves locais sincronizáveis: tudo do Dalet, menos sessão/estado. */
export function chavesSincronizaveis(storage: Storage = localStorage): string[] {
  const chaves: string[] = [];
  for (let i = 0; i < storage.length; i += 1) {
    const chave = storage.key(i);
    if (!chave || CHAVES_FORA.has(chave)) continue;
    if (chave.startsWith('dalet-') || chave.startsWith('dalet_')) chaves.push(chave);
  }
  return chaves.sort();
}

function tipoDaChave(chave: string): string {
  if (chave.includes('caderno')) return 'anotacao';
  if (chave.includes('favorit')) return 'favorito';
  if (chave.includes('leitura') || chave.includes('progresso') || chave.includes('posicao')) return 'progresso';
  if (chave.includes('plano') || chave.includes('devocional')) return 'plano';
  return 'escolha';
}

/**
 * Separa o Caderno: itens de oração só saem do aparelho com opt-in ligado.
 * Sem opt-in, o registro sincronizado vai sem eles e eles ficam locais.
 */
export function separarCaderno(bruto: string | null, comOracao: boolean): { principal: string; oracao: unknown[] } {
  if (!bruto) return { principal: bruto ?? '', oracao: [] };
  try {
    const dados = JSON.parse(bruto) as { entradas?: Array<Record<string, unknown>> } | Array<Record<string, unknown>>;
    const entradas = Array.isArray(dados) ? dados : dados.entradas;
    if (!Array.isArray(entradas)) return { principal: bruto, oracao: [] };
    const oracao = entradas.filter((e) => TIPOS_ORACAO.has(String(e.tipo)));
    if (comOracao) return { principal: bruto, oracao };
    const resto = entradas.filter((e) => !TIPOS_ORACAO.has(String(e.tipo)));
    const principal = Array.isArray(dados) ? JSON.stringify(resto) : JSON.stringify({ ...dados, entradas: resto });
    return { principal, oracao };
  } catch { return { principal: bruto, oracao: [] }; }
}

/** Junta itens de oração baixados de volta ao Caderno local, por id. */
export function juntarOracaoNoCaderno(bruto: string | null, itens: unknown[]): string {
  if (!itens.length) return bruto ?? '';
  try {
    const dados = bruto ? JSON.parse(bruto) : { entradas: [] };
    const entradas: Array<Record<string, unknown>> = Array.isArray(dados) ? dados : (dados.entradas ?? []);
    const porId = new Map(entradas.map((e) => [String(e.id), e]));
    for (const item of itens as Array<Record<string, unknown>>) {
      if (item && item.id) porId.set(String(item.id), item);
    }
    const juntas = [...porId.values()];
    return Array.isArray(dados) ? JSON.stringify(juntas) : JSON.stringify({ ...dados, entradas: juntas });
  } catch { return bruto ?? ''; }
}

/**
 * Toda chamada da conta passa pelo portal de dados do core
 * (lote 1 da arquitetura, 1 jan 2027): Auth e tabelas com a
 * sessão, sem montar URL do Supabase fora do portal designado.
 */
function chamarAuth(caminho: string, init: RequestInit, sessao?: SessaoSync | null): Promise<Response> {
  return dataPortal.authConta(caminho, init, sessao?.accessToken);
}

function chamarRest(tabelaEQuery: string, init: RequestInit, sessao?: SessaoSync | null): Promise<Response> {
  return dataPortal.restConta(tabelaEQuery, init, sessao?.accessToken);
}

/** Mensagens do servidor de conta, sempre em português na tela. */
export function traduzirErroAuth(bruta?: string): string {
  const m = (bruta ?? '').toLowerCase();
  if (m.includes('invalid login credentials')) return 'E-mail ou senha não conferem. Se você entrou pelo link do e-mail, não precisa de senha: peça um novo link ou defina uma senha depois de entrar.';
  if (m.includes('email not confirmed')) return 'Este e-mail ainda não foi confirmado. Abra o link enviado para ele.';
  if (m.includes('rate limit') || m.includes('too many')) return 'Muitos pedidos em pouco tempo. Aguarde alguns minutos e tente de novo.';
  if (m.includes('expired') || m.includes('invalid or has expired')) return 'Este link venceu ou já foi usado. Peça um novo link ao dono do Dalet.';
  if (m.includes('password') && (m.includes('at least') || m.includes('weak') || m.includes('short'))) return 'Senha curta demais. Use pelo menos 6 caracteres.';
  if (m.includes('already registered') || m.includes('already been registered')) return 'Este e-mail já tem conta. Entre com a senha ou pelo link do e-mail.';
  return 'Não foi possível agora. Confira e tente de novo.';
}

export interface TokensDoLink { accessToken: string; refreshToken: string; expiraEm: number; tipo: string }

/**
 * Link do e-mail (convite/magic link) volta com a sessão no endereço,
 * depois do #: access_token, refresh_token, expires_in, type.
 * Sem isso a tela pedia senha de uma conta que ainda não tem senha.
 */
export function extrairTokensDoLink(hash: string): TokensDoLink | null {
  const inicio = hash.indexOf('access_token=');
  const erroInicio = hash.indexOf('error=');
  if (inicio < 0 && erroInicio < 0) return null;
  const params = new URLSearchParams(hash.slice(inicio >= 0 ? inicio : erroInicio));
  const erro = params.get('error_description') || params.get('error');
  if (erro) throw new Error(traduzirErroAuth(erro));
  const accessToken = params.get('access_token');
  const refreshToken = params.get('refresh_token');
  if (!accessToken || !refreshToken) return null;
  const expiresAt = Number(params.get('expires_at'));
  const expiresIn = Number(params.get('expires_in'));
  return {
    accessToken,
    refreshToken,
    expiraEm: expiresAt > 0 ? expiresAt * 1000 : Date.now() + (expiresIn > 0 ? expiresIn : 3600) * 1000,
    tipo: params.get('type') ?? '',
  };
}

/** Adota a sessão vinda do link do e-mail, guarda e limpa o endereço. */
export async function adotarSessaoDoLink(): Promise<SessaoSync | null> {
  let tokens: TokensDoLink | null;
  try {
    tokens = extrairTokensDoLink(window.location.hash);
  } catch (erro) {
    history.replaceState(null, '', window.location.pathname + window.location.search);
    throw erro;
  }
  if (!tokens) return null;
  const parcial: SessaoSync = { ...tokens, email: '', userId: '' };
  const resposta = await chamarAuth('user', { method: 'GET' }, parcial);
  const dados = await resposta.json().catch(() => ({}));
  history.replaceState(null, '', window.location.pathname + window.location.search);
  if (!resposta.ok || !dados.id) {
    throw new Error('Este link venceu ou já foi usado. Peça um novo link ao dono do Dalet.');
  }
  const sessao: SessaoSync = { ...parcial, email: dados.email ?? '', userId: dados.id };
  localStorage.setItem(SYNC_SESSAO_KEY, JSON.stringify(sessao));
  return sessao;
}

/**
 * Adota uma sessão criada pelo servidor no login por QR code.
 * Mesmo lugar e mesmo formato da sessão do link do e-mail e da
 * senha: quem chama já confirmou na tela do aparelho novo.
 */
export function adotarSessaoRecebida(sessao: SessaoSync): SessaoSync {
  if (!sessao.accessToken || !sessao.refreshToken || !sessao.userId) {
    throw new Error('Não foi possível entrar agora. Gere um novo QR code e tente de novo.');
  }
  localStorage.setItem(SYNC_SESSAO_KEY, JSON.stringify(sessao));
  return sessao;
}

/** Nome curto deste aparelho, igual ao registro da sincronização. */
export function nomeDesteAparelho(): string {
  return navigator.userAgent.includes('Android') ? 'Celular' : 'Computador ou tablet';
}

/** Senha opcional: quem entrou pelo link pode definir uma para depois. */
export async function definirSenha(novaSenha: string): Promise<void> {
  const inicial = sessaoAtual();
  if (!inicial) throw new Error('Entre na sua conta para definir a senha.');
  if (novaSenha.length < 6) throw new Error('Senha curta demais. Use pelo menos 6 caracteres.');
  const sessao = await renovarSePreciso(inicial);
  const resposta = await chamarAuth('user', {
    method: 'PUT',
    body: JSON.stringify({ password: novaSenha }),
  }, sessao);
  if (!resposta.ok) {
    const dados = await resposta.json().catch(() => ({}));
    throw new Error(traduzirErroAuth(dados.msg || dados.error_description || dados.message));
  }
}

export async function entrar(email: string, senha: string): Promise<SessaoSync> {
  const resposta = await chamarAuth('token?grant_type=password', {
    method: 'POST',
    body: JSON.stringify({ email: email.trim().toLowerCase(), password: senha }),
  });
  const dados = await resposta.json().catch(() => ({}));
  if (!resposta.ok) {
    throw new Error(traduzirErroAuth(dados.error_description || dados.msg));
  }
  const sessao: SessaoSync = {
    accessToken: dados.access_token,
    refreshToken: dados.refresh_token,
    expiraEm: Date.now() + (dados.expires_in ?? 3600) * 1000,
    email: dados.user?.email ?? email.trim().toLowerCase(),
    userId: dados.user?.id ?? '',
  };
  localStorage.setItem(SYNC_SESSAO_KEY, JSON.stringify(sessao));
  return sessao;
}

export async function sair(): Promise<void> {
  const sessao = sessaoAtual();
  localStorage.removeItem(SYNC_SESSAO_KEY);
  if (sessao) await chamarAuth('logout', { method: 'POST' }, sessao).catch(() => undefined);
}

async function renovarSePreciso(sessao: SessaoSync): Promise<SessaoSync> {
  if (Date.now() < sessao.expiraEm - 60_000) return sessao;
  const resposta = await chamarAuth('token?grant_type=refresh_token', {
    method: 'POST',
    body: JSON.stringify({ refresh_token: sessao.refreshToken }),
  });
  const dados = await resposta.json().catch(() => ({}));
  if (!resposta.ok) throw new Error('Sessão vencida. Entre de novo.');
  const nova: SessaoSync = {
    ...sessao,
    accessToken: dados.access_token,
    refreshToken: dados.refresh_token ?? sessao.refreshToken,
    expiraEm: Date.now() + (dados.expires_in ?? 3600) * 1000,
  };
  localStorage.setItem(SYNC_SESSAO_KEY, JSON.stringify(nova));
  return nova;
}

interface RegistroRemoto {
  tipo: string;
  registro_id: string;
  conteudo: { chave?: string; valor?: string };
  atualizado_em: string;
  apagado_em: string | null;
}

type Estado = Record<string, { hash: string; atualizadoEm: string }>;

/**
 * Sincroniza: baixa o que mudou, aplica sem apagar alteração local nova
 * (conflito guarda cópia local), depois envia o que mudou neste aparelho.
 * Sem internet, lança erro curto e nada local se perde — a fila é o
 * próprio estado: o que não subiu continua diferente do estado guardado.
 */
export async function sincronizarAgora(): Promise<ResultadoSync> {
  const inicial = sessaoAtual();
  if (!inicial) throw new Error('Entre na sua conta para sincronizar.');
  const sessao = await renovarSePreciso(inicial);
  const aparelho = aparelhoId();
  const comOracao = oracaoSyncLigada();
  const estado: Estado = lerJSON<Estado>(SYNC_ESTADO_KEY) ?? {};
  let recebidos = 0;
  let conflitos = 0;

  // Registra este aparelho (limite de 2 é imposto no banco).
  const regAparelho = await chamarRest('dalet_aparelhos?on_conflict=user_id,aparelho_id', {
    method: 'POST',
    headers: { Prefer: 'resolution=merge-duplicates,return=minimal' },
    body: JSON.stringify({
      user_id: sessao.userId,
      aparelho_id: aparelho,
      nome: nomeDesteAparelho(),
      ultimo_uso_em: new Date().toISOString(),
    }),
  }, sessao);
  if (regAparelho.status === 404 || regAparelho.status === 400) {
    throw new Error('A sincronização ainda não foi liberada no servidor. Avise o dono do Dalet.');
  }
  if (!regAparelho.ok) {
    throw new Error('Esta conta ainda não está autorizada, ou já tem 2 aparelhos. Peça liberação ao dono do Dalet.');
  }

  // Baixa registros principais.
  const baixa = await chamarRest(
    'dalet_sync_registros?select=tipo,registro_id,conteudo,atualizado_em,apagado_em&order=atualizado_em.asc&limit=1000',
    { method: 'GET' }, sessao,
  );
  if (!baixa.ok) throw new Error('Não foi possível baixar suas alterações agora.');
  const remotos = (await baixa.json()) as RegistroRemoto[];
  const remotoPorChave = new Map<string, RegistroRemoto>();

  for (const remoto of remotos) {
    const chave = remoto.conteudo?.chave;
    if (!chave || CHAVES_FORA.has(chave)) continue;
    remotoPorChave.set(chave, remoto);
    const conhecido = estado[chave];
    if (conhecido && conhecido.atualizadoEm >= remoto.atualizado_em) continue;
    const local = localStorage.getItem(chave);
    const valorRemoto = remoto.apagado_em ? null : (remoto.conteudo.valor ?? null);
    const localMudou = local !== null && (!conhecido || hash(local) !== conhecido.hash);
    if (localMudou && valorRemoto !== null && local !== valorRemoto) {
      // Conflito: não perde texto — guarda cópia e aplica o mais recente.
      localStorage.setItem(`${chave}-conflito-${Date.now()}`, local as string);
      conflitos += 1;
    }
    if (chave === 'dalet_caderno_v1' && valorRemoto !== null) {
      const { oracao } = separarCaderno(local, true);
      const junto = comOracao ? valorRemoto : juntarOracaoNoCaderno(valorRemoto, oracao);
      localStorage.setItem(chave, junto);
      estado[chave] = { hash: hash(junto), atualizadoEm: remoto.atualizado_em };
    } else if (valorRemoto === null) {
      localStorage.removeItem(chave);
      estado[chave] = { hash: '', atualizadoEm: remoto.atualizado_em };
    } else {
      localStorage.setItem(chave, valorRemoto);
      estado[chave] = { hash: hash(valorRemoto), atualizadoEm: remoto.atualizado_em };
    }
    recebidos += 1;
  }

  // Oração opt-in: baixa e junta ao Caderno.
  if (comOracao) {
    await chamarRest('dalet_sync_oracao_preferencia?on_conflict=user_id', {
      method: 'POST',
      headers: { Prefer: 'resolution=merge-duplicates,return=minimal' },
      body: JSON.stringify({ user_id: sessao.userId, sincronizar: true, atualizado_em: new Date().toISOString() }),
    }, sessao).catch(() => undefined);
    const baixaOracao = await chamarRest(
      'dalet_sync_oracao?select=registro_id,conteudo,atualizado_em,apagado_em&limit=1000',
      { method: 'GET' }, sessao,
    );
    if (baixaOracao.ok) {
      const itens = ((await baixaOracao.json()) as Array<{ conteudo: unknown; apagado_em: string | null }>)
        .filter((i) => !i.apagado_em).map((i) => i.conteudo);
      if (itens.length) {
        const junto = juntarOracaoNoCaderno(localStorage.getItem('dalet_caderno_v1'), itens);
        localStorage.setItem('dalet_caderno_v1', junto);
      }
    }
  }

  // Envia o que mudou neste aparelho.
  let enviados = 0;
  for (const chave of chavesSincronizaveis()) {
    if (chave.includes('-conflito-')) continue;
    let valor = localStorage.getItem(chave);
    if (valor === null) continue;
    if (chave === 'dalet_caderno_v1' && !comOracao) {
      valor = separarCaderno(valor, false).principal;
    }
    const h = hash(valor);
    if (estado[chave]?.hash === h) continue;
    const envio = await chamarRest('dalet_sync_registros?on_conflict=user_id,tipo,registro_id', {
      method: 'POST',
      headers: { Prefer: 'resolution=merge-duplicates,return=representation' },
      body: JSON.stringify({
        user_id: sessao.userId,
        tipo: tipoDaChave(chave),
        registro_id: chave,
        conteudo: { chave, valor },
        versao: Date.now(),
        aparelho_id: aparelho,
        mutacao_id: crypto.randomUUID(),
        apagado_em: null,
        atualizado_em: new Date().toISOString(),
      }),
    }, sessao);
    if (!envio.ok) throw new Error('Não foi possível enviar suas alterações agora. Elas continuam neste aparelho.');
    const [gravado] = (await envio.json().catch(() => [])) as RegistroRemoto[];
    estado[chave] = { hash: h, atualizadoEm: gravado?.atualizado_em ?? new Date().toISOString() };
    enviados += 1;
  }

  // Oração opt-in: envia itens.
  if (comOracao) {
    const { oracao } = separarCaderno(localStorage.getItem('dalet_caderno_v1'), true);
    for (const item of oracao as Array<Record<string, unknown>>) {
      if (!item.id) continue;
      await chamarRest('dalet_sync_oracao?on_conflict=user_id,registro_id', {
        method: 'POST',
        headers: { Prefer: 'resolution=merge-duplicates,return=minimal' },
        body: JSON.stringify({
          user_id: sessao.userId,
          registro_id: String(item.id),
          conteudo: item,
          versao: Date.now(),
          aparelho_id: aparelho,
          mutacao_id: crypto.randomUUID(),
          apagado_em: null,
          atualizado_em: new Date().toISOString(),
        }),
      }, sessao).catch(() => undefined);
    }
  }

  localStorage.setItem(SYNC_ESTADO_KEY, JSON.stringify(estado));
  return {
    enviados,
    recebidos,
    conflitos,
    mensagem: conflitos
      ? `Sincronizado. ${conflitos} conflito(s) guardado(s) em cópia neste aparelho.`
      : 'Sincronizado.',
  };
}

export async function apagarOracaoDaNuvem(): Promise<void> {
  const inicial = sessaoAtual();
  if (!inicial) return;
  const sessao = await renovarSePreciso(inicial);
  await chamarRest(`dalet_sync_oracao?user_id=eq.${sessao.userId}`, { method: 'DELETE' }, sessao);
  await chamarRest('dalet_sync_oracao_preferencia?on_conflict=user_id', {
    method: 'POST',
    headers: { Prefer: 'resolution=merge-duplicates,return=minimal' },
    body: JSON.stringify({ user_id: sessao.userId, sincronizar: false, atualizado_em: new Date().toISOString() }),
  }, sessao).catch(() => undefined);
}

export interface AparelhoSync { aparelho_id: string; nome: string; ultimo_uso_em: string }

export async function listarAparelhos(): Promise<AparelhoSync[]> {
  const inicial = sessaoAtual();
  if (!inicial) return [];
  const sessao = await renovarSePreciso(inicial);
  const resposta = await chamarRest('dalet_aparelhos?select=aparelho_id,nome,ultimo_uso_em&ativo=eq.true', { method: 'GET' }, sessao);
  if (!resposta.ok) return [];
  return (await resposta.json()) as AparelhoSync[];
}

export async function removerAparelho(id: string): Promise<void> {
  const inicial = sessaoAtual();
  if (!inicial) return;
  const sessao = await renovarSePreciso(inicial);
  await chamarRest(`dalet_aparelhos?user_id=eq.${sessao.userId}&aparelho_id=eq.${encodeURIComponent(id)}`, { method: 'DELETE' }, sessao);
}
