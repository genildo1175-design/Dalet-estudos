/**
 * Portão do item ADM no menu (base 1 jan 2027; correção mobile
 * na mesma noite, defeito relatado por Genildo: ADM não apareceu
 * no celular).
 *
 * Causa: o token de acesso da conta vence em cerca de 1 hora e a
 * sincronização renova antes de usar, mas este portão usava o
 * token cru guardado. No aparelho com sessão antiga (celular sem
 * sincronizar há horas), o servidor respondia 401, o item sumia e
 * o "não" ainda ficava guardado pela sessão inteira do navegador.
 *
 * Correção: renovar a sessão vencida antes de conferir (mesmo
 * caminho da sincronização, pelo portal de dados), tentar de novo
 * uma vez se vier 401, e só guardar "não é dono" quando o
 * servidor disser 403 — 401 e falta de rede nunca viram cache.
 * A chave do cache subiu de versão para descartar o "não" preso
 * da versão anterior. Isto só decide mostrar o item — a trava de
 * verdade é o servidor, que confere o dono em toda chamada.
 */
import { dataPortal } from '../core/dataPortal';

const SESSAO_KEY = 'dalet-sync-sessao-v1';
const CACHE_KEY = 'dalet-adm-dono-v2';

interface SessaoGuardada {
  accessToken?: string;
  refreshToken?: string;
  expiraEm?: number;
  email?: string;
  userId?: string;
}

function sessaoGuardada(): SessaoGuardada | null {
  try {
    const bruto = localStorage.getItem(SESSAO_KEY);
    return bruto ? (JSON.parse(bruto) as SessaoGuardada) : null;
  } catch {
    return null;
  }
}

/** Renova o token vencido e guarda a sessão nova no mesmo lugar. */
async function renovarSessao(
  sessao: SessaoGuardada,
): Promise<SessaoGuardada | null> {
  if (!sessao.refreshToken) return null;
  try {
    const resposta = await dataPortal.authConta(
      'token?grant_type=refresh_token',
      {
        method: 'POST',
        body: JSON.stringify({ refresh_token: sessao.refreshToken }),
      },
    );
    if (!resposta.ok) return null;
    const dados = (await resposta.json().catch(() => null)) as {
      access_token?: string;
      refresh_token?: string;
      expires_in?: number;
    } | null;
    if (!dados?.access_token) return null;
    const nova: SessaoGuardada = {
      ...sessao,
      accessToken: dados.access_token,
      refreshToken: dados.refresh_token ?? sessao.refreshToken,
      expiraEm: Date.now() + (dados.expires_in ?? 3600) * 1000,
    };
    try {
      localStorage.setItem(SESSAO_KEY, JSON.stringify(nova));
    } catch {
      // Sem guardar, a sessão nova vale para esta chamada.
    }
    return nova;
  } catch {
    return null;
  }
}

/**
 * Token válido para chamar o ADM: renova antes se estiver vencido
 * ou perto de vencer. Null quando não há sessão neste aparelho.
 */
export async function tokenValidoDaSessao(): Promise<string | null> {
  const sessao = sessaoGuardada();
  if (!sessao?.accessToken || !sessao.userId) return null;
  if (sessao.expiraEm && Date.now() < sessao.expiraEm - 60_000) {
    return sessao.accessToken;
  }
  const renovada = await renovarSessao(sessao);
  return renovada?.accessToken ?? sessao.accessToken;
}

export async function ehDonoDoDalet(): Promise<boolean> {
  const sessao = sessaoGuardada();
  if (!sessao?.accessToken || !sessao.userId) return false;
  try {
    const guardado = sessionStorage.getItem(CACHE_KEY);
    if (guardado) {
      const parsed = JSON.parse(guardado) as {
        userId?: string;
        dono?: boolean;
      };
      if (parsed.userId === sessao.userId) return parsed.dono === true;
    }
  } catch {
    // Sem cache, pergunta ao servidor.
  }
  const conferir = async (token: string) =>
    fetch('/api/adm/dashboard?so=conferir', {
      headers: { Authorization: `Bearer ${token}` },
    });
  try {
    let token = await tokenValidoDaSessao();
    if (!token) return false;
    let resposta = await conferir(token);
    if (resposta.status === 401) {
      // Token vencido sem o relógio saber: renova e tenta uma vez.
      const renovada = await renovarSessao(sessaoGuardada() ?? sessao);
      if (renovada?.accessToken && renovada.accessToken !== token) {
        token = renovada.accessToken;
        resposta = await conferir(token);
      }
    }
    if (resposta.ok) {
      guardarCache(sessao.userId, true);
      return true;
    }
    // Só o 403 é resposta definitiva ("logado, mas não é o dono").
    // 401 e erro de servidor não guardam nada: a próxima abertura
    // do menu pergunta de novo.
    if (resposta.status === 403) guardarCache(sessao.userId, false);
    return false;
  } catch {
    return false;
  }
}

function guardarCache(userId: string, dono: boolean): void {
  try {
    sessionStorage.setItem(CACHE_KEY, JSON.stringify({ userId, dono }));
  } catch {
    // Cache é só economia de chamada.
  }
}
