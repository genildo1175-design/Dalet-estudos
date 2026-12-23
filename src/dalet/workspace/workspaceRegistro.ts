/**
 * Registro de módulos disponíveis para painel no Workspace.
 *
 * Lotes 0 e 1: o próprio Leitor como painel principal e as
 * ferramentas do Leitor (`ReaderStudyPanel`) como painéis de
 * ferramenta. Lote 2: catálogo de ferramentas de estudo já
 * existentes no Dalet (interlinear, concordância, Strong, léxicos,
 * morfologia, referências cruzadas, Pesquisa Avançada, Laboratório
 * de Exegese, Assistente e Povos do mundo), cada uma reaproveitando o componente
 * atual por adaptador em `panels/` — nenhuma cópia, nenhuma função
 * duplicada. Só entra no registro o que está efetivamente
 * integrado e funcional no painel; ferramenta futura ou não
 * preparada (Sintaxe, Atlas, personagens etc.) não aparece aqui.
 */
import type { ReaderStudyToolId } from '../components/reader/readerShared';

/** Categorias do seletor de ferramentas de cada painel (Lote 2). */
export type WorkspaceModuleCategory =
  | 'Leitura e tradução'
  | 'Idiomas originais'
  | 'Análise lexical'
  | 'Exegese e hermenêutica'
  | 'História e povos'
  | 'Pesquisa bíblica'
  | 'Referências e concordância'
  | 'Assistência ao estudo';

export const WORKSPACE_MODULE_CATEGORIES: WorkspaceModuleCategory[] = [
  'Leitura e tradução',
  'Idiomas originais',
  'Análise lexical',
  'Exegese e hermenêutica',
  'História e povos',
  'Pesquisa bíblica',
  'Referências e concordância',
  'Assistência ao estudo',
];

export interface WorkspaceModuleEntry {
  id: string;
  label: string;
  category: WorkspaceModuleCategory;
  /** Papel no Workspace: principal (leitura) ou secundário (ferramenta). */
  role: 'principal' | 'secundario';
  /**
   * Como o painel é montado: a coluna de leitura, uma ferramenta do
   * Leitor ou uma ferramenta do catálogo (adaptador preguiçoso).
   */
  kind: 'leitor' | 'ferramenta-leitor' | 'catalogo';
}

export const WORKSPACE_PRIMARY_MODULE: WorkspaceModuleEntry = {
  id: 'leitor',
  label: 'Bíblia',
  category: 'Leitura e tradução',
  role: 'principal',
  kind: 'leitor',
};

/** Ferramentas do Leitor disponíveis nos painéis de ferramenta. */
export const WORKSPACE_TOOL_MODULES: (WorkspaceModuleEntry & {
  toolId: ReaderStudyToolId;
  scope: 'verse' | 'chapter';
})[] = [
  { id: 'ferramenta:comentarios', label: 'Comentários', category: 'Exegese e hermenêutica', role: 'secundario', kind: 'ferramenta-leitor', toolId: 'comentarios', scope: 'chapter' },
  { id: 'ferramenta:original', label: 'Original', category: 'Idiomas originais', role: 'secundario', kind: 'ferramenta-leitor', toolId: 'original', scope: 'verse' },
  { id: 'ferramenta:palavra', label: 'Palavra', category: 'Análise lexical', role: 'secundario', kind: 'ferramenta-leitor', toolId: 'palavra', scope: 'verse' },
  { id: 'ferramenta:chave-exegetica', label: 'Chave exegética', category: 'Exegese e hermenêutica', role: 'secundario', kind: 'ferramenta-leitor', toolId: 'chave-exegetica', scope: 'chapter' },
  { id: 'ferramenta:resumo-livro', label: 'Resumo do livro', category: 'Leitura e tradução', role: 'secundario', kind: 'ferramenta-leitor', toolId: 'resumo-livro', scope: 'chapter' },
  { id: 'ferramenta:comparar', label: 'Comparar versões', category: 'Leitura e tradução', role: 'secundario', kind: 'ferramenta-leitor', toolId: 'comparar', scope: 'verse' },
  { id: 'ferramenta:quando', label: 'Quando foi isso', category: 'Exegese e hermenêutica', role: 'secundario', kind: 'ferramenta-leitor', toolId: 'quando', scope: 'chapter' },
  { id: 'ferramenta:versiculo-vivo', label: 'Versículo vivo', category: 'Exegese e hermenêutica', role: 'secundario', kind: 'ferramenta-leitor', toolId: 'versiculo-vivo', scope: 'verse' },
  { id: 'ferramenta:ate-onde-vai', label: 'Até onde o texto vai', category: 'Exegese e hermenêutica', role: 'secundario', kind: 'ferramenta-leitor', toolId: 'ate-onde-vai', scope: 'verse' },
  { id: 'ferramenta:decorar', label: 'Decorar', category: 'Leitura e tradução', role: 'secundario', kind: 'ferramenta-leitor', toolId: 'decorar', scope: 'verse' },
  { id: 'ferramenta:raio-x', label: 'Raio-X do livro', category: 'Leitura e tradução', role: 'secundario', kind: 'ferramenta-leitor', toolId: 'raio-x', scope: 'chapter' },
];

/**
 * Ferramentas do catálogo integradas no Lote 2. Cada id tem um
 * adaptador preguiçoso em `panels/` que monta o componente já
 * existente recebendo o contexto do painel.
 */
export const WORKSPACE_CATALOG_MODULES: WorkspaceModuleEntry[] = [
  { id: 'catalogo:interlinear', label: 'Bíblia Interlinear', category: 'Idiomas originais', role: 'secundario', kind: 'catalogo' },
  { id: 'catalogo:lexico-hebraico', label: 'Léxico Hebraico', category: 'Idiomas originais', role: 'secundario', kind: 'catalogo' },
  { id: 'catalogo:lexico-grego', label: 'Léxico Grego', category: 'Idiomas originais', role: 'secundario', kind: 'catalogo' },
  { id: 'catalogo:strong', label: 'Dicionário Strong', category: 'Análise lexical', role: 'secundario', kind: 'catalogo' },
  { id: 'catalogo:nomes-biblicos', label: 'Nomes bíblicos', category: 'Análise lexical', role: 'secundario', kind: 'catalogo' },
  { id: 'catalogo:ficha-palavra', label: 'Ficha da palavra', category: 'Análise lexical', role: 'secundario', kind: 'catalogo' },
  { id: 'catalogo:morfologia', label: 'Análise Morfológica', category: 'Análise lexical', role: 'secundario', kind: 'catalogo' },
  { id: 'catalogo:concordancia', label: 'Concordância Bíblica', category: 'Referências e concordância', role: 'secundario', kind: 'catalogo' },
  { id: 'catalogo:referencias-cruzadas', label: 'Referências Cruzadas', category: 'Referências e concordância', role: 'secundario', kind: 'catalogo' },
  { id: 'catalogo:povos-do-mundo', label: 'Povos do mundo', category: 'História e povos', role: 'secundario', kind: 'catalogo' },
  { id: 'catalogo:arqueologia', label: 'Arqueologia Bíblica', category: 'História e povos', role: 'secundario', kind: 'catalogo' },
  { id: 'catalogo:caderno', label: 'Caderno de Anotações', category: 'Assistência ao estudo', role: 'secundario', kind: 'catalogo' },
  { id: 'catalogo:pesquisa-avancada', label: 'Pesquisa Avançada', category: 'Pesquisa bíblica', role: 'secundario', kind: 'catalogo' },
  { id: 'catalogo:laboratorio-exegese', label: 'Laboratório de Exegese', category: 'Exegese e hermenêutica', role: 'secundario', kind: 'catalogo' },
  { id: 'catalogo:assistente', label: 'Assistente de Estudo Bíblico', category: 'Assistência ao estudo', role: 'secundario', kind: 'catalogo' },
];

/** Todos os módulos do registro, sem duplicar. */
export const WORKSPACE_ALL_MODULES: WorkspaceModuleEntry[] = [
  WORKSPACE_PRIMARY_MODULE,
  ...WORKSPACE_TOOL_MODULES,
  ...WORKSPACE_CATALOG_MODULES,
];

export function workspaceModuleEntry(
  moduleId: string,
): WorkspaceModuleEntry {
  return (
    WORKSPACE_ALL_MODULES.find((entry) => entry.id === moduleId) ??
    WORKSPACE_PRIMARY_MODULE
  );
}

export function workspaceToolModule(moduleId: string) {
  return (
    WORKSPACE_TOOL_MODULES.find((entry) => entry.id === moduleId) ??
    WORKSPACE_TOOL_MODULES[0]
  );
}
