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
 * Como um painel se relaciona com o contexto principal.
 * Lotes 0 e 1: só "sincronizado" está em uso (ferramentas seguem o
 * Leitor). "independente" e "grupo" são o contrato da sincronização
 * seletiva completa, lote futuro.
 */
export type PanelSyncMode = 'sincronizado' | 'independente' | 'grupo';

/**
 * Semente de abertura de uma ferramenta de catálogo num painel
 * (Lote 2): o que outra ferramenta pediu para abrir — termo, código
 * Strong ou referência. O `nonce` muda a cada pedido para reaplicar
 * mesmo se a ferramenta já estiver aberta naquele lugar.
 */
export interface WorkspacePanelSeed {
  term?: string;
  strongCode?: string;
  referenceLabel?: string;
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
 * Configuração do Workspace na sessão. Sem persistência neste lote
 * (ambientes salvos são lote futuro): vive no estado do Leitor, então
 * desligar e religar o Modo Estudo na mesma sessão não perde o
 * arranjo; sair do Leitor e voltar entra desligado, como decidido.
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
};
