import { useEffect } from 'react';
import type { DaletModuleDefinition, DaletModuleId } from '../types/navigation';
import { DaletBrandMark } from '../ui/DaletBrandMark';
import { DaletIcon } from '../ui/DaletIcons';

interface SidebarNavProps {
  modules: DaletModuleDefinition[];
  activeModuleId: DaletModuleId;
  onSelectModule: (id: DaletModuleId) => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

/**
 * Menu lateral esquerdo responsivo agrupado em seções acadêmicas limpas.
 */
export function SidebarNav({
  modules,
  activeModuleId,
  onSelectModule,
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
}: SidebarNavProps) {
  useEffect(() => {
    if (!mobileOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onCloseMobile();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileOpen, onCloseMobile]);

  const handleNavigate = (id: DaletModuleId) => {
    onSelectModule(id);
    onCloseMobile();
  };

  const principalModules = modules.filter((m) => m.group === 'principal');
  const instrumentModules = modules.filter((m) => m.group === 'instrumentos');

  const renderGroup = (
    title: string,
    items: DaletModuleDefinition[],
    isCompact: boolean,
  ) => (
    <div className="space-y-1">
      {!isCompact && (
        <p className="px-3 pb-1.5 text-[11px] font-medium tracking-[0.06em] text-[var(--dalet-ink-subtle)]">
          {title}
        </p>
      )}
      {items.map((mod) => {
        const isActive = mod.id === activeModuleId;
        return (
          <button
            key={mod.id}
            type="button"
            onClick={() => handleNavigate(mod.id)}
            aria-current={isActive ? 'page' : undefined}
            title={isCompact ? mod.label : undefined}
            className={`w-full min-h-[40px] flex items-center gap-3 rounded-md px-3 py-2 text-left text-sm transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)] ${
              isCompact ? 'justify-center px-2' : ''
            } ${
              isActive
                ? 'bg-[var(--dalet-olive-900)] text-[var(--dalet-ivory)] font-medium'
                : 'text-[var(--dalet-ink-muted)] hover:bg-[var(--dalet-ivory)] hover:text-[var(--dalet-olive-950)]'
            }`}
          >
            <DaletIcon
              name={mod.iconName}
              size={17}
              className={isActive ? 'text-[var(--dalet-gold-300)]' : 'text-[var(--dalet-olive-700)]'}
            />
            {!isCompact && (
              <span className="truncate whitespace-nowrap flex-1">{mod.label}</span>
            )}
          </button>
        );
      })}
    </div>
  );

  const renderNavList = (isCompact: boolean) => (
    <nav
      aria-label="Navegação principal"
      className="flex-1 px-3 py-4 space-y-5 overflow-y-auto"
    >
      {renderGroup('Plataforma', principalModules.slice(0, 1), isCompact)}
      {renderGroup('Instrumentos bíblicos', instrumentModules, isCompact)}
      {renderGroup('Ambiente & sistema', principalModules.slice(1), isCompact)}
    </nav>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside
        aria-label="Menu lateral"
        className={`hidden lg:flex flex-col shrink-0 bg-[var(--dalet-surface)] border-r border-[var(--dalet-border)] transition-[width] duration-200 ${
          collapsed ? 'w-[76px]' : 'w-[264px]'
        }`}
      >
        <div
          className={`h-16 flex items-center border-b border-[var(--dalet-border)] px-4 ${
            collapsed ? 'justify-center' : 'justify-between gap-2'
          }`}
        >
          <DaletBrandMark compact={collapsed} size="sm" tone="olive" />

          {!collapsed && (
            <button
              type="button"
              onClick={onToggleCollapse}
              aria-label="Recolher menu lateral"
              title="Recolher menu lateral"
              className="inline-flex h-8 w-8 items-center justify-center rounded-md text-[var(--dalet-ink-subtle)] hover:bg-[var(--dalet-ivory)] hover:text-[var(--dalet-ink)] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
            >
              <DaletIcon name="chevron-left" size={16} />
            </button>
          )}
        </div>

        {renderNavList(collapsed)}

        <div className="border-t border-[var(--dalet-border)] p-3">
          {collapsed ? (
            <button
              type="button"
              onClick={onToggleCollapse}
              aria-label="Expandir menu lateral"
              title="Expandir menu lateral"
              className="w-full min-h-[40px] flex items-center justify-center rounded-md text-[var(--dalet-ink-muted)] hover:bg-[var(--dalet-ivory)] hover:text-[var(--dalet-ink)] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
            >
              <DaletIcon name="chevron-right" size={16} />
            </button>
          ) : (
            <div className="px-2 py-1.5 flex items-center justify-between text-xs text-[var(--dalet-ink-subtle)]">
              <span>Arquitetura modular</span>
              <span className="font-dalet-mono text-[11px] text-[var(--dalet-gold-700)]">ד</span>
            </div>
          )}
        </div>
      </aside>

      {/* Tablet & Mobile Drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Menu de navegação"
        >
          <div
            className="fixed inset-0 bg-[var(--dalet-olive-950)]/35 backdrop-blur-[1px]"
            onClick={onCloseMobile}
            aria-hidden="true"
          />

          <aside className="relative z-50 flex w-[280px] max-w-[85vw] flex-col bg-[var(--dalet-surface)] border-r border-[var(--dalet-border)] h-full">
            <div className="h-16 flex items-center justify-between gap-3 border-b border-[var(--dalet-border)] px-4">
              <DaletBrandMark size="sm" tone="olive" />
              <button
                type="button"
                onClick={onCloseMobile}
                aria-label="Fechar menu"
                className="inline-flex h-10 w-10 items-center justify-center rounded-md text-[var(--dalet-ink-muted)] hover:bg-[var(--dalet-ivory)] hover:text-[var(--dalet-ink)] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
              >
                <DaletIcon name="close" size={18} />
              </button>
            </div>

            {renderNavList(false)}

            <div className="border-t border-[var(--dalet-border)] px-5 py-3 text-xs text-[var(--dalet-ink-subtle)]">
              DALET ESTUDOS · Estudos Bíblicos
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
