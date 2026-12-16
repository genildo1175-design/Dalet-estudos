import type { DaletModuleId, DaletToolItem } from './navigation';
import type { DaletDestino } from './destinos';

/**
 * Pilha de navegação do Dalet (pedido de Genildo, 13 dez 2026: toda
 * página com seta de retorno à página anterior).
 *
 * O app troca de tela por estado central no DaletShell, sem rotas.
 * Cada "página" é este retrato: módulo, item do menu (subfoco),
 * ferramenta selecionada, aba inferior e rolagem da área central.
 * Funções puras, sem React nem navegador, para poder testar a lógica.
 */
export interface DaletPageSnapshot {
  moduleId: DaletModuleId;
  navItemId: string | null;
  /** Destino tipado dentro do módulo, quando houver. */
  destino: DaletDestino | null;
  selectedTool: DaletToolItem | null;
  bottomTabOverride: 'eu' | null;
  scrollTop: number;
}

export interface DaletNavigationHistory {
  /** Páginas anteriores, a mais recente por último. */
  past: DaletPageSnapshot[];
  /** Páginas desfeitas pelo voltar, para o avançar do navegador. */
  future: DaletPageSnapshot[];
}

export const HOME_SNAPSHOT: DaletPageSnapshot = {
  moduleId: 'inicio',
  navItemId: null,
  destino: null,
  selectedTool: null,
  bottomTabOverride: null,
  scrollTop: 0,
};

/** Mesma página = mesmo módulo e mesmo subfoco do menu. */
export function isSamePage(a: DaletPageSnapshot, b: DaletPageSnapshot): boolean {
  return (
    a.moduleId === b.moduleId &&
    a.navItemId === b.navItemId &&
    JSON.stringify(a.destino) === JSON.stringify(b.destino)
  );
}

/**
 * Registra a ida de `current` para `next`. Devolve null quando é a
 * mesma página (tocar de novo no item aberto não empilha nada).
 */
export function pushNavigation(
  history: DaletNavigationHistory,
  current: DaletPageSnapshot,
  next: DaletPageSnapshot,
): DaletNavigationHistory | null {
  if (isSamePage(current, next)) return null;
  return { past: [...history.past, current], future: [] };
}

/**
 * Volta uma página. Sem anterior, cai na inicial (a seta nunca fica
 * sem resposta); já na inicial sem anterior, não há para onde ir.
 */
export function goBackNavigation(
  history: DaletNavigationHistory,
  current: DaletPageSnapshot,
): { history: DaletNavigationHistory; page: DaletPageSnapshot } | null {
  const previous = history.past[history.past.length - 1];
  if (!previous) {
    if (current.moduleId === 'inicio') return null;
    return { history: { past: [], future: [] }, page: HOME_SNAPSHOT };
  }
  return {
    history: {
      past: history.past.slice(0, -1),
      future: [...history.future, current],
    },
    page: previous,
  };
}

/** Avança de novo para a página desfeita pelo voltar, se houver. */
export function goForwardNavigation(
  history: DaletNavigationHistory,
  current: DaletPageSnapshot,
): { history: DaletNavigationHistory; page: DaletPageSnapshot } | null {
  const next = history.future[history.future.length - 1];
  if (!next) return null;
  return {
    history: {
      past: [...history.past, current],
      future: history.future.slice(0, -1),
    },
    page: next,
  };
}
