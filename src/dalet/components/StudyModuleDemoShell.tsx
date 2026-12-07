import type { ReactNode } from 'react';
import type { DaletModuleId } from '../types/navigation';
import { DaletButton, DaletIcon, DaletSymbol, type DaletIconName } from '../ui';

interface StudySectionOutline {
  code: string;
  title: string;
  description: string;
}

interface StudyModuleDemoShellProps {
  code: string;
  discipline: string;
  title: string;
  subtitle: string;
  iconName: DaletIconName;
  sections: StudySectionOutline[];
  previewPanel?: ReactNode;
  onNavigateHome: () => void;
  onOpenContextPanel: () => void;
  onNavigateModule?: (id: DaletModuleId) => void;
}

/**
 * Estrutura acadêmica reutilizável para as páginas demonstrativas dos instrumentos bíblicos.
 * Mantém consistência visual e evita duplicação entre módulos independentes.
 */
export function StudyModuleDemoShell({
  code,
  discipline,
  title,
  subtitle,
  iconName,
  sections,
  previewPanel,
  onNavigateHome,
  onOpenContextPanel,
}: StudyModuleDemoShellProps) {
  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <DaletButton
          variant="ghost"
          size="sm"
          leadingIcon={<DaletIcon name="arrow-left" size={15} />}
          onClick={onNavigateHome}
        >
          Voltar ao início
        </DaletButton>

        <DaletButton
          variant="secondary"
          size="sm"
          leadingIcon={<DaletIcon name="panel-open" size={15} />}
          onClick={onOpenContextPanel}
        >
          Painel contextual
        </DaletButton>
      </div>

      <header className="rounded-lg bg-[var(--dalet-surface)] border border-[var(--dalet-border)] p-6 sm:p-8 space-y-4">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="flex h-12 w-12 items-center justify-center rounded-md bg-[var(--dalet-olive-900)] text-[var(--dalet-ivory)]">
              <DaletIcon name={iconName} size={22} />
            </div>
            <div>
              <div className="flex items-center gap-2 text-xs text-[var(--dalet-ink-subtle)]">
                <span className="font-medium text-[var(--dalet-gold-700)]">{discipline}</span>
                <span aria-hidden="true">·</span>
                <span className="font-dalet-mono">{code}</span>
                <span aria-hidden="true">·</span>
                <span>Página demonstrativa</span>
              </div>
              <h2 className="font-dalet-display text-3xl sm:text-4xl font-semibold text-[var(--dalet-olive-950)] mt-0.5">
                {title}
              </h2>
            </div>
          </div>

          <div className="hidden sm:block">
            <DaletSymbol size="md" tone="gold" framed />
          </div>
        </div>

        <p className="max-w-2xl text-sm sm:text-base leading-relaxed text-[var(--dalet-ink-muted)]">
          {subtitle}
        </p>
      </header>

      {previewPanel}

      <section aria-label="Arquitetura prevista do instrumento" className="space-y-4">
        <h3 className="font-dalet-display text-2xl font-semibold text-[var(--dalet-olive-950)]">
          Estrutura preparada para este módulo
        </h3>

        <div className="rounded-lg bg-[var(--dalet-surface)] border border-[var(--dalet-border)] divide-y divide-[var(--dalet-border)]">
          {sections.map((section) => (
            <div
              key={section.code}
              className="p-5 sm:px-6 flex flex-col gap-1.5 sm:flex-row sm:items-baseline sm:gap-6"
            >
              <span className="font-dalet-mono text-xs text-[var(--dalet-gold-700)] shrink-0 w-16">
                {section.code}
              </span>
              <div className="min-w-0 space-y-1">
                <h4 className="text-sm font-semibold text-[var(--dalet-olive-950)]">
                  {section.title}
                </h4>
                <p className="text-sm leading-relaxed text-[var(--dalet-ink-muted)]">
                  {section.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
