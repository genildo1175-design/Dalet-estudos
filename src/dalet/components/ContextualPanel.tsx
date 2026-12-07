import { useEffect } from 'react';
import type { DaletModuleDefinition, DaletToolItem } from '../types/navigation';
import { DaletButton } from '../ui/DaletButton';
import { DaletIcon } from '../ui/DaletIcons';
import { DaletSymbol } from '../ui/DaletSymbol';

interface ContextualPanelProps {
  isOpen: boolean;
  onClose: () => void;
  activeModule: DaletModuleDefinition;
  selectedTool: DaletToolItem | null;
  onClearSelection: () => void;
}

/**
 * Painel contextual à direita exibido somente quando necessário.
 * Em telas grandes ocupa uma coluna lateral fixa; em tablets e celulares abre como painel sobreposto.
 */
export function ContextualPanel({
  isOpen,
  onClose,
  activeModule,
  selectedTool,
  onClearSelection,
}: ContextualPanelProps) {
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

  const panelBody = (
    <div className="flex h-full flex-col bg-[var(--dalet-surface)]">
      <div className="h-16 shrink-0 flex items-center justify-between gap-3 border-b border-[var(--dalet-border)] px-5">
        <div className="min-w-0">
          <p className="text-[11px] font-medium tracking-[0.06em] text-[var(--dalet-gold-700)]">
            Painel contextual
          </p>
          <h2 className="text-sm font-semibold text-[var(--dalet-olive-950)] truncate">
            {selectedTool ? selectedTool.title : activeModule.defaultContextTitle}
          </h2>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Fechar painel contextual"
          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md text-[var(--dalet-ink-muted)] hover:bg-[var(--dalet-ivory)] hover:text-[var(--dalet-ink)] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
        >
          <DaletIcon name="close" size={16} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-5 space-y-6">
        {selectedTool ? (
          <>
            <div className="space-y-3 pb-5 border-b border-[var(--dalet-border)]">
              <div className="flex items-center justify-between gap-2">
                <span className="font-dalet-mono text-xs text-[var(--dalet-gold-700)]">
                  {selectedTool.code}
                </span>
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

            <div className="space-y-3">
              <h4 className="text-xs font-semibold tracking-[0.04em] text-[var(--dalet-olive-900)]">
                Diretrizes estruturais do item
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

            <div className="pt-4 border-t border-[var(--dalet-border)]">
              <DaletButton
                variant="subtle"
                size="sm"
                className="w-full"
                onClick={onClearSelection}
              >
                Limpar seleção
              </DaletButton>
            </div>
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
                  Espaço contextual reservado
                </p>
              </div>
            </div>

            <p className="text-sm leading-relaxed text-[var(--dalet-ink-muted)]">
              {activeModule.description}
            </p>

            <div className="pt-4 border-t border-[var(--dalet-border)] space-y-2">
              <p className="text-xs font-medium text-[var(--dalet-olive-900)]">
                Comportamento sob demanda
              </p>
              <p className="text-xs leading-relaxed text-[var(--dalet-ink-muted)]">
                Este painel lateral aparece apenas quando solicitado pelo usuário ou ao selecionar um cartão ou referência para inspeção.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop contextual column */}
      <aside
        aria-label="Painel contextual à direita"
        className="hidden xl:block w-[320px] shrink-0 border-l border-[var(--dalet-border)] bg-[var(--dalet-surface)]"
      >
        {panelBody}
      </aside>

      {/* Mobile / Tablet / Laptop slide-over */}
      <div
        className="fixed inset-0 z-40 flex justify-end xl:hidden"
        role="dialog"
        aria-modal="true"
        aria-label="Painel contextual"
      >
        <div
          className="fixed inset-0 bg-[var(--dalet-olive-950)]/30 backdrop-blur-[1px]"
          onClick={onClose}
          aria-hidden="true"
        />
        <aside className="relative z-50 w-[340px] max-w-[90vw] h-full border-l border-[var(--dalet-border)] bg-[var(--dalet-surface)]">
          {panelBody}
        </aside>
      </div>
    </>
  );
}
