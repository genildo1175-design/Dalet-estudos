import { useEffect, useState } from 'react';
import type { DaletModuleDefinition, DaletToolItem } from '../types/navigation';
import { DaletIcon } from '../ui/DaletIcons';
import { DaletSymbol } from '../ui/DaletSymbol';
import { DaletBottomSheet } from '../ui/DaletBottomSheet';

interface ContextualPanelProps {
  isOpen: boolean;
  onClose: () => void;
  activeModule: DaletModuleDefinition;
  selectedTool: DaletToolItem | null;
  onClearSelection: () => void;
}

/**
 * Detalhes da ferramenta selecionada. Regra combinada: nenhum painel
 * abre de lado no celular — abaixo de xl é bottom sheet, de baixo
 * para cima, com scroll vertical. Só em telas grandes (xl+) ocupa a
 * coluna lateral fixa do desktop.
 */
export function ContextualPanel({
  isOpen,
  onClose,
  activeModule,
  selectedTool,
}: ContextualPanelProps) {
  const [isDesktop, setIsDesktop] = useState(
    () => typeof window !== 'undefined' && window.innerWidth >= 1280,
  );
  useEffect(() => {
    const onResize = () => setIsDesktop(window.innerWidth >= 1280);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && window.innerWidth < 1280) {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) {
    return null;
  }

  const panelContent = (
        <div className="space-y-6">
        {selectedTool ? (
          <>
            <div className="space-y-3 pb-5 border-b border-[var(--dalet-border)]">
              <div className="flex items-center justify-between gap-2">
                {!/^INS-/.test(selectedTool.code) && selectedTool.code !== selectedTool.category.toUpperCase() && (
                  <span className="font-dalet-mono text-xs text-[var(--dalet-gold-700)]">
                    {selectedTool.code}
                  </span>
                )}
                <span className="text-xs text-[var(--dalet-ink-subtle)]">
                  {selectedTool.category}
                </span>
              </div>

              <h3 className="font-dalet-display text-2xl font-semibold text-[var(--dalet-olive-950)] leading-snug">
                {selectedTool.title}
              </h3>

              <p className="text-sm leading-relaxed text-[var(--dalet-ink-muted)]">
                {selectedTool.summary}
              </p>
            </div>

            {selectedTool.contextNotes.length > 0 && (
            <div className="space-y-3">
              <h4 className="text-xs font-semibold tracking-[0.04em] text-[var(--dalet-olive-900)]">
                Sobre esta ferramenta
              </h4>
              <ul className="space-y-2.5 text-sm text-[var(--dalet-ink-muted)]">
                {selectedTool.contextNotes.map((note, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2.5 leading-relaxed"
                  >
                    <span
                      aria-hidden="true"
                      className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--dalet-gold-600)]"
                    />
                    <span>{note}</span>
                  </li>
                ))}
              </ul>
            </div>
            )}
          </>
        ) : (
          <div className="space-y-5">
            <div className="flex items-center gap-3 pb-4 border-b border-[var(--dalet-border)]">
              <DaletSymbol size="sm" tone="olive" framed />
              <div className="min-w-0">
                <p className="text-sm font-medium text-[var(--dalet-olive-950)] truncate">
                  {activeModule.label}
                </p>
                <p className="text-xs text-[var(--dalet-ink-subtle)]">
                  Ferramenta de estudo
                </p>
              </div>
            </div>

            <p className="text-sm leading-relaxed text-[var(--dalet-ink-muted)]">
              {activeModule.description}
            </p>

            <div className="pt-4 border-t border-[var(--dalet-border)] space-y-2">
              <p className="text-xs font-medium text-[var(--dalet-olive-900)]">
                Como usar
              </p>
              <p className="text-xs leading-relaxed text-[var(--dalet-ink-muted)]">
                Toque numa ferramenta ou referência para ver os detalhes dela aqui.
              </p>
            </div>
          </div>
        )}
        </div>
  );

  const panelBody = (
    <div className="flex h-full flex-col bg-[var(--dalet-surface)]">
      <div className="h-16 shrink-0 flex items-center justify-between gap-3 border-b border-[var(--dalet-border)] px-5">
        <div className="min-w-0">
          <p className="text-[11px] font-medium tracking-[0.06em] text-[var(--dalet-gold-700)]">
            Detalhes
          </p>
          <h2 className="text-sm font-semibold text-[var(--dalet-olive-950)] truncate">
            {selectedTool ? selectedTool.title : activeModule.defaultContextTitle}
          </h2>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Fechar detalhes"
          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md text-[var(--dalet-ink-muted)] hover:bg-[var(--dalet-ivory)] hover:text-[var(--dalet-ink)] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
        >
          <DaletIcon name="close" size={16} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-5">{panelContent}</div>
    </div>
  );

  const title = selectedTool
    ? selectedTool.title
    : activeModule.defaultContextTitle;

  return (
    <>
      {/* Desktop (xl+): coluna lateral fixa */}
      <aside
        aria-label="Detalhes"
        className="hidden xl:block w-[320px] shrink-0 border-l border-[var(--dalet-border)] bg-[var(--dalet-surface)]"
      >
        {panelBody}
      </aside>

      {/* Celular/tablet: de baixo para cima, nunca de lado */}
      {!isDesktop && (
        <DaletBottomSheet
          isOpen={isOpen}
          onClose={onClose}
          title={title}
          subtitle="Detalhes"
          ariaLabel="Detalhes"
          size="md"
        >
          {panelContent}
        </DaletBottomSheet>
      )}
    </>
  );
}
