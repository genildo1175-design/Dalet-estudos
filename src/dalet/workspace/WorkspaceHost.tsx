/**
 * Hospedeiro do Workspace dentro do Leitor (Lote 0).
 *
 * Liga o motor (`DaletWorkspace`) ao conteúdo real: painel principal
 * é a coluna de leitura que o Leitor passa pronta (sem cópia) e o
 * painel secundário é a ferramenta do Leitor já existente
 * (`ReaderStudyPanelContent`), escolhida pelo registro de módulos.
 * Este arquivo só é importado com `React.lazy` pelo Leitor, junto do
 * motor e da biblioteca de divisórias.
 */
import type { ReactNode } from 'react';
import type { BiblicalBook, ReaderVerse } from '../data/biblicalBooks';
import { ReaderStudyPanelContent } from '../components/reader/ReaderStudyPanel';
import { DaletWorkspace } from './DaletWorkspace';
import {
  WORKSPACE_TOOL_MODULES,
  workspaceToolModule,
} from './workspaceRegistro';
import type { PanelContext, WorkspaceConfig } from './workspaceTipos';

export interface WorkspaceHostProps {
  config: WorkspaceConfig;
  onConfigChange: (config: WorkspaceConfig) => void;
  context: PanelContext;
  contextLabel: string;
  /** Coluna de leitura atual, painel principal sem duplicar. */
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
  const tool = workspaceToolModule(config.secondaryModuleId);
  return (
    <DaletWorkspace
      config={config}
      onConfigChange={onConfigChange}
      context={context}
      contextLabel={contextLabel}
      primary={primary}
      secondary={
        <div className="flex min-h-0 flex-1 flex-col">
          <div className="shrink-0 border-b border-[var(--dalet-border)] px-3 py-2">
            <label
              htmlFor="dalet-workspace-module"
              className="text-xs font-semibold uppercase tracking-[0.08em] text-[var(--dalet-gold-700)]"
            >
              Ferramenta do painel
            </label>
            <select
              id="dalet-workspace-module"
              value={tool.id}
              onChange={(event) =>
                onConfigChange({
                  ...config,
                  secondaryModuleId: event.target.value,
                })
              }
              className="mt-1 min-h-[44px] w-full rounded-lg border border-[var(--dalet-border)] bg-[var(--dalet-surface)] px-2 text-sm text-[var(--dalet-ink)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
            >
              {WORKSPACE_TOOL_MODULES.map((entry) => (
                <option key={entry.id} value={entry.id}>
                  {entry.label}
                </option>
              ))}
            </select>
            <p className="mt-1 text-xs text-[var(--dalet-ink-muted)]">
              Acompanha {contextLabel}
            </p>
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto p-4">
            <ReaderStudyPanelContent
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
      }
    />
  );
}
