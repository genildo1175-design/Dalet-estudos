import type { DaletToolItem } from '../types/navigation';
import { DaletButton } from './DaletButton';
import { DaletIcon } from './DaletIcons';

interface ToolCardProps {
  tool: DaletToolItem;
  selected?: boolean;
  onSelect: (tool: DaletToolItem) => void;
  onOpenModule?: (tool: DaletToolItem) => void;
}

/**
 * Cartão de ferramenta acadêmica com superfície branca sobre marfim,
 * metadados tipográficos sem pílulas e estado de seleção com acento dourado discreto.
 */
export function ToolCard({
  tool,
  selected = false,
  onSelect,
  onOpenModule,
}: ToolCardProps) {
  return (
    <article
      className={`group relative flex flex-col justify-between rounded-lg border p-5 transition-colors duration-150 ${
        selected
          ? 'bg-[var(--dalet-surface-subtle)] border-[var(--dalet-gold-600)] ring-1 ring-[var(--dalet-gold-500)]/45'
          : 'bg-[var(--dalet-surface)] border-[var(--dalet-border)] hover:border-[var(--dalet-olive-700)]/60'
      }`}
    >
      <div>
        <div className="flex items-start justify-between gap-4">
          <div
            className={`flex h-10 w-10 items-center justify-center rounded-md border transition-colors duration-150 ${
              selected
                ? 'bg-[var(--dalet-olive-900)] border-[var(--dalet-olive-900)] text-[var(--dalet-ivory)]'
                : 'bg-[var(--dalet-ivory)] border-[var(--dalet-border)] text-[var(--dalet-olive-800)] group-hover:border-[var(--dalet-olive-700)]/40'
            }`}
          >
            <DaletIcon name={tool.iconName} size={18} />
          </div>

          <span className="font-dalet-mono text-xs text-[var(--dalet-ink-subtle)] pt-1">
            {tool.code}
          </span>
        </div>

        {/* Metadados unboxed com separador tipográfico (Zero-Pill Discipline) */}
        <div className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[var(--dalet-ink-muted)]">
          <span>{tool.category}</span>
          <span aria-hidden="true">·</span>
          <span>{tool.availabilityLabel}</span>
          {selected && (
            <>
              <span aria-hidden="true">·</span>
              <span className="font-medium text-[var(--dalet-gold-700)]">
                Selecionado
              </span>
            </>
          )}
        </div>

        <h3 className="mt-2 font-dalet-display text-[1.35rem] leading-snug font-semibold text-[var(--dalet-olive-950)]">
          {tool.title}
        </h3>

        <p className="mt-2 text-sm leading-relaxed text-[var(--dalet-ink-muted)]">
          {tool.summary}
        </p>
      </div>

      <div className="mt-5 pt-4 border-t border-[var(--dalet-border)] flex items-center justify-between gap-3">
        <DaletButton
          variant={selected ? 'primary' : 'subtle'}
          size="sm"
          aria-pressed={selected}
          leadingIcon={selected ? <DaletIcon name="check" size={14} /> : undefined}
          onClick={() => onSelect(tool)}
        >
          {selected ? 'Selecionado' : 'Inspecionar'}
        </DaletButton>

        {tool.targetModuleId && onOpenModule && (
          <DaletButton
            variant="ghost"
            size="sm"
            trailingIcon={<DaletIcon name="chevron-right" size={15} />}
            onClick={() => onOpenModule(tool)}
          >
            Abrir estrutura
          </DaletButton>
        )}
      </div>
    </article>
  );
}
