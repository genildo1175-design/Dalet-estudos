import { DaletButton } from './DaletButton';
import { DaletIcon, type DaletIconName } from './DaletIcons';

interface EmptyStateProps {
  title?: string;
  description?: string;
  iconName?: DaletIconName;
  actionLabel?: string;
  onAction?: () => void;
}

/**
 * Estado visual de ausência de resultados para pesquisas e filtros sem correspondência.
 */
export function EmptyState({
  title = 'Nenhum resultado encontrado',
  description = 'Não há itens correspondentes aos critérios atuais de pesquisa ou seleção.',
  iconName = 'search',
  actionLabel,
  onAction,
}: EmptyStateProps) {
  return (
    <div
      role="region"
      aria-label={title}
      className="w-full rounded-lg bg-[var(--dalet-surface)] border border-[var(--dalet-border)] px-6 py-12 text-center"
    >
      <div className="mx-auto mb-4 flex h-11 w-11 items-center justify-center rounded-md bg-[var(--dalet-ivory)] border border-[var(--dalet-border)] text-[var(--dalet-olive-800)]">
        <DaletIcon name={iconName} size={20} />
      </div>

      <h3 className="font-dalet-display text-2xl font-semibold text-[var(--dalet-olive-950)]">
        {title}
      </h3>
      <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[var(--dalet-ink-muted)]">
        {description}
      </p>

      {actionLabel && onAction && (
        <div className="mt-6 flex justify-center">
          <DaletButton variant="subtle" size="sm" onClick={onAction}>
            {actionLabel}
          </DaletButton>
        </div>
      )}
    </div>
  );
}
