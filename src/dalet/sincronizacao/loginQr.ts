/**
 * Login por QR code — chamadas do cliente (preparado 2 jan 2027,
 * amostra aprovada por Genildo).
 *
 * O código temporário vem no # do endereço (#entrar-qr=...),
 * nunca vai em query e só viaja no corpo do POST para
 * /api/conta/login-qr. Senha nenhuma passa por aqui; a sessão
 * que volta da confirmação é adotada pelo mesmo lugar da
 * sincronização (adotarSessaoRecebida).
 */
import type { SessaoSync } from './sincronizacao';

export interface QrGerado {
  id: string;
  url: string;
  expiraEm: string;
}

export interface EstadoQrGerado {
  estado: 'pendente' | 'usado' | 'cancelado' | 'expirado' | 'falhou';
  expiraEm: string;
  usadoEm: string | null;
  aparelhoNome: string | null;
}

export interface PreviaQr {
  tipo: 'outro-aparelho' | 'convite';
  nome: string;
  emailMascarado: string;
  expiraEm: string;
  estudoIncluido: boolean;
  admIncluido: boolean;
  validoAte: string | null;
  aparelhoCabe: boolean;
}

export interface EntradaQr {
  id: string;
  tipo: 'outro-aparelho' | 'convite';
  usadoEm: string | null;
  aparelhoId: string | null;
  aparelhoNome: string | null;
  email: string;
}

/** Código do QR no endereço, ou null. Formato fechado de propósito. */
export function codigoQrDoEndereco(hash: string): string | null {
  const achado = /(?:^#|&)entrar-qr=([A-Za-z0-9_-]{43})(?:&|$)/.exec(hash);
  return achado ? achado[1] : null;
}

export function enderecoTemQr(hash: string): boolean {
  return codigoQrDoEndereco(hash) !== null;
}

/** Segundos que faltam para o QR vencer, nunca abaixo de zero. */
export function segundosRestantes(expiraEm: string, agora = Date.now()): number {
  return Math.max(0, Math.ceil((new Date(expiraEm).getTime() - agora) / 1000));
}

export function relogioCurto(segundos: number): string {
  const m = Math.floor(segundos / 60);
  const s = segundos % 60;
  return `${m}:${s < 10 ? '0' : ''}${s}`;
}

async function chamarQr(
  corpo: Record<string, unknown> | null,
  token?: string | null,
  consulta = '',
): Promise<Record<string, unknown>> {
  const resposta = await fetch(`/api/conta/login-qr${consulta}`, {
    method: corpo ? 'POST' : 'GET',
    headers: {
      ...(corpo ? { 'Content-Type': 'application/json' } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: corpo ? JSON.stringify(corpo) : undefined,
  });
  const dados = (await resposta.json().catch(() => null)) as
    | Record<string, unknown>
    | null;
  if (!resposta.ok || dados?.ok !== true) {
    throw new Error(
      typeof dados?.erro === 'string'
        ? dados.erro
        : 'Não foi possível agora. Tente de novo.',
    );
  }
  return dados;
}

export async function gerarQrOutroAparelho(
  token: string,
  aparelhoId: string,
): Promise<QrGerado> {
  const dados = await chamarQr({ acao: 'gerar', aparelhoId }, token);
  return {
    id: String(dados.id),
    url: String(dados.url),
    expiraEm: String(dados.expiraEm),
  };
}

export async function estadoQrGerado(
  token: string,
  id: string,
): Promise<EstadoQrGerado> {
  const dados = await chamarQr(null, token, `?id=${encodeURIComponent(id)}`);
  return {
    estado: dados.estado as EstadoQrGerado['estado'],
    expiraEm: String(dados.expiraEm),
    usadoEm: typeof dados.usadoEm === 'string' ? dados.usadoEm : null,
    aparelhoNome:
      typeof dados.aparelhoNome === 'string' ? dados.aparelhoNome : null,
  };
}

export async function cancelarQrGerado(token: string, id: string): Promise<string> {
  const dados = await chamarQr({ acao: 'cancelar', id }, token);
  return typeof dados.mensagem === 'string'
    ? dados.mensagem
    : 'QR code cancelado. Ele não vale mais.';
}

export async function listarEntradasQr(token: string): Promise<EntradaQr[]> {
  const dados = await chamarQr(null, token, '?lista=entradas');
  return Array.isArray(dados.entradas) ? (dados.entradas as EntradaQr[]) : [];
}

export async function preverQr(codigo: string, aparelhoId: string): Promise<PreviaQr> {
  const dados = await chamarQr({ acao: 'prever', codigo, aparelhoId });
  return {
    tipo: dados.tipo === 'convite' ? 'convite' : 'outro-aparelho',
    nome: String(dados.nome ?? 'Conta do Dalet'),
    emailMascarado: String(dados.emailMascarado ?? ''),
    expiraEm: String(dados.expiraEm),
    estudoIncluido: dados.estudoIncluido === true,
    admIncluido: dados.admIncluido === true,
    validoAte: typeof dados.validoAte === 'string' ? dados.validoAte : null,
    aparelhoCabe: dados.aparelhoCabe !== false,
  };
}

export async function confirmarQr(
  codigo: string,
  aparelhoId: string,
  aparelhoNome: string,
): Promise<SessaoSync> {
  const dados = await chamarQr({
    acao: 'confirmar',
    codigo,
    aparelhoId,
    aparelhoNome,
  });
  const sessao = dados.sessao as SessaoSync | undefined;
  if (!sessao?.accessToken || !sessao.refreshToken || !sessao.userId) {
    throw new Error('Não foi possível entrar agora. Gere um novo QR code e tente de novo.');
  }
  return sessao;
}
