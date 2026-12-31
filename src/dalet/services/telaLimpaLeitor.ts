/**
 * Tela limpa do Leitor (30 dez 2026, pedido de Genildo): um botão
 * esconde os menus de cima e de baixo e deixa só o necessário para
 * ler e trabalhar com a tela dividida — faixa fina com voltar,
 * livro/capítulo, capítulo anterior/próximo, busca, áudio, Aa e o
 * botão de sair; a barra inferior some e a lateral web também.
 *
 * O estado mora aqui, fora do módulo, porque quem esconde a barra
 * inferior é a casca (DaletShell) e quem liga/desliga é o Leitor.
 * A escolha fica salva neste aparelho (regra de 17 dez 2026): ao
 * fechar e reabrir, volta como o usuário deixou — e o botão de
 * sair continua visível na faixa fina. Fora do Leitor, a casca
 * mostra os menus normalmente; a escolha só vale no texto bíblico.
 */
import { useSyncExternalStore } from 'react';

export const TELA_LIMPA_LEITOR_KEY = 'dalet-tela-limpa-leitor-v1';

function lerSalvo(): boolean {
  try {
    return window.localStorage.getItem(TELA_LIMPA_LEITOR_KEY) === '1';
  } catch {
    return false;
  }
}

let atual = typeof window !== 'undefined' ? lerSalvo() : false;
const ouvintes = new Set<() => void>();

function avisar() {
  ouvintes.forEach((ouvinte) => ouvinte());
}

export function definirTelaLimpaLeitor(ligada: boolean) {
  if (atual === ligada) return;
  atual = ligada;
  try {
    window.localStorage.setItem(TELA_LIMPA_LEITOR_KEY, ligada ? '1' : '0');
  } catch {
    // Sem localStorage, vale só nesta sessão.
  }
  avisar();
}

function assinar(ouvinte: () => void) {
  ouvintes.add(ouvinte);
  const aoMudarNoutraAba = (event: StorageEvent) => {
    if (event.key !== TELA_LIMPA_LEITOR_KEY) return;
    const novo = event.newValue === '1';
    if (novo !== atual) {
      atual = novo;
      avisar();
    }
  };
  window.addEventListener('storage', aoMudarNoutraAba);
  return () => {
    ouvintes.delete(ouvinte);
    window.removeEventListener('storage', aoMudarNoutraAba);
  };
}

export function useTelaLimpaLeitor(): boolean {
  return useSyncExternalStore(
    assinar,
    () => atual,
    () => false,
  );
}
