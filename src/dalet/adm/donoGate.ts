/**
 * Portão do item ADM no menu (base preparada em 1 jan 2027).
 * Só pergunta ao servidor quando há sessão neste aparelho; quem não
 * está logado nem chama. A resposta fica guardada na sessão do
 * navegador para o menu não perguntar a cada tela. Isto só decide
 * mostrar o item — a trava de verdade é o servidor, que confere o
 * dono de novo em toda chamada do dashboard.
 */
const SESSAO_KEY = 'dalet-sync-sessao-v1';
const CACHE_KEY = 'dalet-adm-dono-v1';

interface SessaoGuardada {
  accessToken?: string;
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

export async function ehDonoDoDalet(): Promise<boolean> {
  const sessao = sessaoGuardada();
  if (!sessao?.accessToken || !sessao.userId) return false;
  try {
    const guardado = sessionStorage.getItem(CACHE_KEY);
    if (guardado) {
      const parsed = JSON.parse(guardado) as { userId?: string; dono?: boolean };
      if (parsed.userId === sessao.userId) return parsed.dono === true;
    }
  } catch {
    // Sem cache, pergunta ao servidor.
  }
  try {
    const resposta = await fetch('/api/adm/dashboard?so=conferir', {
      headers: { Authorization: `Bearer ${sessao.accessToken}` },
    });
    const dono = resposta.ok;
    try {
      sessionStorage.setItem(CACHE_KEY, JSON.stringify({ userId: sessao.userId, dono }));
    } catch {
      // Cache é só economia de chamada.
    }
    return dono;
  } catch {
    return false;
  }
}

export function tokenDaSessao(): string | null {
  return sessaoGuardada()?.accessToken ?? null;
}
