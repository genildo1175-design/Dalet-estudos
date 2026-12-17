/**
 * Ambientes personalizados do Workspace (Lote 5).
 *
 * Persistência só no aparelho, numa chave única e versionada —
 * sem Supabase, sem servidor, sem sincronização entre aparelhos.
 * Um ambiente guarda a estação completa: layout, árvore de
 * painéis, proporções, ferramentas, contextos de sincronização
 * (independentes e grupos), janelas flutuantes, a Ficha da
 * Palavra aberta (palavra, referência e código Strong) e a
 * referência da Bíblia principal no momento de salvar. Não guarda
 * bases nem estado interno temporário das ferramentas.
 *
 * Restauração segura: tudo que vem do aparelho ou de arquivo
 * importado passa por `sanitizeWorkspaceConfig` antes de aplicar —
 * ferramenta desconhecida é substituída com aviso, painel
 * duplicado é removido, posição/tamanho fora dos limites é
 * corrigido e referência inválida volta a acompanhar o principal.
 * Versão desconhecida nunca é apagada: a leitura devolve erro e a
 * gravação é recusada até o usuário decidir começar do zero.
 */
import {
  WORKSPACE_CONFIG_PADRAO,
  WORKSPACE_PANEL_SLOTS,
  type PanelSyncMode,
  type WorkspaceConfig,
  type WorkspaceDockNode,
  type WorkspaceFloatingWindow,
  type WorkspaceLayoutId,
  type WorkspacePanelSync,
  type WorkspacePanelWordStudy,
  type WorkspaceSyncGroup,
  type WorkspaceSyncReference,
} from './workspaceTipos';
import { removeSlotFromTree } from './workspaceFloating';

export const WORKSPACE_AMBIENTES_STORAGE_KEY =
  'dalet_workspace_ambientes_v1';
/**
 * Arranjo atual do Workspace (regra de Genildo, 17 dez 2026: opção
 * mudada volta igual ao reiniciar). Chave separada dos ambientes
 * salvos pelo usuário: guardar o arranjo atual não cria nem altera
 * ambiente nenhum.
 */
export const WORKSPACE_ARRANJO_ATUAL_STORAGE_KEY =
  'dalet_workspace_arranjo_atual_v1';
export const WORKSPACE_AMBIENTES_VERSAO = 1;
export const WORKSPACE_AMBIENTE_FORMATO = 'dalet-ambiente-estudo';

/** Como o Modo Estudo abre: padrão, último usado ou inicial. */
export type WorkspaceAtivacao = 'padrao' | 'ultimo' | 'inicial';

export interface WorkspaceEnvironment {
  id: string;
  name: string;
  createdAt: number;
  updatedAt: number;
  config: WorkspaceConfig;
  /** Referência da Bíblia principal ao salvar (contexto, item 6). */
  primaryReference?: WorkspaceSyncReference;
}

export interface WorkspaceAmbientesStore {
  versao: number;
  ambientes: WorkspaceEnvironment[];
  padraoId: string | null;
  ultimoId: string | null;
  ativacao: WorkspaceAtivacao;
}

export interface SanitizeOptions {
  moduleIds: string[];
  bookIds: string[];
}

export interface AmbientesLoadResult {
  store: WorkspaceAmbientesStore;
  /** Ambientes descartados por estarem corrompidos. */
  descartados: number;
  /** Avisos de substituição/correção ao validar. */
  avisos: string[];
  /** Erro que impede gravar sem apagar dados (versão/corrupção). */
  erro: string | null;
}

const LAYOUTS: WorkspaceLayoutId[] = [
  'tela-unica',
  'dupla-vertical',
  'dupla-horizontal',
  'tres-principal-esquerda',
  'tres-principal-direita',
  'quatro',
  'avancado-quatro-esquerda',
  'avancado-quatro-direita',
  'avancado-central',
];

const MODOS: PanelSyncMode[] = ['sincronizado', 'independente', 'grupo'];

export function emptyAmbientesStore(): WorkspaceAmbientesStore {
  return {
    versao: WORKSPACE_AMBIENTES_VERSAO,
    ambientes: [],
    padraoId: null,
    ultimoId: null,
    ativacao: 'ultimo',
  };
}

let ambienteCounter = 0;
export function newAmbienteId(): string {
  ambienteCounter += 1;
  return `ambiente-${Date.now().toString(36)}-${ambienteCounter}`;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

function clampNumber(
  value: unknown,
  min: number,
  max: number,
  fallback: number,
): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) return fallback;
  return Math.min(max, Math.max(min, value));
}

export function sanitizeSyncReference(
  raw: unknown,
  bookIds: string[],
): WorkspaceSyncReference | null {
  if (!isRecord(raw)) return null;
  const bookId = typeof raw.bookId === 'string' ? raw.bookId : '';
  if (!bookIds.includes(bookId)) return null;
  const chapter = Math.round(clampNumber(raw.chapter, 1, 150, 1));
  const verse =
    raw.verse === null || raw.verse === undefined
      ? null
      : Math.round(clampNumber(raw.verse, 1, 200, 1));
  return {
    bookId,
    chapter,
    verse,
    translationId: raw.translationId === 'CVC' ? 'CVC' : 'ARC',
  };
}

function sanitizeDockNode(
  raw: unknown,
  seen: Set<number>,
  depth: number,
): WorkspaceDockNode | null {
  if (!isRecord(raw) || depth > 8) return null;
  if (raw.kind === 'painel') {
    const slot = raw.slot;
    if (
      typeof slot !== 'number' ||
      !Number.isInteger(slot) ||
      slot < 0 ||
      slot >= WORKSPACE_PANEL_SLOTS ||
      seen.has(slot)
    ) {
      return null;
    }
    seen.add(slot);
    return { kind: 'painel', slot };
  }
  if (raw.kind === 'divisao' && Array.isArray(raw.filhos)) {
    const filhos = raw.filhos
      .map((filho, index) => {
        if (!isRecord(filho)) return null;
        const no = sanitizeDockNode(filho.no, seen, depth + 1);
        if (!no) return null;
        return {
          id:
            typeof filho.id === 'string' && filho.id
              ? filho.id
              : `filho-${index}`,
          no,
          padrao: clampNumber(filho.padrao, 10, 90, 50),
          minimo: clampNumber(filho.minimo, 10, 45, 20),
        };
      })
      .filter((filho): filho is NonNullable<typeof filho> => filho !== null);
    if (filhos.length === 0) return null;
    if (filhos.length === 1) return filhos[0].no;
    return {
      kind: 'divisao',
      id: typeof raw.id === 'string' && raw.id ? raw.id : 'dock-restaurado',
      orientacao: raw.orientacao === 'vertical' ? 'vertical' : 'horizontal',
      filhos,
    };
  }
  return null;
}

const FICHA_PALAVRA_MODULE_ID = 'catalogo:ficha-palavra';

/**
 * Ficha da Palavra guardada num lugar de painel: palavra,
 * referência e código Strong validados; qualquer parte inválida
 * descarta só a ficha, sem derrubar o ambiente.
 */
function sanitizePanelWordStudy(
  raw: unknown,
  bookIds: string[],
): WorkspacePanelWordStudy | null {
  if (!isRecord(raw) || !isRecord(raw.wordContext)) return null;
  const context = raw.wordContext;
  const word =
    typeof context.word === 'string' ? context.word.trim().slice(0, 60) : '';
  const bookId = typeof context.bookId === 'string' ? context.bookId : '';
  if (!word || !bookIds.includes(bookId)) return null;
  const strongCode =
    typeof raw.strongCode === 'string' &&
    /^[HG]\d{1,5}$/i.test(raw.strongCode.trim())
      ? raw.strongCode.trim().toUpperCase()
      : undefined;
  return {
    wordContext: {
      word,
      bookId,
      bookName:
        typeof context.bookName === 'string' && context.bookName.trim()
          ? context.bookName.trim().slice(0, 60)
          : bookId,
      chapter: Math.round(clampNumber(context.chapter, 1, 150, 1)),
      verse: Math.round(clampNumber(context.verse, 1, 200, 1)),
      verseText:
        typeof context.verseText === 'string'
          ? context.verseText.slice(0, 600)
          : '',
      translationLabel:
        typeof context.translationLabel === 'string'
          ? context.translationLabel.slice(0, 60)
          : 'ARC',
      wordContentIndex:
        typeof context.wordContentIndex === 'number' &&
        Number.isInteger(context.wordContentIndex) &&
        context.wordContentIndex >= 0 &&
        context.wordContentIndex <= 200
          ? context.wordContentIndex
          : null,
    },
    ...(strongCode ? { strongCode } : {}),
  };
}

function sanitizeFloatingWindow(
  raw: unknown,
): WorkspaceFloatingWindow | null {
  if (!isRecord(raw)) return null;
  const rect = (value: Record<string, unknown>) => ({
    x: clampNumber(value.x, -1600, 4000, 48),
    y: clampNumber(value.y, 0, 3000, 48),
    width: clampNumber(value.width, 300, 2400, 520),
    height: clampNumber(value.height, 240, 1800, 460),
  });
  const base = rect(raw);
  return {
    ...base,
    z: Math.round(clampNumber(raw.z, 1, 999, 1)),
    minimized: raw.minimized === true,
    maximized: raw.maximized === true,
    restore: isRecord(raw.restore) ? rect(raw.restore) : undefined,
  };
}

/**
 * Valida e corrige uma configuração vinda do aparelho ou de
 * arquivo. Nunca lança: o pior caso é a composição inicial.
 */
export function sanitizeWorkspaceConfig(
  raw: unknown,
  options: SanitizeOptions,
): { config: WorkspaceConfig; avisos: string[] } {
  const avisos: string[] = [];
  if (!isRecord(raw)) {
    return {
      config: structuredClone(WORKSPACE_CONFIG_PADRAO),
      avisos: ['Configuração inválida; usada a composição inicial.'],
    };
  }
  const layout = LAYOUTS.includes(raw.layout as WorkspaceLayoutId)
    ? (raw.layout as WorkspaceLayoutId)
    : 'dupla-vertical';

  // Ferramentas: desconhecida substituída, duplicada trocada por
  // uma ainda não usada — nunca dois painéis com a mesma ferramenta.
  const fallbackPool = WORKSPACE_CONFIG_PADRAO.panelModuleIds.filter(
    (id) => options.moduleIds.includes(id),
  );
  const used = new Set<string>();
  const rawModules = Array.isArray(raw.panelModuleIds)
    ? raw.panelModuleIds
    : [];
  const panelModuleIds = Array.from(
    { length: WORKSPACE_PANEL_SLOTS },
    (_, slot) => {
      let id = typeof rawModules[slot] === 'string' ? rawModules[slot] : '';
      if (!options.moduleIds.includes(id)) {
        if (id) avisos.push(`Ferramenta desconhecida "${id}" substituída.`);
        id =
          fallbackPool.find((candidate) => !used.has(candidate)) ??
          options.moduleIds.find((candidate) => !used.has(candidate)) ??
          'leitor';
      }
      if (used.has(id)) {
        const replacement =
          fallbackPool.find((candidate) => !used.has(candidate)) ??
          options.moduleIds.find((candidate) => !used.has(candidate));
        if (replacement) {
          avisos.push(`Ferramenta duplicada "${id}" substituída.`);
          id = replacement;
        }
      }
      used.add(id);
      return id;
    },
  );

  const groupSizes: WorkspaceConfig['groupSizes'] = {};
  if (isRecord(raw.groupSizes)) {
    for (const [groupId, sizes] of Object.entries(raw.groupSizes)) {
      if (!isRecord(sizes)) continue;
      const clean: Record<string, number> = {};
      for (const [childId, size] of Object.entries(sizes)) {
        if (typeof size === 'number' && Number.isFinite(size)) {
          clean[childId] = clampNumber(size, 5, 95, 50);
        }
      }
      if (Object.keys(clean).length > 0) groupSizes[groupId] = clean;
    }
  }

  const syncGroups: WorkspaceSyncGroup[] = [];
  const groupIds = new Set<string>();
  if (Array.isArray(raw.syncGroups)) {
    for (const entry of raw.syncGroups) {
      if (!isRecord(entry)) continue;
      const id = typeof entry.id === 'string' ? entry.id : '';
      const reference = sanitizeSyncReference(entry.reference, options.bookIds);
      if (!id || groupIds.has(id) || !reference) {
        avisos.push('Grupo de sincronização inválido descartado.');
        continue;
      }
      groupIds.add(id);
      syncGroups.push({
        id,
        name:
          typeof entry.name === 'string' && entry.name.trim()
            ? entry.name.trim().slice(0, 60)
            : 'Grupo',
        color: typeof entry.color === 'string' ? entry.color : 'azul',
        reference,
      });
    }
  }

  const rawSync = Array.isArray(raw.panelSync) ? raw.panelSync : [];
  const panelSync: WorkspacePanelSync[] = Array.from(
    { length: WORKSPACE_PANEL_SLOTS },
    (_, slot) => {
      const entry = isRecord(rawSync[slot]) ? rawSync[slot] : {};
      const mode = MODOS.includes(entry.mode as PanelSyncMode)
        ? (entry.mode as PanelSyncMode)
        : 'sincronizado';
      if (mode === 'independente') {
        const reference = sanitizeSyncReference(
          entry.reference,
          options.bookIds,
        );
        if (reference) return { mode, reference };
        avisos.push(
          `Painel ${slot + 1} independente sem referência válida; voltou a acompanhar o principal.`,
        );
        return { mode: 'sincronizado' as PanelSyncMode };
      }
      if (mode === 'grupo') {
        const groupId = typeof entry.groupId === 'string' ? entry.groupId : '';
        if (groupIds.has(groupId)) return { mode, groupId };
        avisos.push(
          `Painel ${slot + 1} apontava para grupo inexistente; voltou a acompanhar o principal.`,
        );
        return { mode: 'sincronizado' as PanelSyncMode };
      }
      return { mode: 'sincronizado' as PanelSyncMode };
    },
  );

  const floatingWindows: WorkspaceConfig['floatingWindows'] = {};
  if (isRecord(raw.floatingWindows)) {
    for (const [slotKey, value] of Object.entries(raw.floatingWindows)) {
      const slot = Number(slotKey);
      if (
        !Number.isInteger(slot) ||
        slot < 0 ||
        slot >= WORKSPACE_PANEL_SLOTS
      ) {
        continue;
      }
      const win = sanitizeFloatingWindow(value);
      if (win) floatingWindows[slot] = win;
    }
  }

  let dockTree =
    raw.dockTree === null || raw.dockTree === undefined
      ? null
      : sanitizeDockNode(raw.dockTree, new Set(), 0);
  // Flutuante vence a árvore; fechado perde para flutuante/árvore.
  for (const slotKey of Object.keys(floatingWindows)) {
    dockTree = removeSlotFromTree(dockTree, Number(slotKey));
  }
  const dockedSlots = new Set<number>();
  const collect = (node: WorkspaceDockNode | null) => {
    if (!node) return;
    if (node.kind === 'painel') dockedSlots.add(node.slot);
    else node.filhos.forEach((filho) => collect(filho.no));
  };
  collect(dockTree);
  const closedSlots = (
    Array.isArray(raw.closedSlots) ? raw.closedSlots : []
  ).filter(
    (slot): slot is number =>
      typeof slot === 'number' &&
      Number.isInteger(slot) &&
      slot >= 0 &&
      slot < WORKSPACE_PANEL_SLOTS &&
      !floatingWindows[slot] &&
      !dockedSlots.has(slot),
  );

  // Ficha da Palavra: só fica onde o lugar realmente tem a ficha
  // aberta; ficha inválida ou em lugar de outra ferramenta é
  // descartada com aviso, sem tocar o resto do ambiente.
  const panelWordStudies: WorkspaceConfig['panelWordStudies'] = {};
  if (isRecord(raw.panelWordStudies)) {
    for (const [slotKey, value] of Object.entries(raw.panelWordStudies)) {
      const slot = Number(slotKey);
      if (
        !Number.isInteger(slot) ||
        slot < 0 ||
        slot >= WORKSPACE_PANEL_SLOTS
      ) {
        continue;
      }
      if (panelModuleIds[slot] !== FICHA_PALAVRA_MODULE_ID) {
        avisos.push(
          `Ficha da palavra do painel ${slot + 1} descartada: o painel não tem a ficha aberta.`,
        );
        continue;
      }
      const study = sanitizePanelWordStudy(value, options.bookIds);
      if (study) {
        panelWordStudies[slot] = study;
      } else {
        avisos.push(
          `Ficha da palavra do painel ${slot + 1} inválida e descartada.`,
        );
      }
    }
  }

  return {
    config: {
      layout,
      panelModuleIds,
      groupSizes,
      paintLinkedWords: raw.paintLinkedWords !== false,
      panelSync,
      syncGroups,
      dockTree,
      floatingWindows,
      closedSlots: [...new Set(closedSlots)],
      panelWordStudies,
    },
    avisos,
  };
}

export function sanitizeEnvironment(
  raw: unknown,
  options: SanitizeOptions,
): { ambiente: WorkspaceEnvironment; avisos: string[] } | null {
  if (!isRecord(raw)) return null;
  const name = typeof raw.name === 'string' ? raw.name.trim().slice(0, 80) : '';
  if (!name) return null;
  const { config, avisos } = sanitizeWorkspaceConfig(raw.config, options);
  const now = Date.now();
  return {
    ambiente: {
      id:
        typeof raw.id === 'string' && raw.id ? raw.id : newAmbienteId(),
      name,
      createdAt: clampNumber(raw.createdAt, 0, now, now),
      updatedAt: clampNumber(raw.updatedAt, 0, now, now),
      config,
      primaryReference:
        sanitizeSyncReference(raw.primaryReference, options.bookIds) ??
        undefined,
    },
    avisos,
  };
}

/** Nome livre, mas nunca vazio; repetido ganha sufixo numerado. */
export function uniqueAmbienteName(
  store: WorkspaceAmbientesStore,
  desired: string,
  exceptId?: string,
): string {
  const base = desired.trim().slice(0, 80) || 'Ambiente sem nome';
  const taken = new Set(
    store.ambientes
      .filter((ambiente) => ambiente.id !== exceptId)
      .map((ambiente) => ambiente.name.toLocaleLowerCase('pt-BR')),
  );
  if (!taken.has(base.toLocaleLowerCase('pt-BR'))) return base;
  for (let n = 2; n < 100; n += 1) {
    const candidate = `${base} (${n})`;
    if (!taken.has(candidate.toLocaleLowerCase('pt-BR'))) return candidate;
  }
  return `${base} (${Date.now().toString(36)})`;
}

/** Migra formatos antigos conhecidos; desconhecido devolve null. */
export function migrateAmbientesRaw(
  raw: unknown,
): { raw: Record<string, unknown>; migrado: boolean } | null {
  if (!isRecord(raw)) return null;
  if (raw.versao === WORKSPACE_AMBIENTES_VERSAO) {
    return { raw, migrado: false };
  }
  // Versão 0 (rascunho): { ambientes: [{ nome, config }] }.
  if (raw.versao === 0 || (raw.versao === undefined && Array.isArray(raw.ambientes))) {
    return {
      migrado: true,
      raw: {
        versao: WORKSPACE_AMBIENTES_VERSAO,
        ambientes: (raw.ambientes as unknown[]).map((entry) =>
          isRecord(entry)
            ? { ...entry, name: entry.name ?? entry.nome }
            : entry,
        ),
        padraoId: null,
        ultimoId: null,
        ativacao: 'ultimo',
      },
    };
  }
  return null;
}

export function parseAmbientesStore(
  text: string | null,
  options: SanitizeOptions,
): AmbientesLoadResult {
  if (!text) {
    return { store: emptyAmbientesStore(), descartados: 0, avisos: [], erro: null };
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    return {
      store: emptyAmbientesStore(),
      descartados: 0,
      avisos: [],
      erro: 'Os ambientes salvos neste aparelho estão corrompidos. Nada foi apagado; você pode começar do zero no gerenciador.',
    };
  }
  const migrated = migrateAmbientesRaw(parsed);
  if (!migrated) {
    return {
      store: emptyAmbientesStore(),
      descartados: 0,
      avisos: [],
      erro: 'Os ambientes salvos são de uma versão desconhecida. Nada foi apagado nem sobrescrito.',
    };
  }
  const raw = migrated.raw;
  const ambientes: WorkspaceEnvironment[] = [];
  const avisos: string[] = [];
  let descartados = 0;
  const seenIds = new Set<string>();
  for (const entry of Array.isArray(raw.ambientes) ? raw.ambientes : []) {
    const result = sanitizeEnvironment(entry, options);
    if (!result || seenIds.has(result.ambiente.id)) {
      descartados += 1;
      continue;
    }
    seenIds.add(result.ambiente.id);
    ambientes.push(result.ambiente);
    avisos.push(...result.avisos);
  }
  const validId = (value: unknown): string | null =>
    typeof value === 'string' && seenIds.has(value) ? value : null;
  return {
    store: {
      versao: WORKSPACE_AMBIENTES_VERSAO,
      ambientes,
      padraoId: validId(raw.padraoId),
      ultimoId: validId(raw.ultimoId),
      ativacao:
        raw.ativacao === 'padrao' || raw.ativacao === 'inicial'
          ? raw.ativacao
          : 'ultimo',
    },
    descartados,
    avisos,
    erro: null,
  };
}

export function loadAmbientesStore(
  options: SanitizeOptions,
): AmbientesLoadResult {
  try {
    return parseAmbientesStore(
      window.localStorage.getItem(WORKSPACE_AMBIENTES_STORAGE_KEY),
      options,
    );
  } catch {
    return {
      store: emptyAmbientesStore(),
      descartados: 0,
      avisos: [],
      erro: 'Não consegui ler os ambientes salvos neste aparelho.',
    };
  }
}

/**
 * Grava a loja inteira de uma vez (operações do gerenciador, nunca
 * durante arraste). Recusa gravar por cima de versão desconhecida
 * ou dado corrompido, para não apagar o que não sabe ler.
 */
export function saveAmbientesStore(
  store: WorkspaceAmbientesStore,
  options: SanitizeOptions,
): boolean {
  try {
    const current = window.localStorage.getItem(
      WORKSPACE_AMBIENTES_STORAGE_KEY,
    );
    if (current && parseAmbientesStore(current, options).erro) return false;
    window.localStorage.setItem(
      WORKSPACE_AMBIENTES_STORAGE_KEY,
      JSON.stringify({ ...store, versao: WORKSPACE_AMBIENTES_VERSAO }),
    );
    return true;
  } catch {
    return false;
  }
}

/** Começar do zero é decisão explícita do usuário no gerenciador. */
export function resetAmbientesStore(): boolean {
  try {
    window.localStorage.removeItem(WORKSPACE_AMBIENTES_STORAGE_KEY);
    return true;
  } catch {
    return false;
  }
}

/** Ambiente que abre ao ligar o Modo Estudo, pela política salva. */
export function ambienteDeAtivacao(
  store: WorkspaceAmbientesStore,
): WorkspaceEnvironment | null {
  if (store.ativacao === 'inicial') return null;
  const id = store.ativacao === 'padrao' ? store.padraoId : store.ultimoId;
  return (
    store.ambientes.find((ambiente) => ambiente.id === id) ??
    store.ambientes.find((ambiente) => ambiente.id === store.padraoId) ??
    null
  );
}

/** Comparação estável para detectar alterações não salvas. */
export function workspaceConfigFingerprint(
  config: WorkspaceConfig,
  primaryReference?: WorkspaceSyncReference,
): string {
  const stable = (value: unknown): unknown => {
    if (Array.isArray(value)) return value.map(stable);
    if (isRecord(value)) {
      return Object.fromEntries(
        Object.keys(value)
          .sort()
          .filter((key) => value[key] !== undefined)
          .map((key) => [key, stable(value[key])]),
      );
    }
    return value;
  };
  return JSON.stringify(stable({ config, primaryReference }));
}

export function exportAmbienteJson(ambiente: WorkspaceEnvironment): string {
  return JSON.stringify(
    {
      formato: WORKSPACE_AMBIENTE_FORMATO,
      versao: WORKSPACE_AMBIENTES_VERSAO,
      exportadoEm: new Date().toISOString(),
      ambiente,
    },
    null,
    2,
  );
}

/**
 * Importa um ambiente de arquivo JSON do Dalet. Valida formato,
 * versão e estrutura; nunca executa conteúdo do arquivo e sempre
 * entra como ambiente novo, sem sobrescrever existentes.
 */
export function importAmbienteJson(
  text: string,
  store: WorkspaceAmbientesStore,
  options: SanitizeOptions,
): { ambiente: WorkspaceEnvironment; avisos: string[] } | { erro: string } {
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    return { erro: 'O arquivo não é um JSON válido.' };
  }
  if (!isRecord(parsed) || parsed.formato !== WORKSPACE_AMBIENTE_FORMATO) {
    return { erro: 'O arquivo não é um ambiente exportado pelo Dalet.' };
  }
  if (parsed.versao !== WORKSPACE_AMBIENTES_VERSAO) {
    return {
      erro: `Versão de formato não suportada (${String(parsed.versao)}). Nada foi importado.`,
    };
  }
  const result = sanitizeEnvironment(parsed.ambiente, options);
  if (!result) {
    return { erro: 'O ambiente do arquivo está inválido ou sem nome.' };
  }
  const now = Date.now();
  return {
    ambiente: {
      ...result.ambiente,
      id: newAmbienteId(),
      name: uniqueAmbienteName(store, result.ambiente.name),
      createdAt: now,
      updatedAt: now,
    },
    avisos: result.avisos,
  };
}

// Ambiente ativo nesta sessão (não persistido): quem foi aberto e
// a impressão da composição salva, para detectar alteração pendente
// sem gravar nada durante arraste/redimensionamento.
let activeAmbienteId: string | null = null;
let activeFingerprint: string | null = null;

export function setActiveAmbiente(
  ambiente: WorkspaceEnvironment | null,
): void {
  activeAmbienteId = ambiente?.id ?? null;
  activeFingerprint = ambiente
    ? workspaceConfigFingerprint(ambiente.config, ambiente.primaryReference)
    : null;
}

export function getActiveAmbienteId(): string | null {
  return activeAmbienteId;
}

export function ambienteTemAlteracoesPendentes(
  config: WorkspaceConfig,
  primaryReference?: WorkspaceSyncReference,
): boolean {
  if (!activeAmbienteId || activeFingerprint === null) return false;
  return (
    workspaceConfigFingerprint(config, primaryReference) !==
    activeFingerprint
  );
}

export function marcarAmbienteSalvo(
  config: WorkspaceConfig,
  primaryReference?: WorkspaceSyncReference,
): void {
  if (activeAmbienteId) {
    activeFingerprint = workspaceConfigFingerprint(
      config,
      primaryReference,
    );
  }
}

/** Arranjo atual salvo, já saneado; null se nunca houve escolha. */
export function loadArranjoAtual(
  options: SanitizeOptions,
): WorkspaceConfig | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(
      WORKSPACE_ARRANJO_ATUAL_STORAGE_KEY,
    );
    if (!raw) return null;
    return sanitizeWorkspaceConfig(JSON.parse(raw), options).config;
  } catch {
    return null;
  }
}

export function saveArranjoAtual(config: WorkspaceConfig): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(
      WORKSPACE_ARRANJO_ATUAL_STORAGE_KEY,
      JSON.stringify(config),
    );
  } catch {
    // Armazenamento indisponível: o arranjo vale só nesta sessão.
  }
}
