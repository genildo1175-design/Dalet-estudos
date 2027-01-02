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
 *
 * Segunda correção (preparada 2 jan 2027, defeito relatado por
 * Genildo: ADM sumiu no celular logado como dono e nenhum aviso
 * explicou): o "não" não fica mais guardado de jeito nenhum —
 * só o "sim" é guardado, por poucos minutos. Toda conferência
 * tem prazo (AbortController) e uma nova tentativa, para rede
 * travada não esconder o item para sempre. E quem está logado
 * mas sem confirmação ganha um estado próprio
 * ('nao-confirmado'), para a tela da Conta dizer isso com
 * honestidade em vez de silêncio total.
 */
import { dataPortal } from '../core/dataPortal';

const SESSAO_KEY = 'dalet-sync-sessao-v1';
const CACHE_KEY = 'dalet-adm-dono-v3';
const CACHE_ANTIGA_KEY = 'dalet-adm-dono-v2';
// Só o "sim" fica guardado, e por poucos minutos.
export const CACHE_SIM_MS = 10 * 60 * 1000;
const PRAZO_CONFERENCIA_MS = 8000;

export type EstadoDono =
  | 'dono'
  | 'nao-dono'
  | 'sem-sessao'
  | 'nao-confirmado';

/** O "sim" guardado ainda vale? Mesmo usuário e dentro do prazo. */
export function cacheSimValido(
  guardado: { userId?: string; dono?: boolean; quando?: number } | null,
  userId: string,
  agora: number,
): boolean {
  return Boolean(
    guardado &&
      guardado.userId === userId &&
      guardado.dono === true &&
      typeof guardado.quando === 'number' &&
      agora - guardado.quando < CACHE_SIM_MS,
  );
}

function sinalComPrazo(): { signal: AbortSignal; cancelar: () => void } {
  const controle = new AbortController();
  const prazo = setTimeout(() => controle.abort(), PRAZO_CONFERENCIA_MS);
  return { signal: controle.signal, cancelar: () => clearTimeout(prazo) };
}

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
  const prazo = sinalComPrazo();
  try {
    const resposta = await dataPortal.authConta(
      'token?grant_type=refresh_token',
      {
        method: 'POST',
        body: JSON.stringify({ refresh_token: sessao.refreshToken }),
        signal: prazo.signal,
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
  } finally {
    prazo.cancelar();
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
  if (renovada?.accessToken) return renovada.accessToken;
  // Renovação morta com token já vencido: mandar o vencido só
  // rende 401. Sem expiração conhecida, tenta o guardado.
  if (sessao.expiraEm && Date.now() >= sessao.expiraEm) return null;
  return sessao.accessToken;
}

/**
 * Confere o dono com estado honesto: 'dono' só com o servidor
 * confirmando; 'nao-dono' só com 403 dele; logado sem resposta
 * firme é 'nao-confirmado' (rede, prazo, sessão sem renovar) e
 * a próxima abertura do menu pergunta de novo. O "não" nunca
 * fica guardado; só o "sim", por poucos minutos.
 */
export async function conferirDono(): Promise<EstadoDono> {
  const sessao = sessaoGuardada();
  if (!sessao?.accessToken || !sessao.userId) return 'sem-sessao';
  try {
    // Descarta o "não" preso da versão anterior, se ainda existir.
    sessionStorage.removeItem(CACHE_ANTIGA_KEY);
    const guardado = sessionStorage.getItem(CACHE_KEY);
    if (guardado) {
      const parsed = JSON.parse(guardado) as {
        userId?: string;
        dono?: boolean;
        quando?: number;
      };
      if (cacheSimValido(parsed, sessao.userId, Date.now())) return 'dono';
    }
  } catch {
    // Sem cache, pergunta ao servidor.
  }
  const conferir = async (token: string) => {
    const prazo = sinalComPrazo();
    try {
      return await fetch('/api/adm/dashboard?so=conferir', {
        headers: { Authorization: `Bearer ${token}` },
        signal: prazo.signal,
      });
    } finally {
      prazo.cancelar();
    }
  };
  for (let tentativa = 1; tentativa <= 2; tentativa++) {
    try {
      let token = await tokenValidoDaSessao();
      if (!token) return 'nao-confirmado';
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
        guardarSim(sessao.userId);
        return 'dono';
      }
      if (resposta.status === 403) return 'nao-dono';
      // 401 sem renovação e erro de servidor: nova tentativa
      // uma vez; depois, estado honesto sem guardar nada.
      if (tentativa === 2) return 'nao-confirmado';
    } catch {
      if (tentativa === 2) return 'nao-confirmado';
    }
    await new Promise((espera) => setTimeout(espera, 1500));
  }
  return 'nao-confirmado';
}

export async function ehDonoDoDalet(): Promise<boolean> {
  return (await conferirDono()) === 'dono';
}

function guardarSim(userId: string): void {
  try {
    sessionStorage.setItem(
      CACHE_KEY,
      JSON.stringify({ userId, dono: true, quando: Date.now() }),
    );
  } catch {
    // Cache é só economia de chamada.
  }
}
