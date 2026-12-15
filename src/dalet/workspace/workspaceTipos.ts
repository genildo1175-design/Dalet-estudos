/**
 * Contratos do Workspace multijanelas do Modo Estudo (Lote 0).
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
  bookId: string;
  chapter: number;
  /** Versículo em foco/selecionado; null quando é só o capítulo. */
  verse: number | null;
  /** Palavra em estudo, quando houver. */
  word?: string;
  /** Código Strong em estudo (ex.: "H7225"), quando houver. */
  strongCode?: string;
  translationId: string;
  /**
   * Contador que muda a cada troca de contexto. Painéis sincronizados
   * comparam a revisão para saber que o contexto principal mudou sem
   * precisar comparar campo a campo.
   */
  revision: number;
}

/**
 * Como um painel se relaciona com o contexto principal.
 * Lote 0: só "sincronizado" está em uso (painel de ferramentas segue
 * o Leitor). "independente" e "grupo" são o contrato da
 * sincronização seletiva completa, lote futuro.
 */
export type PanelSyncMode = 'sincronizado' | 'independente' | 'grupo';

/** Layouts do Lote 0. Os modelos 3, 4 e 5 entram no Lote 1. */
export type WorkspaceLayoutId =
  | 'tela-unica'
  | 'dupla-vertical'
  | 'dupla-horizontal';

/** Um painel instanciado no Workspace. */
export interface WorkspacePanelInstance {
  id: string;
  /** Id no registro de módulos (`workspaceRegistro.ts`). */
  moduleId: string;
  syncMode: PanelSyncMode;
  /** Grupo de sincronização, quando syncMode é "grupo". */
  syncGroupId?: string;
}

/**
 * Configuração do Workspace na sessão. Sem persistência neste lote
 * (ambientes salvos são lote futuro): vive no estado do Leitor, então
 * desligar e religar o Modo Estudo na mesma sessão não perde o
 * arranjo; sair do Leitor e voltar entra desligado, como decidido.
 */
export interface WorkspaceConfig {
  layout: WorkspaceLayoutId;
  /** Proporções [principal, secundário] em porcentagem (0–100). */
  sizes: [number, number];
  /** Pintura das palavras ligadas ao original, configurável aqui. */
  paintLinkedWords: boolean;
  /** Ferramenta mostrada no painel secundário (id do registro). */
  secondaryModuleId: string;
}

export const WORKSPACE_CONFIG_PADRAO: WorkspaceConfig = {
  layout: 'dupla-vertical',
  sizes: [62, 38],
  paintLinkedWords: true,
  secondaryModuleId: 'ferramenta:comentarios',
};
