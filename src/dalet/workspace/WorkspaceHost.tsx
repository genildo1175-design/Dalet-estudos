/**
 * Hospedeiro do Workspace dentro do Leitor (Lotes 0, 1 e 2).
 *
 * Liga o motor (`DaletWorkspace`) ao conteúdo real: cada lugar de
 * painel mostra a Bíblia (a coluna de leitura que o Leitor passa
 * pronta, sem cópia), uma ferramenta do Leitor já existente
 * (`ReaderStudyPanelContent`) ou uma ferramenta do catálogo do
 * Lote 2 por adaptador preguiçoso (`WorkspaceCatalogPanel`),
 * escolhida pelo registro de módulos. Cada painel tem seu seletor
 * organizado por categorias; escolher um módulo que já está em
 * outro lugar troca os dois de lugar, para nunca duplicar a leitura
 * nem uma ferramenta. Pedido de abertura vindo de uma ferramenta
 * (ex.: Strong a partir do Interlinear) reaproveita o lugar onde a
 * ferramenta já está ou ocupa outro lugar visível, com a semente do
 * pedido. Este arquivo só é importado com `React.lazy` pelo Leitor,
 * junto do motor e da biblioteca de divisórias.
 */
import { useCallback, useRef, useState, type ReactNode } from 'react';
import type { BiblicalBook, ReaderVerse } from '../data/biblicalBooks';
import { ReaderStudyPanelContent } from '../components/reader/ReaderStudyPanel';
import { DaletWorkspace } from './DaletWorkspace';
import { WorkspaceCatalogPanel } from './WorkspaceCatalogPanel';
import { workspaceVisibleSlots } from './workspaceLayouts';
import {
  WORKSPACE_ALL_MODULES,
  WORKSPACE_MODULE_CATEGORIES,
  WORKSPACE_PRIMARY_MODULE,
  workspaceModuleEntry,
  workspaceToolModule,
} from './workspaceRegistro';
import {
  WORKSPACE_PANEL_SLOTS,
  type PanelContext,
  type WorkspaceConfig,
  type WorkspacePanelSeed,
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
  const [seeds, setSeeds] = useState<
    Record<number, WorkspacePanelSeed>
  >({});
  const seedNonceRef = useRef(0);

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

  /**
   * Abertura pedida por uma ferramenta: reaproveita o lugar onde ela
   * já está; senão ocupa outro lugar visível que não seja o da
   * Bíblia nem o de quem pediu; em tela única, abre a divisão dupla.
   */
  const openModule = useCallback(
    (
      fromSlot: number,
      moduleId: string,
      seed?: Omit<WorkspacePanelSeed, 'nonce'>,
    ) => {
      seedNonceRef.current += 1;
      const nonce = seedNonceRef.current;
      const panelModuleIds = [...config.panelModuleIds];
      let layout = config.layout;
      if (layout === 'tela-unica') layout = 'dupla-vertical';
      const visiveis = workspaceVisibleSlots(layout);
      let target = panelModuleIds.indexOf(moduleId);
      if (target < 0 || !visiveis.includes(target)) {
        target =
          visiveis.find(
            (slot) =>
              slot !== fromSlot &&
              panelModuleIds[slot] !== WORKSPACE_PRIMARY_MODULE.id,
          ) ??
          visiveis.find((slot) => slot !== fromSlot) ??
          fromSlot;
        const atual = panelModuleIds.indexOf(moduleId);
        if (atual >= 0 && atual !== target) {
          panelModuleIds[atual] = panelModuleIds[target];
        }
        panelModuleIds[target] = moduleId;
      }
      setSeeds((prev) => ({
        ...prev,
        [target]: { ...seed, nonce },
      }));
      onConfigChange({ ...config, layout, panelModuleIds });
    },
    [config, onConfigChange],
  );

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
        {WORKSPACE_MODULE_CATEGORIES.map((category) => {
          const entries = WORKSPACE_ALL_MODULES.filter(
            (entry) => entry.category === category,
          );
          if (entries.length === 0) return null;
          return (
            <optgroup key={category} label={category}>
              {entries.map((entry) => (
                <option key={entry.id} value={entry.id}>
                  {entry.label}
                </option>
              ))}
            </optgroup>
          );
        })}
      </select>
    </div>
  );

  const panels = Array.from({ length: WORKSPACE_PANEL_SLOTS }, (_, slot) => {
    const moduleId = config.panelModuleIds[slot] ?? WORKSPACE_PRIMARY_MODULE.id;
    const entry = workspaceModuleEntry(moduleId);
    if (entry.kind === 'leitor') {
      return (
        <div className="flex min-h-0 min-w-0 flex-1 flex-col">
          {panelHeader(slot, entry.id)}
          <div className="min-h-0 flex-1 overflow-y-auto pr-1">{primary}</div>
        </div>
      );
    }
    const panelContext: PanelContext = {
      ...context,
      panelId: `painel-${slot + 1}`,
      referenceLabel: contextLabel,
      origin: `painel-${slot + 1}`,
    };
    return (
      <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden rounded-2xl border border-[var(--dalet-border)] bg-[var(--dalet-surface)] shadow-sm">
        {panelHeader(slot, entry.id)}
        <p className="shrink-0 px-3 pt-2 text-xs text-[var(--dalet-ink-muted)]">
          Acompanha {contextLabel}
        </p>
        <div className="min-h-0 min-w-0 flex-1 overflow-y-auto overflow-x-hidden p-3 pt-2">
          {entry.kind === 'catalogo' ? (
            <WorkspaceCatalogPanel
              moduleId={entry.id}
              label={entry.label}
              context={panelContext}
              contextLabel={contextLabel}
              seed={seeds[slot]}
              onJumpToReference={props.onJumpToReference}
              onOpenModule={(targetId, seed) =>
                openModule(slot, targetId, seed)
              }
              onOpenAtlas={props.onOpenAtlas}
            />
          ) : (
            <ReaderStudyPanelContent
              key={entry.id}
              request={{
                id: workspaceToolModule(entry.id).toolId,
                scope: workspaceToolModule(entry.id).scope,
              }}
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
          )}
        </div>
      </div>
    );
  });

  return (
    <DaletWorkspace
      config={config}
      onConfigChange={onConfigChange}
      context={context}
      panels={panels}
    />
  );
}
