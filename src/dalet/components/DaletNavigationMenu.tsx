import { useEffect, useState } from 'react';
import {
  DALET_NAVIGATION_CATEGORIES,
  type DaletNavCategory,
  type DaletNavToolItem,
} from '../navigation/navigationMenuData';
import type { DaletModuleId } from '../types/navigation';
import { DaletBrandMark } from '../ui/DaletBrandMark';
import { DaletIcon } from '../ui/DaletIcons';

interface DaletNavigationMenuProps {
  activeModuleId: DaletModuleId;
  activeNavItemId: string | null;
  onSelectHome: () => void;
  onSelectNavItem: (item: DaletNavToolItem) => void;
  onSelectSystemModule: (moduleId: DaletModuleId) => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

/**
 * Menu de navegação independente e recolhível do DALET ESTUDOS.
 * Organiza todas as ferramentas em 6 categorias acadêmicas com recolhimento
 * individual por seção, modo compacto em desktop e gaveta responsiva em tablet/celular.
 */
export function DaletNavigationMenu({
  activeModuleId,
  activeNavItemId,
  onSelectHome,
  onSelectNavItem,
  onSelectSystemModule,
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
}: DaletNavigationMenuProps) {
  const [expandedCategories, setExpandedCategories] = useState<Record<string, boolean>>({
    'cat-biblia': true,
    'cat-idiomas': true,
    'cat-pesquisa': false,
    'cat-historia': false,
    'cat-biblioteca': false,
    'cat-minha-biblioteca': false,
  });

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

  const toggleCategory = (categoryId: string) => {
    setExpandedCategories((prev) => ({
      ...prev,
      [categoryId]: !prev[categoryId],
    }));
  };

  const handleCategoryRailClick = (category: DaletNavCategory) => {
    if (collapsed) {
      onToggleCollapse();
    }
    setExpandedCategories((prev) => ({
      ...prev,
      [category.id]: true,
    }));
  };

  const handleToolClick = (item: DaletNavToolItem) => {
    onSelectNavItem(item);
    onCloseMobile();
  };

  const handleHomeClick = () => {
    onSelectHome();
    onCloseMobile();
  };

  const handleUtilityClick = (moduleId: DaletModuleId) => {
    onSelectSystemModule(moduleId);
    onCloseMobile();
  };

  const isHomeActive = activeModuleId === 'inicio' && !activeNavItemId;

  const renderNavigationBody = (isCompact: boolean) => (
    <nav
      aria-label="Menu de navegação DALET ESTUDOS"
      className="flex-1 overflow-y-auto px-3 py-4 space-y-4"
    >
      {/* Acesso principal à página inicial */}
      <div>
        <button
          type="button"
          onClick={handleHomeClick}
          aria-current={isHomeActive ? 'page' : undefined}
          title={isCompact ? 'Início' : undefined}
          className={`w-full min-h-[40px] flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)] ${
            isCompact ? 'justify-center px-2' : ''
          } ${
            isHomeActive
              ? 'bg-[var(--dalet-olive-900)] text-[var(--dalet-ivory)] font-medium'
              : 'text-[var(--dalet-ink)] hover:bg-[var(--dalet-ivory)] hover:text-[var(--dalet-olive-950)]'
          }`}
        >
          <DaletIcon
            name="home"
            size={17}
            className={isHomeActive ? 'text-[var(--dalet-gold-300)]' : 'text-[var(--dalet-olive-800)]'}
          />
          {!isCompact && <span className="truncate whitespace-nowrap">Página inicial</span>}
        </button>
      </div>

      <div className="h-px bg-[var(--dalet-border)]" aria-hidden="true" />

      {/* 6 Categorias organizadas e recolhíveis */}
      {isCompact ? (
        <div className="space-y-1.5">
          {DALET_NAVIGATION_CATEGORIES.map((category) => {
            const hasActiveChild = category.items.some(
              (item) =>
                item.id === activeNavItemId ||
                (!activeNavItemId && item.targetModuleId === activeModuleId && activeModuleId !== 'inicio'),
            );

            return (
              <button
                key={category.id}
                type="button"
                onClick={() => handleCategoryRailClick(category)}
                title={category.title}
                aria-label={`Expandir categoria ${category.title}`}
                className={`w-full min-h-[40px] flex items-center justify-center rounded-md px-2 py-2 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)] ${
                  hasActiveChild
                    ? 'bg-[var(--dalet-olive-50)] border border-[var(--dalet-gold-300)] text-[var(--dalet-olive-900)]'
                    : 'text-[var(--dalet-ink-muted)] hover:bg-[var(--dalet-ivory)] hover:text-[var(--dalet-olive-950)]'
                }`}
              >
                <DaletIcon name={category.iconName} size={17} />
              </button>
            );
          })}
        </div>
      ) : (
        <div className="space-y-3">
          {DALET_NAVIGATION_CATEGORIES.map((category) => {
            const isExpanded = !!expandedCategories[category.id];
            const hasActiveChild = category.items.some(
              (item) =>
                item.id === activeNavItemId ||
                (!activeNavItemId && item.targetModuleId === activeModuleId && activeModuleId !== 'inicio'),
            );

            return (
              <section
                key={category.id}
                aria-labelledby={`${category.id}-trigger`}
                className="space-y-1"
              >
                <button
                  id={`${category.id}-trigger`}
                  type="button"
                  onClick={() => toggleCategory(category.id)}
                  aria-expanded={isExpanded}
                  aria-controls={`${category.id}-panel`}
                  className={`w-full min-h-[38px] flex items-center justify-between gap-2 rounded-md px-2.5 py-1.5 text-left transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)] ${
                    hasActiveChild
                      ? 'bg-[var(--dalet-ivory)] text-[var(--dalet-olive-950)]'
                      : 'text-[var(--dalet-ink-muted)] hover:bg-[var(--dalet-ivory)]/70 hover:text-[var(--dalet-olive-950)]'
                  }`}
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <span
                      className={`flex h-6 w-6 shrink-0 items-center justify-center rounded border ${
                        hasActiveChild || isExpanded
                          ? 'bg-[var(--dalet-surface)] border-[var(--dalet-gold-300)] text-[var(--dalet-gold-700)]'
                          : 'bg-[var(--dalet-ivory)] border-[var(--dalet-border)] text-[var(--dalet-olive-700)]'
                      }`}
                    >
                      <DaletIcon name={category.iconName} size={13} />
                    </span>
                    <span className="text-xs font-semibold tracking-[0.04em] truncate whitespace-nowrap">
                      {category.title}
                    </span>
                  </span>

                  <span className="flex items-center gap-1.5 shrink-0">
                    <span className="font-dalet-mono text-[11px] text-[var(--dalet-ink-subtle)]">
                      {category.items.length}
                    </span>
                    <DaletIcon
                      name={isExpanded ? 'chevron-down' : 'chevron-right'}
                      size={14}
                      className="text-[var(--dalet-ink-subtle)]"
                    />
                  </span>
                </button>

                {isExpanded && (
                  <div
                    id={`${category.id}-panel`}
                    className="pl-2.5 space-y-0.5 pt-0.5 pb-1"
                  >
                    {category.items.map((item) => {
                      const isItemActive = activeNavItemId
                        ? activeNavItemId === item.id
                        : activeModuleId !== 'inicio' && item.targetModuleId === activeModuleId;

                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => handleToolClick(item)}
                          aria-current={isItemActive ? 'page' : undefined}
                          className={`w-full min-h-[36px] flex items-center gap-2.5 rounded-md px-2.5 py-1.5 text-left text-[13px] transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)] ${
                            isItemActive
                              ? 'bg-[var(--dalet-olive-900)] text-[var(--dalet-ivory)] font-medium'
                              : 'text-[var(--dalet-ink-muted)] hover:bg-[var(--dalet-ivory)] hover:text-[var(--dalet-olive-950)]'
                          }`}
                        >
                          <DaletIcon
                            name={item.iconName}
                            size={15}
                            className={
                              isItemActive
                                ? 'text-[var(--dalet-gold-300)]'
                                : 'text-[var(--dalet-olive-700)]'
                            }
                          />
                          <span className="truncate whitespace-nowrap flex-1">
                            {item.label}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </section>
            );
          })}
        </div>
      )}

      {/* Rodapé discreto para utilitários da arquitetura visual */}
      <div className="pt-3 border-t border-[var(--dalet-border)] space-y-1">
        {!isCompact && (
          <p className="px-2.5 pb-1 text-[11px] font-medium tracking-[0.05em] text-[var(--dalet-ink-subtle)]">
            Sistema
          </p>
        )}

        <button
          type="button"
          onClick={() => handleUtilityClick('sistema-visual')}
          aria-current={activeModuleId === 'sistema-visual' ? 'page' : undefined}
          title={isCompact ? 'Sistema Visual' : undefined}
          className={`w-full min-h-[38px] flex items-center gap-2.5 rounded-md px-2.5 py-1.5 text-[13px] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)] ${
            isCompact ? 'justify-center px-2' : ''
          } ${
            activeModuleId === 'sistema-visual'
              ? 'bg-[var(--dalet-olive-900)] text-[var(--dalet-ivory)] font-medium'
              : 'text-[var(--dalet-ink-muted)] hover:bg-[var(--dalet-ivory)] hover:text-[var(--dalet-olive-950)]'
          }`}
        >
          <DaletIcon
            name="palette"
            size={15}
            className={
              activeModuleId === 'sistema-visual'
                ? 'text-[var(--dalet-gold-300)]'
                : 'text-[var(--dalet-olive-700)]'
            }
          />
          {!isCompact && <span className="truncate whitespace-nowrap">Sistema Visual</span>}
        </button>

        <button
          type="button"
          onClick={() => handleUtilityClick('biblioteca-modulos')}
          aria-current={activeModuleId === 'biblioteca-modulos' && !activeNavItemId ? 'page' : undefined}
          title={isCompact ? 'Módulos registrados' : undefined}
          className={`w-full min-h-[38px] flex items-center gap-2.5 rounded-md px-2.5 py-1.5 text-[13px] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)] ${
            isCompact ? 'justify-center px-2' : ''
          } ${
            activeModuleId === 'biblioteca-modulos' && !activeNavItemId
              ? 'bg-[var(--dalet-olive-900)] text-[var(--dalet-ivory)] font-medium'
              : 'text-[var(--dalet-ink-muted)] hover:bg-[var(--dalet-ivory)] hover:text-[var(--dalet-olive-950)]'
          }`}
        >
          <DaletIcon
            name="layers"
            size={15}
            className={
              activeModuleId === 'biblioteca-modulos' && !activeNavItemId
                ? 'text-[var(--dalet-gold-300)]'
                : 'text-[var(--dalet-olive-700)]'
            }
          />
          {!isCompact && <span className="truncate whitespace-nowrap">Módulos</span>}
        </button>
      </div>
    </nav>
  );

  return (
    <>
      {/* Desktop Collapsible Sidebar */}
      <aside
        aria-label="Menu lateral de navegação"
        className={`hidden lg:flex flex-col shrink-0 bg-[var(--dalet-surface)] border-r border-[var(--dalet-border)] transition-[width] duration-200 ${
          collapsed ? 'w-[76px]' : 'w-[280px]'
        }`}
      >
        <div
          className={`h-16 shrink-0 flex items-center border-b border-[var(--dalet-border)] px-4 ${
            collapsed ? 'justify-center' : 'justify-between gap-2'
          }`}
        >
          <DaletBrandMark compact={collapsed} size="sm" tone="olive" />

          {!collapsed && (
            <button
              type="button"
              onClick={onToggleCollapse}
              aria-label="Recolher menu de navegação"
              title="Recolher menu"
              className="inline-flex h-8 w-8 items-center justify-center rounded-md text-[var(--dalet-ink-subtle)] hover:bg-[var(--dalet-ivory)] hover:text-[var(--dalet-ink)] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
            >
              <DaletIcon name="chevron-left" size={16} />
            </button>
          )}
        </div>

        {renderNavigationBody(collapsed)}

        <div className="shrink-0 border-t border-[var(--dalet-border)] p-3">
          {collapsed ? (
            <button
              type="button"
              onClick={onToggleCollapse}
              aria-label="Expandir menu de navegação"
              title="Expandir menu"
              className="w-full min-h-[40px] flex items-center justify-center rounded-md text-[var(--dalet-ink-muted)] hover:bg-[var(--dalet-ivory)] hover:text-[var(--dalet-ink)] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
            >
              <DaletIcon name="chevron-right" size={16} />
            </button>
          ) : (
            <div className="px-2 py-1 flex items-center justify-between text-xs text-[var(--dalet-ink-subtle)]">
              <span>Navegação independente</span>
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

          <aside className="relative z-50 flex w-[296px] max-w-[86vw] flex-col bg-[var(--dalet-surface)] border-r border-[var(--dalet-border)] h-full">
            <div className="h-16 shrink-0 flex items-center justify-between gap-3 border-b border-[var(--dalet-border)] px-4">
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

            {renderNavigationBody(false)}

            <div className="shrink-0 border-t border-[var(--dalet-border)] px-5 py-3 text-xs text-[var(--dalet-ink-subtle)]">
              DALET ESTUDOS · Estudos Bíblicos
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
