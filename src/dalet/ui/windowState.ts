/**
 * Estado da janela de cada painel, salvo neste aparelho (regra de
 * Genildo, 17 dez 2026: opção mudada pelo usuário volta igual ao
 * reiniciar, só mudando quando ele mudar).
 *
 * Guarda, por identidade estável do painel (a mesma da cor de
 * fundo): modo na web (flutuante ou gaveta), posição do popup,
 * tela cheia e altura expandida da folha no celular. Só grava em
 * gesto do usuário — abrir, fechar, cascata, reajuste à tela ou
 * perder a gaveta para outra janela não sobrescrevem a escolha.
 * Sem escolha salva, a janela abre como sempre abriu.
 */

export const WINDOW_STATE_STORAGE_KEY = 'dalet-window-state-v1';

export interface SavedWindowState {
  mode?: 'popup' | 'drawer';
  x?: number;
  y?: number;
  fullscreen?: boolean;
  expanded?: boolean;
}

type WindowStateStore = Record<string, SavedWindowState>;

function sanitizeSavedWindowState(raw: unknown): SavedWindowState {
  if (!raw || typeof raw !== 'object') return {};
  const value = raw as Partial<SavedWindowState>;
  const coord = (input: unknown): number | undefined =>
    typeof input === 'number' && Number.isFinite(input)
      ? Math.min(10000, Math.max(0, input))
      : undefined;
  return {
    mode:
      value.mode === 'popup' || value.mode === 'drawer'
        ? value.mode
        : undefined,
    x: coord(value.x),
    y: coord(value.y),
    fullscreen:
      typeof value.fullscreen === 'boolean' ? value.fullscreen : undefined,
    expanded:
      typeof value.expanded === 'boolean' ? value.expanded : undefined,
  };
}

function loadStore(): WindowStateStore {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(WINDOW_STATE_STORAGE_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : null;
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return {};
    }
    const store: WindowStateStore = {};
    for (const [id, value] of Object.entries(parsed)) {
      store[id] = sanitizeSavedWindowState(value);
    }
    return store;
  } catch {
    return {};
  }
}

export function loadWindowState(panelId: string): SavedWindowState {
  return loadStore()[panelId] ?? {};
}

/** Mescla o pedaço mudado pelo usuário, sem apagar o resto. */
export function saveWindowState(
  panelId: string,
  patch: SavedWindowState,
): void {
  if (typeof window === 'undefined') return;
  try {
    const store = loadStore();
    store[panelId] = sanitizeSavedWindowState({
      ...store[panelId],
      ...patch,
    });
    window.localStorage.setItem(
      WINDOW_STATE_STORAGE_KEY,
      JSON.stringify(store),
    );
  } catch {
    // Armazenamento indisponível: a escolha vale só nesta sessão.
  }
}
