/**
 * Registro de módulos disponíveis para painel no Workspace (Lotes 0 e 1).
 *
 * Começa só pelo que a auditoria classificou como pronto: o próprio
 * Leitor como painel principal e as ferramentas do Leitor
 * (`ReaderStudyPanel`) como painéis de ferramenta, reaproveitando o
 * componente existente — nenhuma cópia, nenhuma função duplicada.
 * Os demais módulos (Strong, léxicos, concordância, Biblioteca,
 * Atlas etc.) entram no catálogo em lotes próprios, conforme forem
 * adaptados ao contrato de contexto por painel.
 */
import type { ReaderStudyToolId } from '../components/reader/readerShared';

export interface WorkspaceModuleEntry {
  id: string;
  label: string;
  /** Papel no Workspace: principal (leitura) ou secundário (ferramenta). */
  role: 'principal' | 'secundario';
}

export const WORKSPACE_PRIMARY_MODULE: WorkspaceModuleEntry = {
  id: 'leitor',
  label: 'Bíblia',
  role: 'principal',
};

/** Ferramentas do Leitor disponíveis no painéis de ferramenta. */
export const WORKSPACE_TOOL_MODULES: (WorkspaceModuleEntry & {
  toolId: ReaderStudyToolId;
  scope: 'verse' | 'chapter';
})[] = [
  { id: 'ferramenta:comentarios', label: 'Comentários', role: 'secundario', toolId: 'comentarios', scope: 'chapter' },
  { id: 'ferramenta:original', label: 'Original', role: 'secundario', toolId: 'original', scope: 'verse' },
  { id: 'ferramenta:palavra', label: 'Palavra', role: 'secundario', toolId: 'palavra', scope: 'verse' },
  { id: 'ferramenta:chave-exegetica', label: 'Chave exegética', role: 'secundario', toolId: 'chave-exegetica', scope: 'chapter' },
  { id: 'ferramenta:resumo-livro', label: 'Resumo do livro', role: 'secundario', toolId: 'resumo-livro', scope: 'chapter' },
  { id: 'ferramenta:comparar', label: 'Comparar versões', role: 'secundario', toolId: 'comparar', scope: 'verse' },
  { id: 'ferramenta:quando', label: 'Quando foi isso', role: 'secundario', toolId: 'quando', scope: 'chapter' },
  { id: 'ferramenta:versiculo-vivo', label: 'Versículo vivo', role: 'secundario', toolId: 'versiculo-vivo', scope: 'verse' },
  { id: 'ferramenta:ate-onde-vai', label: 'Até onde o texto vai', role: 'secundario', toolId: 'ate-onde-vai', scope: 'verse' },
  { id: 'ferramenta:decorar', label: 'Decorar', role: 'secundario', toolId: 'decorar', scope: 'verse' },
  { id: 'ferramenta:raio-x', label: 'Raio-X do livro', role: 'secundario', toolId: 'raio-x', scope: 'chapter' },
];

export function workspaceToolModule(moduleId: string) {
  return (
    WORKSPACE_TOOL_MODULES.find((entry) => entry.id === moduleId) ??
    WORKSPACE_TOOL_MODULES[0]
  );
}
