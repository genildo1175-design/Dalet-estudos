/**
 * Telão Fase 1 (1 jan 2027, visual aprovado por Genildo) — dono
 * único no core, como Strong e interlinear: o Leitor (barrinha do
 * versículo), o módulo de controle e a tela da TV falam com este
 * serviço, sem ferramenta importar ferramenta.
 *
 * Desenho: um telão por conta (Supabase, migration 011). O dono
 * controla logado; a TV abre dalet-estudos.vercel.app/telao/<codigo>
 * sem login e só lê o estado daquele código, consultando a cada
 * 2 segundos (só a página da TV consulta; nada roda em segundo
 * plano no resto do aplicativo). "Novo link" troca o código e o
 * endereço antigo para de funcionar.
 *
 * A sessão é a mesma da Conta e Sincronização (chave local
 * dalet-sync-sessao-v1); aqui só lemos/renovamos o token, sem
 * importar a ferramenta de sincronização (cerca de fronteiras).
 * Toda chamada passa pelo portal de dados do core.
 */
import { dataPortal } from './dataPortal';

export type TemaTelao = 'claro' | 'escuro';

export interface VersiculoTelao {
  numero: number;
  texto: string;
}

export type EstadoTelao =
  | { tipo: 'espera'; tamanho: number; tema: TemaTelao }
  | { tipo: 'preto'; tamanho: number; tema: TemaTelao }
  | {
      tipo: 'versiculo';
      livroId: string;
      livro: string;
      capitulo: number;
      versiculo: number;
      referencia: string;
      texto: string;
      traducao: string;
      /** Capítulo inteiro, para Anterior/Próximo no controle. */
      versiculos: VersiculoTelao[];
      tamanho: number;
      tema: TemaTelao;
    };

export interface TelaoDoDono {
  codigo: string;
  estado: EstadoTelao;
  atualizadoEm: string;
}

export const ESTADO_ESPERA: EstadoTelao = {
  tipo: 'espera',
  tamanho: 100,
  tema: 'escuro',
};

const SESSAO_KEY = 'dalet-sync-sessao-v1';
export const TELAO_PREFS_KEY = 'dalet-telao-prefs-v1';

export interface PrefsTelao {
  tamanho: number;
  tema: TemaTelao;
}

export function lerPrefsTelao(): PrefsTelao {
  try {
    const bruto = localStorage.getItem(TELAO_PREFS_KEY);
    if (bruto) {
      const dados = JSON.parse(bruto) as Partial<PrefsTelao>;
      return {
        tamanho: limitarTamanho(dados.tamanho),
        tema: dados.tema === 'claro' ? 'claro' : 'escuro',
      };
    }
  } catch {
    // Preferência ilegível volta ao padrão, sem quebrar a tela.
  }
  return { tamanho: 100, tema: 'escuro' };
}

export function guardarPrefsTelao(prefs: PrefsTelao): void {
  try {
    localStorage.setItem(
      TELAO_PREFS_KEY,
      JSON.stringify({ tamanho: limitarTamanho(prefs.tamanho), tema: prefs.tema }),
    );
  } catch {
    // Sem armazenamento, a escolha vale só nesta abertura.
  }
}

/** Tamanho da letra na TV, em % (60–180, de 10 em 10). */
export function limitarTamanho(valor: unknown): number {
  const numero = typeof valor === 'number' ? valor : Number(valor);
  if (!Number.isFinite(numero)) return 100;
  return Math.min(180, Math.max(60, Math.round(numero / 10) * 10));
}

function texto(valor: unknown, maximo = 4000): string {
  return typeof valor === 'string' ? valor.slice(0, maximo) : '';
}

/**
 * Saneia o estado que vem da base: forma errada vira tela de
 * espera, nunca texto inventado nem tela quebrada na TV.
 */
export function validarEstadoTelao(bruto: unknown): EstadoTelao {
  if (!bruto || typeof bruto !== 'object') return { ...ESTADO_ESPERA };
  const dados = bruto as Record<string, unknown>;
  const tamanho = limitarTamanho(dados.tamanho);
  const tema: TemaTelao = dados.tema === 'claro' ? 'claro' : 'escuro';
  if (dados.tipo === 'preto') return { tipo: 'preto', tamanho, tema };
  if (dados.tipo !== 'versiculo') return { tipo: 'espera', tamanho, tema };
  const versiculosBrutos = Array.isArray(dados.versiculos)
    ? dados.versiculos
    : [];
  const versiculos: VersiculoTelao[] = versiculosBrutos
    .filter(
      (item): item is Record<string, unknown> =>
        !!item && typeof item === 'object',
    )
    .map((item) => ({
      numero: Number(item.numero),
      texto: texto(item.texto),
    }))
    .filter((item) => Number.isInteger(item.numero) && item.numero >= 1 && item.texto)
    .slice(0, 200);
  const versiculo = Number(dados.versiculo);
  const capitulo = Number(dados.capitulo);
  const textoVersiculo = texto(dados.texto);
  if (
    !Number.isInteger(versiculo) ||
    versiculo < 1 ||
    !Number.isInteger(capitulo) ||
    capitulo < 1 ||
    !textoVersiculo
  ) {
    return { tipo: 'espera', tamanho, tema };
  }
  return {
    tipo: 'versiculo',
    livroId: texto(dados.livroId, 80),
    livro: texto(dados.livro, 80),
    capitulo,
    versiculo,
    referencia: texto(dados.referencia, 120),
    texto: textoVersiculo,
    traducao: texto(dados.traducao, 40),
    versiculos: versiculos.length
      ? versiculos
      : [{ numero: versiculo, texto: textoVersiculo }],
    tamanho,
    tema,
  };
}

export interface EntradaVersiculoTelao {
  livroId: string;
  livro: string;
  capitulo: number;
  versiculo: number;
  texto: string;
  traducao: string;
  versiculos: VersiculoTelao[];
  prefs: PrefsTelao;
}

export function montarEstadoVersiculo(
  entrada: EntradaVersiculoTelao,
): EstadoTelao {
  return validarEstadoTelao({
    tipo: 'versiculo',
    livroId: entrada.livroId,
    livro: entrada.livro,
    capitulo: entrada.capitulo,
    versiculo: entrada.versiculo,
    referencia: `${entrada.livro} ${entrada.capitulo}:${entrada.versiculo}`,
    texto: entrada.texto,
    traducao: entrada.traducao,
    versiculos: entrada.versiculos,
    tamanho: entrada.prefs.tamanho,
    tema: entrada.prefs.tema,
  });
}

/**
 * Anterior/Próximo dentro do capítulo que já está no ar.
 * Sem vizinho (começo/fim do capítulo), devolve null e o controle
 * desliga o botão — nunca pula de capítulo sozinho na Fase 1.
 */
export function estadoVizinho(
  estado: EstadoTelao,
  delta: -1 | 1,
): EstadoTelao | null {
  if (estado.tipo !== 'versiculo') return null;
  const indice = estado.versiculos.findIndex(
    (item) => item.numero === estado.versiculo,
  );
  const vizinho = estado.versiculos[indice + delta];
  if (indice < 0 || !vizinho) return null;
  return {
    ...estado,
    versiculo: vizinho.numero,
    referencia: `${estado.livro} ${estado.capitulo}:${vizinho.numero}`,
    texto: vizinho.texto,
  };
}

/** Código do endereço da TV: /telao/<codigo> (16 hex). */
export function codigoDoCaminho(pathname: string): string | null {
  const casamento = /^\/telao\/([a-f0-9]{16})\/?$/i.exec(pathname.trim());
  return casamento ? casamento[1].toLowerCase() : null;
}

export function linkDoTelao(codigo: string, origem?: string): string {
  const base =
    origem ??
    (typeof window !== 'undefined'
      ? window.location.origin
      : 'https://dalet-estudos.vercel.app');
  return `${base.replace(/\/+$/, '')}/telao/${codigo}`;
}

interface SessaoLocal {
  accessToken: string;
  refreshToken: string;
  expiraEm: number;
  email: string;
  userId: string;
}

function sessaoLocal(): SessaoLocal | null {
  try {
    const bruto = localStorage.getItem(SESSAO_KEY);
    if (!bruto) return null;
    const dados = JSON.parse(bruto) as Partial<SessaoLocal>;
    if (!dados.accessToken || !dados.refreshToken) return null;
    return {
      accessToken: dados.accessToken,
      refreshToken: dados.refreshToken,
      expiraEm: Number(dados.expiraEm) || 0,
      email: dados.email ?? '',
      userId: dados.userId ?? '',
    };
  } catch {
    return null;
  }
}

export function temContaParaTelao(): boolean {
  return sessaoLocal() !== null;
}

async function sessaoValida(): Promise<SessaoLocal> {
  const sessao = sessaoLocal();
  if (!sessao) {
    throw new Error(
      'Entre na sua conta em Conta e sincronização para usar o Telão.',
    );
  }
  if (Date.now() < sessao.expiraEm - 60_000) return sessao;
  const resposta = await dataPortal.authConta(
    'token?grant_type=refresh_token',
    {
      method: 'POST',
      body: JSON.stringify({ refresh_token: sessao.refreshToken }),
    },
  );
  const dados = (await resposta.json().catch(() => ({}))) as Record<
    string,
    unknown
  >;
  if (!resposta.ok || typeof dados.access_token !== 'string') {
    throw new Error('Sessão vencida. Entre de novo em Conta e sincronização.');
  }
  const nova: SessaoLocal = {
    ...sessao,
    accessToken: dados.access_token,
    refreshToken:
      typeof dados.refresh_token === 'string'
        ? dados.refresh_token
        : sessao.refreshToken,
    expiraEm:
      Date.now() +
      (typeof dados.expires_in === 'number' ? dados.expires_in : 3600) * 1000,
  };
  try {
    localStorage.setItem(SESSAO_KEY, JSON.stringify(nova));
  } catch {
    // A sessão renovada vale nesta abertura mesmo sem guardar.
  }
  return nova;
}

interface LinhaTelao {
  codigo?: unknown;
  estado?: unknown;
  atualizado_em?: unknown;
}

async function rpcDoDono(
  nome: string,
  corpo: Record<string, unknown>,
): Promise<TelaoDoDono> {
  const sessao = await sessaoValida();
  const resposta = await dataPortal.restConta(
    `rpc/${nome}`,
    { method: 'POST', body: JSON.stringify(corpo) },
    sessao.accessToken,
  );
  const dados = (await resposta.json().catch(() => null)) as
    | LinhaTelao[]
    | { message?: unknown }
    | null;
  if (!resposta.ok || !Array.isArray(dados) || !dados[0]) {
    const detalhe =
      dados && !Array.isArray(dados) && typeof dados.message === 'string'
        ? dados.message
        : '';
    if (/dalet_telao|function|schema cache/i.test(detalhe)) {
      throw new Error(
        'O Telão ainda não foi ligado na base. Falta rodar o SQL do Telão (migration 011) no Supabase.',
      );
    }
    throw new Error(detalhe || 'Não foi possível falar com o Telão agora.');
  }
  const linha = dados[0];
  return {
    codigo: texto(linha.codigo, 64),
    estado: validarEstadoTelao(linha.estado),
    atualizadoEm: texto(linha.atualizado_em, 64),
  };
}

/** Meu telão: cria no primeiro uso e devolve código + o que está no ar. */
export function meuTelao(): Promise<TelaoDoDono> {
  return rpcDoDono('dalet_telao_meu', {});
}

/** Salva o que está no ar (versículo, espera ou tela preta). */
export function salvarEstadoTelao(estado: EstadoTelao): Promise<TelaoDoDono> {
  return rpcDoDono('dalet_telao_salvar', { p_estado: estado });
}

/** Novo link: troca o código e invalida o endereço antigo. */
export function novoLinkTelao(): Promise<TelaoDoDono> {
  return rpcDoDono('dalet_telao_novo_link', {});
}

/**
 * Leitura da TV, sem login: só o estado daquele código.
 * Código inexistente/ligado ainda não devolve null (tela de
 * espera honesta), falha de rede lança para a TV manter o último
 * versículo e tentar de novo.
 */
export async function lerTelaoDaTv(
  codigo: string,
  signal?: AbortSignal,
): Promise<EstadoTelao | null> {
  const resultado = await dataPortal.rpc<LinhaTelao[]>(
    'dalet_telao_ler',
    { p_codigo: codigo },
    { signal },
  );
  if (resultado.status === 'ok') {
    const linha = Array.isArray(resultado.data) ? resultado.data[0] : null;
    return linha ? validarEstadoTelao(linha.estado) : null;
  }
  if (resultado.status === 'absent') return null;
  throw resultado.error;
}

/**
 * Enviar ao telão a partir da barrinha do versículo (Leitor,
 * Modo Estudo): salva o versículo com o capítulo inteiro para
 * Anterior/Próximo, respeitando tamanho/tema guardados.
 */
export async function enviarVersiculoAoTelao(
  entrada: Omit<EntradaVersiculoTelao, 'prefs'>,
): Promise<TelaoDoDono> {
  const estado = montarEstadoVersiculo({
    ...entrada,
    prefs: lerPrefsTelao(),
  });
  return salvarEstadoTelao(estado);
}
