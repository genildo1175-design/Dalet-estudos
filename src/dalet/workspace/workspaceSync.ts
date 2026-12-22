/**
 * Distribuidor central de sincronização entre painéis (Lote 3).
 *
 * Toda a lógica de modos, grupos e propagação vive aqui, em
 * funções puras sobre a configuração do Workspace — nenhuma
 * ferramenta implementa sincronização própria. O hospedeiro
 * (`WorkspaceHost`) pergunta a este módulo qual é o contexto
 * efetivo de cada painel e para onde vai um pedido de navegação.
 *
 * Política de navegação manual (uniforme em todas as ferramentas):
 * - Painel sincronizado: pedir outro versículo move a Bíblia
 *   principal, e todos os que a acompanham vão junto. Navegar
 *   dentro da ferramenta (seletores próprios) é vista temporária;
 *   a próxima mudança do principal volta a sincronizar.
 * - Painel independente: pedir outro versículo muda só a
 *   referência dele. Nunca toca a posição global de leitura.
 * - Painel em grupo: pedir outro versículo muda a referência do
 *   grupo; só os membros recebem. Outros grupos e o principal
 *   não são alterados.
 *
 * Proteção contra ciclos: cada atualização carrega a origem
 * (principal, painel ou grupo) e o distribuidor devolve a mesma
 * configuração quando a referência pedida já é a atual — evento
 * repetido não propaga, não re-renderiza e não gera eco.
 */
import {
  WORKSPACE_PANEL_SLOTS,
  type PanelContext,
  type PanelSyncMode,
  type WorkspaceConfig,
  type WorkspacePanelSync,
  type WorkspaceSyncGroup,
  type WorkspaceSyncReference,
} from './workspaceTipos';

/** Paleta de cores dos grupos, com nome para o usuário escolher. */
export const WORKSPACE_SYNC_COLORS = [
  { id: 'azul', label: 'Azul', hex: '#2563eb' },
  { id: 'verde', label: 'Verde', hex: '#16a34a' },
  { id: 'roxo', label: 'Roxo', hex: '#7c3aed' },
  { id: 'laranja', label: 'Laranja', hex: '#ea580c' },
  { id: 'rosa', label: 'Rosa', hex: '#db2777' },
  { id: 'turquesa', label: 'Turquesa', hex: '#0d9488' },
] as const;

export function workspaceSyncColorHex(colorId: string): string {
  return (
    WORKSPACE_SYNC_COLORS.find((color) => color.id === colorId)?.hex ??
    WORKSPACE_SYNC_COLORS[0].hex
  );
}

/** Referência de um contexto de painel, sem os campos de entrega. */
export function syncReferenceOf(
  context: PanelContext,
): WorkspaceSyncReference {
  return {
    bookId: context.bookId,
    chapter: context.chapter,
    verse: context.verse,
    translationId: context.translationId,
  };
}

export function sameSyncReference(
  a: WorkspaceSyncReference,
  b: WorkspaceSyncReference,
): boolean {
  return (
    a.bookId === b.bookId &&
    a.chapter === b.chapter &&
    a.verse === b.verse &&
    a.translationId === b.translationId
  );
}

/**
 * Revisão derivada da referência: muda quando a referência muda,
 * para as ferramentas que comparam revisão reagirem sem contador
 * global nem eventos duplicados.
 */
export function syncReferenceRevision(
  reference: WorkspaceSyncReference,
): number {
  const key = `${reference.bookId}:${reference.chapter}:${
    reference.verse ?? ''
  }:${reference.translationId}`;
  let hash = 0;
  for (let i = 0; i < key.length; i += 1) {
    hash = (hash * 31 + key.charCodeAt(i)) | 0;
  }
  return hash;
}

/** Sincronização de um lugar, com retorno seguro ao padrão. */
export function panelSyncOf(
  config: WorkspaceConfig,
  slot: number,
): WorkspacePanelSync {
  return config.panelSync?.[slot] ?? { mode: 'sincronizado' };
}

export function syncGroupOf(
  config: WorkspaceConfig,
  groupId: string | undefined,
): WorkspaceSyncGroup | null {
  if (!groupId) return null;
  return config.syncGroups?.find((group) => group.id === groupId) ?? null;
}

/**
 * Contexto efetivo de um painel: sincronizado lê o principal,
 * independente lê a referência própria, grupo lê a do grupo.
 * Grupo apagado ou referência ausente volta ao principal, sem
 * travar a tela.
 */
export function resolvePanelSyncContext(
  config: WorkspaceConfig,
  slot: number,
  primary: PanelContext,
): { reference: WorkspaceSyncReference; followsPrimary: boolean } {
  const sync = panelSyncOf(config, slot);
  if (sync.mode === 'independente' && sync.reference) {
    return { reference: sync.reference, followsPrimary: false };
  }
  if (sync.mode === 'grupo') {
    const group = syncGroupOf(config, sync.groupId);
    if (group) {
      return { reference: group.reference, followsPrimary: false };
    }
  }
  return { reference: syncReferenceOf(primary), followsPrimary: true };
}

function withPanelSync(
  config: WorkspaceConfig,
  slot: number,
  sync: WorkspacePanelSync,
): WorkspaceConfig {
  const panelSync = Array.from(
    { length: WORKSPACE_PANEL_SLOTS },
    (_, index) => panelSyncOf(config, index),
  );
  panelSync[slot] = sync;
  return { ...config, panelSync };
}

/**
 * Troca o modo de um painel preservando o que ele está mostrando:
 * virar independente ou entrar num grupo novo nasce da referência
 * atual do painel, sem salto de conteúdo.
 */
export function setPanelSyncMode(
  config: WorkspaceConfig,
  slot: number,
  next: WorkspacePanelSync,
  currentReference: WorkspaceSyncReference,
): WorkspaceConfig {
  if (next.mode === 'independente') {
    return withPanelSync(config, slot, {
      mode: 'independente',
      reference: next.reference ?? currentReference,
    });
  }
  if (next.mode === 'grupo') {
    const group = syncGroupOf(config, next.groupId);
    if (!group) return config;
    return withPanelSync(config, slot, {
      mode: 'grupo',
      groupId: group.id,
    });
  }
  return withPanelSync(config, slot, { mode: 'sincronizado' });
}

let groupCounter = 0;

/** Cria grupo com cor ainda não usada, nascendo da referência dada. */
export function createSyncGroup(
  config: WorkspaceConfig,
  slot: number,
  reference: WorkspaceSyncReference,
  name?: string,
): WorkspaceConfig {
  groupCounter += 1;
  const usedColors = new Set(
    (config.syncGroups ?? []).map((group) => group.color),
  );
  const color =
    WORKSPACE_SYNC_COLORS.find((entry) => !usedColors.has(entry.id)) ??
    WORKSPACE_SYNC_COLORS[groupCounter % WORKSPACE_SYNC_COLORS.length];
  const group: WorkspaceSyncGroup = {
    id: `grupo-${Date.now().toString(36)}-${groupCounter}`,
    name: name?.trim() || `Grupo ${color.label.toLowerCase()}`,
    color: color.id,
    reference,
  };
  const withGroup: WorkspaceConfig = {
    ...config,
    syncGroups: [...(config.syncGroups ?? []), group],
  };
  return withPanelSync(withGroup, slot, {
    mode: 'grupo',
    groupId: group.id,
  });
}

export function renameSyncGroup(
  config: WorkspaceConfig,
  groupId: string,
  name: string,
): WorkspaceConfig {
  const trimmed = name.trim();
  if (!trimmed) return config;
  return {
    ...config,
    syncGroups: (config.syncGroups ?? []).map((group) =>
      group.id === groupId ? { ...group, name: trimmed } : group,
    ),
  };
}

/**
 * Exclui o grupo: membros viram independentes guardando a
 * referência do grupo, sem perder o que estavam mostrando.
 */
export function deleteSyncGroup(
  config: WorkspaceConfig,
  groupId: string,
): WorkspaceConfig {
  const group = syncGroupOf(config, groupId);
  if (!group) return config;
  const panelSync = Array.from(
    { length: WORKSPACE_PANEL_SLOTS },
    (_, index) => {
      const sync = panelSyncOf(config, index);
      if (sync.mode === 'grupo' && sync.groupId === groupId) {
        return {
          mode: 'independente' as const,
          reference: group.reference,
        };
      }
      return sync;
    },
  );
  return {
    ...config,
    panelSync,
    syncGroups: (config.syncGroups ?? []).filter(
      (entry) => entry.id !== groupId,
    ),
  };
}

export type PanelNavigationTarget = 'principal' | 'painel' | 'grupo';

/**
 * Para onde vai um pedido de navegação feito dentro de um painel.
 * Sincronizado move o principal (quem chama executa a ida no
 * Leitor); independente e grupo atualizam só o próprio contexto
 * na configuração. Referência igual à atual devolve a mesma
 * configuração: sem propagação, sem ciclo, sem re-render.
 */
export function applyPanelNavigation(
  config: WorkspaceConfig,
  slot: number,
  reference: WorkspaceSyncReference,
): { config: WorkspaceConfig; target: PanelNavigationTarget } {
  const sync = panelSyncOf(config, slot);
  if (sync.mode === 'independente') {
    if (sync.reference && sameSyncReference(sync.reference, reference)) {
      return { config, target: 'painel' };
    }
    return {
      config: withPanelSync(config, slot, {
        mode: 'independente',
        reference,
      }),
      target: 'painel',
    };
  }
  if (sync.mode === 'grupo') {
    const group = syncGroupOf(config, sync.groupId);
    if (group) {
      if (sameSyncReference(group.reference, reference)) {
        return { config, target: 'grupo' };
      }
      return {
        config: {
          ...config,
          syncGroups: (config.syncGroups ?? []).map((entry) =>
            entry.id === group.id ? { ...entry, reference } : entry,
          ),
        },
        target: 'grupo',
      };
    }
  }
  return { config, target: 'principal' };
}

/**
 * Coloca uma ferramenta pedida explicitamente pelo usuário (ex.:
 * atalho do capítulo em Livros e capítulos, Lote 4) num painel que
 * acompanha a Bíblia principal, para ela nascer no capítulo
 * pedido. Painel independente ou de grupo não é arrastado: a
 * sincronização é do lugar e fica onde está; se a ferramenta já
 * está num lugar que acompanha, nada muda. Sem lugar visível que
 * acompanhe, o pedido explícito abre a divisão dupla (tela única)
 * ou usa o primeiro lugar de ferramenta visível passando-o a
 * acompanhar — só pelo toque dele na ferramenta, nunca por
 * selecionar livro ou capítulo.
 */
export function colocarFerramentaNoAmbiente(
  config: WorkspaceConfig,
  moduleId: string,
  visibleSlots: readonly number[],
): WorkspaceConfig {
  const panelModuleIds = [...config.panelModuleIds];
  const principal = Math.max(0, panelModuleIds.indexOf('leitor'));
  if (moduleId === 'leitor') return config;
  const acompanha = (slot: number) =>
    panelSyncOf(config, slot).mode === 'sincronizado';
  const atual = panelModuleIds.indexOf(moduleId);
  if (atual >= 0 && visibleSlots.includes(atual) && acompanha(atual)) {
    return config;
  }
  let layout = config.layout;
  let alvo = visibleSlots.find(
    (slot) => slot !== principal && acompanha(slot),
  );
  let panelSync = config.panelSync;
  let closedSlots = config.closedSlots;
  if (alvo === undefined) {
    if (layout === 'tela-unica') {
      layout = 'dupla-vertical';
      alvo = principal === 1 ? 0 : 1;
      closedSlots = (closedSlots ?? []).filter((slot) => slot !== alvo);
    } else {
      alvo =
        visibleSlots.find((slot) => slot !== principal) ??
        (principal === 1 ? 0 : 1);
    }
    panelSync = Array.from(
      { length: WORKSPACE_PANEL_SLOTS },
      (_, index) =>
        index === alvo
          ? { mode: 'sincronizado' as PanelSyncMode }
          : panelSyncOf(config, index),
    );
  }
  if (atual >= 0 && atual !== alvo) {
    panelModuleIds[atual] = panelModuleIds[alvo];
  }
  panelModuleIds[alvo] = moduleId;
  return { ...config, layout, panelModuleIds, panelSync, closedSlots };
}
