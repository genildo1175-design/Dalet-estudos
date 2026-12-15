/**
 * Janelas flutuantes e docking do Workspace (Lote 4).
 *
 * Funções puras sobre a configuração da sessão. A identidade do
 * painel é o lugar (slot 0–4): módulo, contexto e sincronização
 * vivem no lugar, então flutuar, minimizar, maximizar, fechar e
 * reencaixar não mudam ferramenta, referência, modo nem grupo.
 *
 * Semântica dos comandos (documentada para a interface):
 * - Flutuar: sai da árvore encaixada e vira janela sobreposta
 *   dentro da área do Workspace. Nunca abre janela do navegador.
 * - Minimizar: esconde a janela na bandeja inferior, montada e
 *   com contexto; restaurar devolve posição e tamanho.
 * - Maximizar: ocupa a área do Workspace; restaurar devolve a
 *   posição e o tamanho anteriores exatos.
 * - Reencaixar: volta à árvore dividindo o painel-alvo na região
 *   escolhida (esquerda/direita/superior/inferior), ou substituindo
 *   o alvo (troca de lugares, sem duplicar). Sem alvo, encaixa ao
 *   lado do primeiro painel encaixado; sem nenhum, vira a árvore.
 * - Fechar: remove o lugar da composição (encaixado ou flutuante)
 *   sem apagar módulo/contexto/sincronização. Volta pela bandeja
 *   "Painéis fechados" ou quando o catálogo pede a ferramenta.
 *
 * Persistência permanente de posições é o Lote 5: aqui tudo vive
 * só na sessão, como o restante da configuração.
 */
import { WORKSPACE_LAYOUT_TREES } from './workspaceLayouts';
import type {
  WorkspaceConfig,
  WorkspaceDockNode,
  WorkspaceDockRegion,
  WorkspaceFloatingWindow,
} from './workspaceTipos';

export const FLOATING_MIN_WIDTH = 300;
export const FLOATING_MIN_HEIGHT = 240;

let dockCounter = 0;
function dockId(prefix: string): string {
  dockCounter += 1;
  return `${prefix}-${Date.now().toString(36)}-${dockCounter}`;
}

/** Lugares presentes numa árvore, na ordem. */
export function dockTreeSlots(
  node: WorkspaceDockNode | null | undefined,
): number[] {
  if (!node) return [];
  if (node.kind === 'painel') return [node.slot];
  return node.filhos.flatMap((filho) => dockTreeSlots(filho.no));
}

/** Remove um lugar da árvore, colapsando divisões de um filho. */
export function removeSlotFromTree(
  node: WorkspaceDockNode | null,
  slot: number,
): WorkspaceDockNode | null {
  if (!node) return null;
  if (node.kind === 'painel') return node.slot === slot ? null : node;
  const filhos = node.filhos
    .map((filho) => ({ ...filho, no: removeSlotFromTree(filho.no, slot) }))
    .filter(
      (filho): filho is typeof filho & { no: WorkspaceDockNode } =>
        filho.no !== null,
    );
  if (filhos.length === 0) return null;
  if (filhos.length === 1) return filhos[0].no;
  return { ...node, filhos };
}

/**
 * Divide o nó do painel-alvo, colocando o lugar dado na região.
 * "substituir" troca os lugares: o alvo sai da árvore (quem chama
 * decide se ele flutua) e o lugar ocupa a posição dele.
 */
export function insertSlotIntoTree(
  node: WorkspaceDockNode | null,
  slot: number,
  region: WorkspaceDockRegion,
  targetSlot: number,
): WorkspaceDockNode {
  const leaf: WorkspaceDockNode = { kind: 'painel', slot };
  if (!node) return leaf;
  if (dockTreeSlots(node).includes(slot)) return node;
  const replace = (current: WorkspaceDockNode): WorkspaceDockNode => {
    if (current.kind === 'painel') {
      if (current.slot !== targetSlot) return current;
      if (region === 'substituir') return leaf;
      const horizontal = region === 'esquerda' || region === 'direita';
      const antes = region === 'esquerda' || region === 'superior';
      const filhos = [
        { id: 'alvo', no: current, padrao: 58, minimo: 20 },
        { id: 'novo', no: leaf, padrao: 42, minimo: 20 },
      ];
      return {
        kind: 'divisao',
        id: dockId('dock'),
        orientacao: horizontal ? 'horizontal' : 'vertical',
        filhos: antes ? [filhos[1], filhos[0]] : filhos,
      };
    }
    return {
      ...current,
      filhos: current.filhos.map((filho) => ({
        ...filho,
        no: replace(filho.no),
      })),
    };
  };
  if (!dockTreeSlots(node).includes(targetSlot)) {
    // Alvo sumiu (layout trocou): encaixa à direita da árvore.
    return {
      kind: 'divisao',
      id: dockId('dock'),
      orientacao: 'horizontal',
      filhos: [
        { id: 'alvo', no: node, padrao: 62, minimo: 25 },
        { id: 'novo', no: leaf, padrao: 38, minimo: 20 },
      ],
    };
  }
  return replace(node);
}

export function floatingOf(
  config: WorkspaceConfig,
  slot: number,
): WorkspaceFloatingWindow | null {
  return config.floatingWindows?.[slot] ?? null;
}

export function isClosed(config: WorkspaceConfig, slot: number): boolean {
  return (config.closedSlots ?? []).includes(slot);
}

/**
 * Árvore encaixada efetiva: a alterada pelo docking, ou a do
 * modelo filtrada pelos lugares flutuantes e fechados.
 */
export function effectiveDockTree(
  config: WorkspaceConfig,
): WorkspaceDockNode | null {
  if (config.dockTree !== null && config.dockTree !== undefined) {
    return config.dockTree;
  }
  let tree: WorkspaceDockNode | null =
    WORKSPACE_LAYOUT_TREES[config.layout];
  for (const slot of Object.keys(config.floatingWindows ?? {})) {
    tree = removeSlotFromTree(tree, Number(slot));
  }
  for (const slot of config.closedSlots ?? []) {
    tree = removeSlotFromTree(tree, slot);
  }
  return tree;
}

/** Lugares visíveis: encaixados + flutuantes não minimizados. */
export function workspaceActiveSlots(config: WorkspaceConfig): number[] {
  const docked = dockTreeSlots(effectiveDockTree(config));
  const floating = Object.entries(config.floatingWindows ?? {})
    .filter(([, win]) => win && !win.minimized)
    .map(([slot]) => Number(slot));
  return [...new Set([...docked, ...floating])].sort((a, b) => a - b);
}

function nextZ(config: WorkspaceConfig): number {
  const zs = Object.values(config.floatingWindows ?? {}).map(
    (win) => win?.z ?? 0,
  );
  return Math.max(0, ...zs) + 1;
}

function withFloating(
  config: WorkspaceConfig,
  slot: number,
  win: WorkspaceFloatingWindow | null,
): WorkspaceConfig {
  const floatingWindows = { ...(config.floatingWindows ?? {}) };
  if (win) floatingWindows[slot] = win;
  else delete floatingWindows[slot];
  return { ...config, floatingWindows };
}

/** Traz a janela para frente, sem tocar nas outras. */
export function bringFloatingToFront(
  config: WorkspaceConfig,
  slot: number,
): WorkspaceConfig {
  const win = floatingOf(config, slot);
  if (!win || win.z >= nextZ(config) - 1) return config;
  return withFloating(config, slot, { ...win, z: nextZ(config) });
}

/**
 * Flutua um lugar encaixado. A posição inicial vem de quem chama
 * (retângulo atual do painel, quando conhecido) ou de cascata.
 */
export function floatPanel(
  config: WorkspaceConfig,
  slot: number,
  rect?: { x: number; y: number; width: number; height: number },
): WorkspaceConfig {
  if (floatingOf(config, slot)) {
    return bringFloatingToFront(
      withFloating(config, slot, {
        ...floatingOf(config, slot)!,
        minimized: false,
      }),
      slot,
    );
  }
  const count = Object.keys(config.floatingWindows ?? {}).length;
  const win: WorkspaceFloatingWindow = {
    x: rect?.x ?? 48 + count * 36,
    y: rect?.y ?? 48 + count * 36,
    width: Math.max(FLOATING_MIN_WIDTH, rect?.width ?? 520),
    height: Math.max(FLOATING_MIN_HEIGHT, rect?.height ?? 460),
    z: nextZ(config),
    minimized: false,
    maximized: false,
  };
  return {
    ...withFloating(config, slot, win),
    dockTree: removeSlotFromTree(effectiveDockTree(config), slot),
    closedSlots: (config.closedSlots ?? []).filter((s) => s !== slot),
  };
}

/**
 * Reencaixa uma janela flutuante. Em "substituir", o painel-alvo
 * passa a flutuar no lugar geométrico da janela (troca honesta,
 * sem duplicar nem apagar o alvo).
 */
export function dockPanel(
  config: WorkspaceConfig,
  slot: number,
  region: WorkspaceDockRegion = 'direita',
  targetSlot?: number,
): WorkspaceConfig {
  const win = floatingOf(config, slot);
  if (!win) return config;
  const tree = effectiveDockTree(config);
  const docked = dockTreeSlots(tree);
  const target = targetSlot ?? docked[0] ?? slot;
  let next: WorkspaceConfig = {
    ...withFloating(config, slot, null),
    dockTree: insertSlotIntoTree(tree, slot, region, target),
    closedSlots: (config.closedSlots ?? []).filter((s) => s !== slot),
  };
  if (region === 'substituir' && target !== slot && docked.includes(target)) {
    next = withFloating(next, target, { ...win, z: nextZ(next) });
  }
  return next;
}

/** Fecha: remove da composição, preservando módulo e sincronização. */
export function closePanel(
  config: WorkspaceConfig,
  slot: number,
): WorkspaceConfig {
  return {
    ...withFloating(config, slot, null),
    dockTree: removeSlotFromTree(effectiveDockTree(config), slot),
    closedSlots: [...new Set([...(config.closedSlots ?? []), slot])],
  };
}

/** Reabre um lugar fechado, encaixado à direita da árvore atual. */
export function reopenPanel(
  config: WorkspaceConfig,
  slot: number,
): WorkspaceConfig {
  if (!isClosed(config, slot)) return config;
  const tree = effectiveDockTree(config);
  const docked = dockTreeSlots(tree);
  return {
    ...config,
    closedSlots: (config.closedSlots ?? []).filter((s) => s !== slot),
    dockTree:
      docked.length === 0
        ? { kind: 'painel', slot }
        : insertSlotIntoTree(tree, slot, 'direita', docked[docked.length - 1]),
  };
}

export function setFloatingMinimized(
  config: WorkspaceConfig,
  slot: number,
  minimized: boolean,
): WorkspaceConfig {
  const win = floatingOf(config, slot);
  if (!win) return config;
  return bringFloatingToFront(
    withFloating(config, slot, { ...win, minimized }),
    slot,
  );
}

export function setFloatingMaximized(
  config: WorkspaceConfig,
  slot: number,
  maximized: boolean,
): WorkspaceConfig {
  const win = floatingOf(config, slot);
  if (!win || win.maximized === maximized) return config;
  if (maximized) {
    return bringFloatingToFront(
      withFloating(config, slot, {
        ...win,
        maximized: true,
        minimized: false,
        restore: {
          x: win.x,
          y: win.y,
          width: win.width,
          height: win.height,
        },
      }),
      slot,
    );
  }
  const restore = win.restore ?? win;
  return withFloating(config, slot, {
    ...win,
    maximized: false,
    x: restore.x,
    y: restore.y,
    width: restore.width,
    height: restore.height,
    restore: undefined,
  });
}

/**
 * Limita posição/tamanho à área do Workspace: a janela nunca some
 * por completo; pelo menos a barra superior fica alcançável.
 */
export function clampFloatingRect(
  rect: { x: number; y: number; width: number; height: number },
  area: { width: number; height: number },
): { x: number; y: number; width: number; height: number } {
  const width = Math.min(
    Math.max(FLOATING_MIN_WIDTH, rect.width),
    Math.max(FLOATING_MIN_WIDTH, area.width),
  );
  const height = Math.min(
    Math.max(FLOATING_MIN_HEIGHT, rect.height),
    Math.max(FLOATING_MIN_HEIGHT, area.height),
  );
  return {
    width,
    height,
    x: Math.min(Math.max(-width + 120, rect.x), Math.max(0, area.width - 120)),
    y: Math.min(Math.max(0, rect.y), Math.max(0, area.height - 44)),
  };
}

export function moveFloating(
  config: WorkspaceConfig,
  slot: number,
  rect: { x: number; y: number; width: number; height: number },
  area: { width: number; height: number },
): WorkspaceConfig {
  const win = floatingOf(config, slot);
  if (!win || win.maximized) return config;
  return withFloating(config, slot, {
    ...win,
    ...clampFloatingRect(rect, area),
  });
}

/** Região de encaixe pelo ponto do ponteiro sobre a área. */
export function dockRegionAtPoint(
  point: { x: number; y: number },
  area: { width: number; height: number },
): WorkspaceDockRegion | null {
  const edgeX = Math.min(90, area.width * 0.12);
  const edgeY = Math.min(70, area.height * 0.12);
  if (point.x <= edgeX) return 'esquerda';
  if (point.x >= area.width - edgeX) return 'direita';
  if (point.y <= edgeY) return 'superior';
  if (point.y >= area.height - edgeY) return 'inferior';
  return null;
}

/** Sem duplicação: cada lugar aparece no máximo uma vez no todo. */
export function workspaceCompositionIsValid(
  config: WorkspaceConfig,
): boolean {
  const docked = dockTreeSlots(effectiveDockTree(config));
  const floating = Object.keys(config.floatingWindows ?? {}).map(Number);
  const closed = config.closedSlots ?? [];
  const all = [...docked, ...floating, ...closed];
  return new Set(all).size === all.length;
}
