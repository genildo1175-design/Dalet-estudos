/**
 * Contratos do Workspace multijanelas do Modo Estudo (Lotes 0 e 1).
 *
 * Estes tipos são a fronteira entre o Leitor tradicional e o
 * Workspace: o Leitor publica o contexto bíblico atual e o Workspace
 * distribui esse contexto aos painéis. Nada aqui conhece a biblioteca
 * de divisórias (`react-resizable-panels` fica encapsulada em
 * `DaletWorkspace.tsx`), para poder trocar o motor sem tocar nos
 * módulos. Contratos pensados para desktop, tablet e Android: o
 * celular terá experiência adaptativa própria em lote futuro, mas o
 * contexto e o registro de módulos são os mesmos.
 */

/** Contexto bíblico que um painel recebe do Workspace. */
export interface PanelContext {
  /** Identificador do lugar de painel que recebe o contexto. */
  panelId?: string;
  bookId: string;
  chapter: number;
  /** Versículo em foco/selecionado; null quando é só o capítulo. */
  verse: number | null;
  /** Palavra em estudo, quando houver. */
  word?: string;
  /** Código Strong em estudo (ex.: "H7225"), quando houver. */
  strongCode?: string;
  translationId: string;
  /** Referência legível do contexto (ex.: "Gênesis 1:1"). */
  referenceLabel?: string;
  /** Origem da solicitação (ex.: "leitor", "painel-2"). */
  origin?: string;
  /**
   * Contador que muda a cada troca de contexto. Painéis sincronizados
   * comparam a revisão para saber que o contexto principal mudou sem
   * precisar comparar campo a campo.
   */
  revision: number;
}

/**
 * Como um painel se relaciona com o contexto principal (Lote 3):
 * "sincronizado" acompanha a Bíblia principal, "independente"
 * mantém referência própria e "grupo" acompanha a referência do
 * grupo de sincronização a que pertence.
 */
export type PanelSyncMode = 'sincronizado' | 'independente' | 'grupo';

/** Referência bíblica guardada por painel independente ou grupo. */
export interface WorkspaceSyncReference {
  bookId: string;
  chapter: number;
  verse: number | null;
  translationId: string;
}

/** Grupo de sincronização: membros acompanham esta referência. */
export interface WorkspaceSyncGroup {
  id: string;
  name: string;
  /** Id da cor identificadora (paleta em `workspaceSync.ts`). */
  color: string;
  /** Contexto próprio do grupo, sem tocar a posição global. */
  reference: WorkspaceSyncReference;
}

/** Configuração de sincronização de um lugar de painel. */
export interface WorkspacePanelSync {
  mode: PanelSyncMode;
  /** Grupo, quando mode é "grupo". */
  groupId?: string;
  /** Referência própria, quando mode é "independente". */
  reference?: WorkspaceSyncReference;
}

/**
 * Semente de abertura de uma ferramenta de catálogo num painel
 * (Lote 2): o que outra ferramenta pediu para abrir — termo, código
 * Strong ou referência. O `nonce` muda a cada pedido para reaplicar
 * mesmo se a ferramenta já estiver aberta naquele lugar.
 */
/** Palavra clicada no texto, contexto da Ficha da Palavra. */
export interface WorkspaceWordContext {
  word: string;
  bookId: string;
  bookName: string;
  chapter: number;
  verse: number;
  verseText: string;
  translationLabel: string;
  wordContentIndex?: number | null;
}

/**
 * Ficha da Palavra aberta num lugar de painel, parte do contrato
 * de persistência dos ambientes (Lote 5): palavra, referência e
 * código Strong acompanham o ambiente salvo/exportado, para a
 * ficha reabrir na mesma palavra — não é estado interno solto.
 */
export interface WorkspacePanelWordStudy {
  wordContext: WorkspaceWordContext;
  strongCode?: string;
}

export interface WorkspacePanelSeed {
  term?: string;
  strongCode?: string;
  /** Verbete do DALET | NOMES pedido por outra ferramenta. */
  nomeId?: string;
  referenceLabel?: string;
  /** Ficha da palavra clicada no texto (painel do Ambiente). */
  wordContext?: WorkspaceWordContext;
  nonce: number;
}

/** Pedido de abrir a ficha da palavra num painel do Ambiente. */
export interface WorkspaceWordStudyRequest {
  context: NonNullable<WorkspacePanelSeed['wordContext']>;
  initialStrongCode?: string | null;
  nonce: number;
}

/**
 * Modelos de organização do Lote 1. São configurações iniciais de uma
 * estrutura flexível de painéis (árvore em `workspaceLayouts.ts`), não
 * telas isoladas: os cinco modelos e suas variantes apontam para
 * árvores de divisão sobre os mesmos cinco lugares de painel.
 */
export type WorkspaceLayoutId =
  | 'tela-unica'
  | 'dupla-vertical'
  | 'dupla-horizontal'
  | 'tres-principal-esquerda'
  | 'tres-principal-direita'
  | 'quatro'
  | 'avancado-quatro-esquerda'
  | 'avancado-quatro-direita'
  | 'avancado-central';

/**
 * Nó da árvore encaixada (docking, Lote 4). Os cinco modelos são
 * árvores iniciais sobre os lugares 0–4; flutuar remove o nó e
 * reencaixar divide um nó existente, sem duplicar lugar.
 */
export type WorkspaceDockNode =
  | { kind: 'painel'; slot: number }
  | {
      kind: 'divisao';
      id: string;
      orientacao: 'horizontal' | 'vertical';
      filhos: {
        id: string;
        no: WorkspaceDockNode;
        padrao: number;
        minimo: number;
      }[];
    };

export type WorkspaceDockRegion =
  | 'esquerda'
  | 'direita'
  | 'superior'
  | 'inferior'
  | 'substituir';

/** Janela flutuante de um lugar de painel, só na sessão (Lote 4). */
export interface WorkspaceFloatingWindow {
  x: number;
  y: number;
  width: number;
  height: number;
  z: number;
  minimized: boolean;
  maximized: boolean;
  /** Posição/tamanho antes de maximizar, para restaurar exato. */
  restore?: { x: number; y: number; width: number; height: number };
}

/** Um painel instanciado no Workspace. */
export interface WorkspacePanelInstance {
  id: string;
  /** Id no registro de módulos (`workspaceRegistro.ts`). */
  moduleId: string;
  syncMode: PanelSyncMode;
  /** Grupo de sincronização, quando syncMode é "grupo". */
  syncGroupId?: string;
}

/** Quantidade de lugares de painel da estrutura (modelo avançado). */
export const WORKSPACE_PANEL_SLOTS = 5;

/**
 * Configuração do Workspace. Vive no estado do Leitor durante a
 * sessão (desligar e religar o Modo Estudo não perde o arranjo;
 * sair do Leitor e voltar entra desligado, como decidido) e é a
 * mesma estrutura que os ambientes personalizados salvam no
 * aparelho (Lote 5, `workspaceAmbientes.ts`).
 */
export interface WorkspaceConfig {
  layout: WorkspaceLayoutId;
  /**
   * Módulo de cada lugar de painel (ids do registro), na ordem dos
   * lugares. O lugar 0 nasce com a Bíblia; escolher um módulo já
   * presente em outro lugar troca os dois de lugar, para nunca
   * duplicar a leitura nem uma ferramenta.
   */
  panelModuleIds: string[];
  /**
   * Proporções guardadas por grupo de divisão, em porcentagem,
   * chaveadas pelo id de cada filho do grupo. Grupos reaproveitados
   * entre modelos (ex.: a coluna de dois painéis) mantêm a proporção
   * ao alternar de layout.
   */
  groupSizes: Record<string, Record<string, number>>;
  /** Pintura das palavras ligadas ao original, configurável aqui. */
  paintLinkedWords: boolean;
  /**
   * Sincronização de cada lugar de painel (Lote 3), na ordem dos
   * lugares. Sobrevive à troca de layout porque vive na
   * configuração, não no modelo; lugar fora do modelo atual mantém
   * modo, grupo e referência, sem receber eventos.
   */
  panelSync: WorkspacePanelSync[];
  /** Grupos de sincronização criados na sessão. */
  syncGroups: WorkspaceSyncGroup[];
  /**
   * Árvore encaixada alterada por flutuar/reencaixar/fechar
   * (Lote 4). Null/ausente = árvore do modelo atual, filtrada
   * pelos lugares flutuantes e fechados. Trocar de modelo volta
   * a null, preservando janelas flutuantes e sincronização.
   */
  dockTree?: WorkspaceDockNode | null;
  /** Janelas flutuantes por lugar de painel, só na sessão. */
  floatingWindows?: Partial<Record<number, WorkspaceFloatingWindow>>;
  /**
   * Lugares removidos da composição pelo comando fechar.
   * Fechar não apaga módulo, contexto nem sincronização do lugar:
   * ele volta pela bandeja "Painéis fechados" ou pelo catálogo.
   */
  closedSlots?: number[];
  /**
   * Ficha da Palavra de cada lugar que a tem aberta, por lugar de
   * painel. Persiste no ambiente salvo (Lote 5); lugar sem ficha
   * não guarda nada aqui.
   */
  panelWordStudies?: Partial<Record<number, WorkspacePanelWordStudy>>;
}

export const WORKSPACE_CONFIG_PADRAO: WorkspaceConfig = {
  layout: 'dupla-vertical',
  panelModuleIds: [
    'leitor',
    'ferramenta:comentarios',
    'ferramenta:original',
    'ferramenta:chave-exegetica',
    'ferramenta:resumo-livro',
  ],
  groupSizes: {},
  paintLinkedWords: true,
  panelSync: Array.from({ length: WORKSPACE_PANEL_SLOTS }, () => ({
    mode: 'sincronizado' as PanelSyncMode,
  })),
  syncGroups: [],
  dockTree: null,
  floatingWindows: {},
  closedSlots: [],
  panelWordStudies: {},
};
