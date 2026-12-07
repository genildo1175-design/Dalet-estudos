import type { SearchHistoryEntry } from '../services/advancedSearchService';
import { DaletButton } from '../ui/DaletButton';
import { DaletIcon } from '../ui/DaletIcons';

interface SearchHistoryPanelProps {
  history: SearchHistoryEntry[];
  onApplyHistoryEntry: (entry: SearchHistoryEntry) => void;
  onClearHistory: () => void;
}

/**
 * Painel de histórico de pesquisas realizadas na sessão atual.
 * Permite restaurar rapidamente termos, ferramenta e filtros aplicados.
 */
export function SearchHistoryPanel({
  history,
  onApplyHistoryEntry,
  onClearHistory,
}: SearchHistoryPanelProps) {
  return (
    <section
      aria-labelledby="search-history-heading"
      className="rounded-lg bg-[var(--dalet-surface)] border border-[var(--dalet-border)] overflow-hidden"
    >
      <div className="px-5 py-4 border-b border-[var(--dalet-border)] flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <DaletIcon name="history" size={17} className="text-[var(--dalet-olive-800)]" />
          <h3
            id="search-history-heading"
            className="font-dalet-display text-xl font-semibold text-[var(--dalet-olive-950)]"
          >
            Histórico de pesquisas
          </h3>
        </div>

        {history.length > 0 && (
          <DaletButton variant="ghost" size="sm" onClick={onClearHistory}>
            Limpar
          </DaletButton>
        )}
      </div>

      {history.length > 0 ? (
        <div className="divide-y divide-[var(--dalet-border)]">
          {history.map((entry) => (
            <button
              key={entry.id}
              type="button"
              onClick={() => onApplyHistoryEntry(entry)}
              className="w-full px-5 py-3.5 flex items-center justify-between gap-4 text-left hover:bg-[var(--dalet-ivory)]/75 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--dalet-gold-600)]"
            >
              <div className="min-w-0 space-y-0.5">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                  <span className="text-sm font-medium text-[var(--dalet-olive-950)] truncate">
                    {entry.query}
                  </span>
                  <span aria-hidden="true" className="text-[var(--dalet-ink-subtle)]">
                    ·
                  </span>
                  <span className="text-xs font-medium text-[var(--dalet-gold-700)]">
                    {entry.toolLabel}
                  </span>
                </div>
                <p className="text-xs text-[var(--dalet-ink-muted)] truncate">
                  {entry.filterSummary}
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0 text-xs text-[var(--dalet-ink-subtle)]">
                <span className="font-dalet-mono text-[11px]">{entry.timestampLabel}</span>
                <DaletIcon name="chevron-right" size={14} />
              </div>
            </button>
          ))}
        </div>
      ) : (
        <div className="px-5 py-8 text-center space-y-1">
          <p className="text-sm font-medium text-[var(--dalet-olive-950)]">
            Nenhuma pesquisa registrada nesta sessão
          </p>
          <p className="text-xs text-[var(--dalet-ink-muted)]">
            Ao executar uma pesquisa acima, os parâmetros ficarão salvos aqui para reutilização rápida.
          </p>
        </div>
      )}
    </section>
  );
}
