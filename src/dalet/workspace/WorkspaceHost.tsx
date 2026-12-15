/**
 * Hospedeiro do Workspace dentro do Leitor (Lotes 0 e 1).
 *
 * Liga o motor (`DaletWorkspace`) ao conteúdo real: cada lugar de
 * painel mostra a Bíblia (a coluna de leitura que o Leitor passa
 * pronta, sem cópia) ou uma ferramenta do Leitor já existente
 * (`ReaderStudyPanelContent`), escolhida pelo registro de módulos.
 * Cada painel tem seu seletor; escolher um módulo que já está em
 * outro lugar troca os dois de lugar, para nunca duplicar a leitura
 * nem uma ferramenta. Este arquivo só é importado com `React.lazy`
 * pelo Leitor, junto do motor e da biblioteca de divisórias.
 */
import type { ReactNode } from 'react';
import type { BiblicalBook, ReaderVerse } from '../data/biblicalBooks';
import { ReaderStudyPanelContent } from '../components/reader/ReaderStudyPanel';
import { DaletWorkspace } from './DaletWorkspace';
import {
  WORKSPACE_PRIMARY_MODULE,
  WORKSPACE_TOOL_MODULES,
  workspaceToolModule,
} from './workspaceRegistro';
import {
  WORKSPACE_PANEL_SLOTS,
  type PanelContext,
  type WorkspaceConfig,
} from './workspaceTipos';

export interface WorkspaceHostProps {
  config: WorkspaceConfig;
  onConfigChange: (config: WorkspaceConfig) => void;
  context: PanelContext;
  contextLabel: string;
  /** Coluna de leitura atual, sem duplicar. */
  primary: ReactNode;
  currentBook: BiblicalBook;
  currentChapter: number;
  contextVerse: ReaderVerse | null;
  chapterVerseCount: number;
  chapterHeadings: Map<number, string>;
  onSelectChapter: (chapter: number) => void;
  onOpenWord: (code: string, verse: ReaderVerse) => void;
  onJumpToReference: (bookId: string, chapter: number, verse: number) => void;
  onOpenAtlas: () => void;
}

export function WorkspaceHost(props: WorkspaceHostProps) {
  const { config, onConfigChange, context, contextLabel, primary } = props;

  const selectModule = (slot: number, moduleId: string) => {
    const panelModuleIds = [...config.panelModuleIds];
    const outro = panelModuleIds.indexOf(moduleId);
    if (outro >= 0 && outro !== slot) {
      // Troca de lugar em vez de duplicar leitura ou ferramenta.
      panelModuleIds[outro] = panelModuleIds[slot];
    }
    panelModuleIds[slot] = moduleId;
    onConfigChange({ ...config, panelModuleIds });
  };

  const panelHeader = (slot: number, moduleId: string) => (
    <div className="flex shrink-0 items-center gap-2 border-b border-[var(--dalet-border)] px-3 py-1.5">
      <label
        htmlFor={`dalet-workspace-module-${slot}`}
        className="shrink-0 text-xs font-semibold uppercase tracking-[0.08em] text-[var(--dalet-gold-700)]"
      >
        Painel {slot + 1}
      </label>
      <select
        id={`dalet-workspace-module-${slot}`}
        aria-label={`Ferramenta do painel ${slot + 1}`}
        value={moduleId}
        onChange={(event) => selectModule(slot, event.target.value)}
        className="min-h-[40px] min-w-0 flex-1 rounded-lg border border-[var(--dalet-border)] bg-[var(--dalet-surface)] px-2 text-sm text-[var(--dalet-ink)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
      >
        <option value={WORKSPACE_PRIMARY_MODULE.id}>
          {WORKSPACE_PRIMARY_MODULE.label}
        </option>
        {WORKSPACE_TOOL_MODULES.map((entry) => (
          <option key={entry.id} value={entry.id}>
            {entry.label}
          </option>
        ))}
      </select>
    </div>
  );

  const panels = Array.from({ length: WORKSPACE_PANEL_SLOTS }, (_, slot) => {
    const moduleId = config.panelModuleIds[slot] ?? WORKSPACE_PRIMARY_MODULE.id;
    if (moduleId === WORKSPACE_PRIMARY_MODULE.id) {
      return (
        <div className="flex min-h-0 min-w-0 flex-1 flex-col">
          {panelHeader(slot, moduleId)}
          <div className="min-h-0 flex-1 overflow-y-auto pr-1">{primary}</div>
        </div>
      );
    }
    const tool = workspaceToolModule(moduleId);
    return (
      <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden rounded-2xl border border-[var(--dalet-border)] bg-[var(--dalet-surface)] shadow-sm">
        {panelHeader(slot, tool.id)}
        <p className="shrink-0 px-3 pt-2 text-xs text-[var(--dalet-ink-muted)]">
          Acompanha {contextLabel}
        </p>
        <div className="min-h-0 flex-1 overflow-y-auto p-4 pt-2">
          <ReaderStudyPanelContent
            key={tool.id}
            request={{ id: tool.toolId, scope: tool.scope }}
            currentBook={props.currentBook}
            currentChapter={props.currentChapter}
            contextVerse={props.contextVerse}
            chapterVerseCount={props.chapterVerseCount}
            chapterHeadings={props.chapterHeadings}
            onClose={() => undefined}
            onSelectChapter={props.onSelectChapter}
            onOpenWord={props.onOpenWord}
            onJumpToReference={props.onJumpToReference}
            onOpenAtlas={props.onOpenAtlas}
          />
        </div>
      </div>
    );
  });

  return (
    <DaletWorkspace
      config={config}
      onConfigChange={onConfigChange}
      context={context}
      contextLabel={contextLabel}
      panels={panels}
    />
  );
}
