import { DaletSymbol } from './DaletSymbol';

interface LoadingStateProps {
  title?: string;
  description?: string;
  compact?: boolean;
}

/**
 * Estado de carregamento estrutural com esqueleto visual em tons marfim e verde-oliva suave.
 */
export function LoadingState({
  title = 'Carregando módulo sob demanda',
  description = 'Preparando a estrutura visual do ambiente selecionado.',
  compact = false,
}: LoadingStateProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="w-full rounded-lg bg-[var(--dalet-surface)] border border-[var(--dalet-border)] p-6 sm:p-8"
    >
      <div className="flex items-center gap-3.5 pb-5 border-b border-[var(--dalet-border)]">
        <DaletSymbol size="sm" tone="gold" framed />
        <div className="min-w-0">
          <p className="text-sm font-medium text-[var(--dalet-olive-950)]">{title}</p>
          <p className="text-xs text-[var(--dalet-ink-muted)] mt-0.5">{description}</p>
        </div>
      </div>

      <div className={`mt-6 grid gap-4 ${compact ? 'grid-cols-1' : 'grid-cols-1 md:grid-cols-2'}`}>
        {[0, 1, 2, 3].slice(0, compact ? 2 : 4).map((item) => (
          <div
            key={item}
            className="rounded-md bg-[var(--dalet-ivory)]/75 border border-[var(--dalet-border)] p-4 space-y-3 dalet-animate-pulse animate-pulse"
          >
            <div className="h-3 w-24 rounded bg-[var(--dalet-ivory-soft)]" />
            <div className="h-4 w-3/4 rounded bg-[var(--dalet-border)]" />
            <div className="space-y-1.5 pt-1">
              <div className="h-3 w-full rounded bg-[var(--dalet-ivory-soft)]" />
              <div className="h-3 w-5/6 rounded bg-[var(--dalet-ivory-soft)]" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
