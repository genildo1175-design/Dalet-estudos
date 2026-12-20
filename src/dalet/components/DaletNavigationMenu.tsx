import { useEffect, useState } from 'react';
import {
  DALET_NAVIGATION_CATEGORIES,
  type DaletNavCategory,
  type DaletNavToolItem,
} from '../navigation/navigationMenuData';
import { categoriasMenuDoModo, useModoApp } from '../core/modoApp';
import { DALET_MODULES } from '../core/modulesRegistry';
import type { DaletModuleId } from '../types/navigation';
import { ModoAppButton } from './ModoAppButton';
import { DaletBrandMark } from '../ui/DaletBrandMark';
import { DaletSymbol } from '../ui/DaletSymbol';
import { DaletIcon } from '../ui/DaletIcons';
import { DaletBottomSheet } from '../ui/DaletBottomSheet';
import bibliaAmanhecer from '../../assets/images/inicio-biblia-amanhecer-v2.webp';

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
  /**
   * Na versão web do Leitor, o menu lateral é o do próprio Leitor
   * (livros/capítulos ao lado do texto); o menu global some só no
   * desktop dessa tela. No celular nada muda (bottom sheet).
   */
  desktopHidden?: boolean;
  /** Novo visual verde só servindo a tela inicial (19 dez 2026). */
  visualInicio?: boolean;
}

/**
 * Menu de navegação independente e recolhível do DALET ESTUDOS.
 * Organiza todas as ferramentas em 6 categorias acadêmicas com recolhimento
 * individual por seção, modo compacto em desktop e gaveta responsiva em tablet/celular.
 *
 * Duas caras desde o lote 2 do Modo Simples: as categorias leem a
 * declaração `modos` de cada módulo (core/modoApp.ts) — no simples o
 * menu fica curto (Bíblia, Descobrir/Assistente, Biblioteca, Minha
 * Biblioteca) com o botão "Modo Estudo" bem visível; no estudo é o
 * menu completo de sempre, com a volta ao simples. Atlas segue só
 * no Estudo neste lote, decisão de Genildo pode mudar depois.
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
  desktopHidden = false,
  visualInicio = false,
}: DaletNavigationMenuProps) {
  const { modo } = useModoApp();
  const categorias = categoriasMenuDoModo(
    DALET_NAVIGATION_CATEGORIES,
    DALET_MODULES,
    modo,
  );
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

  // Na lateral da inicial, rótulos e ícones seguem a imagem
  // aprovada (19 dez 2026 às 23:46): "Ler a Bíblia", estrela no
  // Hebraico, Σ no Grego, א nos Idiomas Originais. Fora da
  // inicial, nada muda.
  const rotuloItem = (item: DaletNavToolItem) =>
    visualInicio && item.id === 'nav-leitor-biblico' ? 'Ler a Bíblia' : item.label;
  const iconeItem = (item: DaletNavToolItem) => {
    if (!visualInicio) return item.iconName;
    if (item.id === 'nav-hebraico') return 'star' as const;
    if (item.id === 'nav-dicionario-strong') return 'book' as const;
    if (item.id === 'nav-lexico-hebraico') return 'notes' as const;
    return item.iconName;
  };

  const renderNavigationBody = (isCompact: boolean) => (
    <nav
      aria-label="Menu de navegação DALET ESTUDOS"
      className={`flex-1 overflow-y-auto ${isCompact ? 'px-2' : 'px-3'} ${visualInicio ? 'py-2.5 space-y-1' : 'py-4 space-y-4'}`}
    >
      {/* Acesso principal à página inicial */}
      <div>
        <button
          type="button"
          onClick={handleHomeClick}
          aria-current={isHomeActive ? 'page' : undefined}
          title={isCompact ? 'Início' : undefined}
          className={`w-full flex items-center gap-3 transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8C476] ${
            visualInicio
              ? 'min-h-[44px] rounded-full px-3.5 py-2 text-[13.5px]'
              : 'min-h-[40px] rounded-md px-3 py-2 text-sm'
          } ${isCompact ? 'justify-center px-2' : ''} ${
            isHomeActive
              ? visualInicio
                ? 'bg-[linear-gradient(90deg,#7DB83E,#57A639_55%,#458A2B)] text-white font-semibold shadow-[0_6px_18px_rgba(0,0,0,0.28)]'
                : 'bg-[var(--dalet-olive-900)] text-[var(--dalet-ivory)] font-medium'
              : visualInicio
                ? 'text-white/92 hover:bg-white/10 hover:text-white'
                : 'text-[var(--dalet-ink)] hover:bg-[var(--dalet-ivory)] hover:text-[var(--dalet-olive-950)]'
          }`}
        >
          <DaletIcon
            name="home"
            size={visualInicio ? 19 : 17}
            className={visualInicio ? 'text-white' : isHomeActive ? 'text-[var(--dalet-gold-300)]' : 'text-[var(--dalet-olive-800)]'}
          />
          {!isCompact && <span className="truncate whitespace-nowrap">Página Inicial</span>}
        </button>
      </div>

      {/* Troca Simples × Modo Estudo: na inicial ela já mora no
          centro da tela, então a lateral verde não duplica. */}
      {!visualInicio && (
        <>
          <div>
            <ModoAppButton
              variante="menu"
              compacto={isCompact}
              onDepoisTrocar={onCloseMobile}
            />
          </div>
          <div className="h-px bg-[var(--dalet-border)]" aria-hidden="true" />
        </>
      )}

      {/* Categorias do modo atual, organizadas e recolhíveis */}
      {isCompact ? (
        <div className="space-y-1.5">
          {categorias.map((category) => {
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
                className={`w-full min-h-[44px] flex items-center justify-center px-2 py-2 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8C476] ${
                  visualInicio ? 'rounded-full' : 'rounded-md'
                } ${
                  visualInicio
                    ? hasActiveChild
                      ? 'bg-white/16 border border-[#E8C476]/70 text-white'
                      : 'text-[#E8C476] hover:bg-white/12 hover:text-white'
                    : hasActiveChild
                      ? 'bg-[var(--dalet-olive-50)] border border-[var(--dalet-gold-300)] text-[var(--dalet-olive-900)]'
                      : 'text-[var(--dalet-ink-muted)] hover:bg-[var(--dalet-ivory)] hover:text-[var(--dalet-olive-950)]'
                }`}
              >
                <DaletIcon name={category.iconName} size={visualInicio ? 20 : 17} />
              </button>
            );
          })}
        </div>
      ) : (
        <div className={visualInicio ? 'space-y-0.5' : 'space-y-3'}>
          {categorias.map((category) => {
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
                  className={`w-full flex items-center justify-between gap-2 text-left transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8C476] ${
                    visualInicio
                      ? 'min-h-[42px] rounded-full px-3 py-1.5'
                      : 'min-h-[38px] rounded-md px-2.5 py-1.5'
                  } ${
                    visualInicio
                      ? hasActiveChild
                        ? 'bg-white/12 text-white'
                        : 'text-white hover:bg-white/8'
                      : hasActiveChild
                        ? 'bg-[var(--dalet-ivory)] text-[var(--dalet-olive-950)]'
                        : 'text-[var(--dalet-ink-muted)] hover:bg-[var(--dalet-ivory)]/70 hover:text-[var(--dalet-olive-950)]'
                  }`}
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <span
                      className={`flex shrink-0 items-center justify-center ${
                        visualInicio
                          ? 'h-6 w-6 text-[#E8C476]'
                          : `h-6 w-6 rounded border ${
                              hasActiveChild || isExpanded
                                ? 'bg-[var(--dalet-surface)] border-[var(--dalet-gold-300)] text-[var(--dalet-gold-700)]'
                                : 'bg-[var(--dalet-ivory)] border-[var(--dalet-border)] text-[var(--dalet-olive-700)]'
                            }`
                      }`}
                    >
                      {visualInicio && category.id === 'cat-idiomas' ? (
                        <span aria-hidden="true" className="font-dalet-display text-[1.1rem] font-semibold leading-none">א</span>
                      ) : (
                        <DaletIcon name={category.iconName} size={visualInicio ? 18 : 13} />
                      )}
                    </span>
                    <span className={`truncate whitespace-nowrap ${visualInicio ? 'text-[13.5px] font-semibold tracking-normal' : 'text-xs font-semibold tracking-[0.04em]'}`}>
                      {category.title}
                    </span>
                  </span>

                  <span className="flex items-center gap-1.5 shrink-0">
                    {!visualInicio && (
                      <span className="font-dalet-mono text-[11px] text-[var(--dalet-ink-subtle)]">
                        {category.items.length}
                      </span>
                    )}
                    <DaletIcon
                      name={isExpanded ? 'chevron-down' : 'chevron-right'}
                      size={14}
                      className={visualInicio ? 'text-white/70' : 'text-[var(--dalet-ink-subtle)]'}
                    />
                  </span>
                </button>

                {isExpanded && (
                  <div
                    id={`${category.id}-panel`}
                    className={visualInicio ? 'space-y-0.5 pb-1' : 'pl-2.5 space-y-0.5 pt-0.5 pb-1'}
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
                          className={`w-full flex items-center gap-2.5 text-left transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8C476] ${
                            visualInicio
                              ? 'min-h-[40px] rounded-full px-3 py-1.5 text-[13px]'
                              : 'min-h-[36px] rounded-md px-2.5 py-1.5 text-[13px]'
                          } ${
                            isItemActive
                              ? visualInicio
                                ? 'bg-[linear-gradient(90deg,#699A30,#4F7F29_55%,#3E6B25)] text-white font-semibold'
                                : 'bg-[var(--dalet-olive-900)] text-[var(--dalet-ivory)] font-medium'
                              : visualInicio
                                ? 'text-white/88 hover:bg-white/10 hover:text-white'
                                : 'text-[var(--dalet-ink-muted)] hover:bg-[var(--dalet-ivory)] hover:text-[var(--dalet-olive-950)]'
                          }`}
                        >
                          {visualInicio && item.id === 'nav-grego' ? (
                            <span aria-hidden="true" className="w-[16px] shrink-0 text-center font-dalet-display text-[1rem] font-semibold leading-none text-[#E8C476]">Σ</span>
                          ) : (
                          <DaletIcon
                            name={iconeItem(item)}
                            size={visualInicio ? 16 : 15}
                            className={
                              visualInicio
                                ? isItemActive ? 'text-white' : 'text-[#E8C476]'
                                : isItemActive
                                  ? 'text-[var(--dalet-gold-300)]'
                                  : 'text-[var(--dalet-olive-700)]'
                            }
                          />
                          )}
                          <span className={visualInicio ? 'flex-1 leading-snug' : 'truncate whitespace-nowrap flex-1'}>
                            {rotuloItem(item)}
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

      {/* Rodapé discreto para utilitários; "Todas as ferramentas" é
          módulo só-estudo e some no simples junto do avançado. */}
      {modo === 'estudo' && (
      <div className={`pt-3 space-y-1 ${visualInicio ? '' : 'border-t border-[var(--dalet-border)]'}`}>
        {!isCompact && (
          <p className={`px-2.5 pb-1 text-[11px] font-medium tracking-[0.05em] ${visualInicio ? 'text-white/60' : 'text-[var(--dalet-ink-subtle)]'}`}>
            Mais
          </p>
        )}


        <button
          type="button"
          onClick={() => handleUtilityClick('biblioteca-modulos')}
          aria-current={activeModuleId === 'biblioteca-modulos' && !activeNavItemId ? 'page' : undefined}
          title={isCompact ? 'Todas as ferramentas' : undefined}
          className={`w-full min-h-[44px] flex items-center gap-2.5 ${visualInicio ? 'rounded-full' : 'rounded-md'} px-2.5 py-1.5 text-[12.5px] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8C476] ${
            isCompact ? 'justify-center px-2' : ''
          } ${
            activeModuleId === 'biblioteca-modulos' && !activeNavItemId
              ? visualInicio
                ? 'bg-[linear-gradient(90deg,#7DB83E,#57A639_55%,#458A2B)] text-white font-semibold'
                : 'bg-[var(--dalet-olive-900)] text-[var(--dalet-ivory)] font-medium'
              : visualInicio
                ? 'text-white/88 hover:bg-white/10 hover:text-white'
                : 'text-[var(--dalet-ink-muted)] hover:bg-[var(--dalet-ivory)] hover:text-[var(--dalet-olive-950)]'
          }`}
        >
          <DaletIcon
            name="layers"
            size={visualInicio ? 18 : 15}
            className={
              visualInicio
                ? activeModuleId === 'biblioteca-modulos' && !activeNavItemId
                  ? 'text-white'
                  : 'text-[#E8C476]'
                : activeModuleId === 'biblioteca-modulos' && !activeNavItemId
                  ? 'text-[var(--dalet-gold-300)]'
                  : 'text-[var(--dalet-olive-700)]'
            }
          />
          {!isCompact && <span className="truncate whitespace-nowrap">Todas as ferramentas</span>}
        </button>
      </div>
      )}
    </nav>
  );


  /* Cartão da Bíblia no rodapé da lateral, como na referência de
     Gênesis 1 (19 dez 2026 às 23:23): Bíblia aberta ao amanhecer,
     imagem viva, bordas arredondadas e a frase sobre véu leve.
     Recolhida, a lateral mostra só símbolo e ícones, sem cartão. */
  const cartaoBiblia = (
    <div className="dalet-sidebar-biblia relative h-[112px] shrink-0 shadow-[0_10px_28px_rgba(0,0,0,0.35)]">
      <img
        src={bibliaAmanhecer}
        alt=""
        aria-hidden="true"
        loading="lazy"
        decoding="async"
        className="absolute inset-0 h-full w-full object-cover object-[center_78%]"
      />
      <span
        aria-hidden="true"
        className="absolute inset-0"
        style={{ background: 'linear-gradient(180deg, rgba(8,28,10,0.68) 0%, rgba(8,28,10,0.34) 52%, rgba(8,28,10,0) 78%)' }}
      />
      <p className="font-dalet-display absolute inset-x-3 top-2.5 text-center text-[1rem] font-semibold leading-snug text-white [text-shadow:0_1px_12px_rgba(6,24,8,0.95),0_0_28px_rgba(6,24,8,0.65)]">
        Conheça a Palavra de Deus em profundidade
      </p>
    </div>
  );

  return (
    <>
      {/* Desktop Collapsible Sidebar */}
      <aside
        aria-label="Menu lateral de navegação"
        className={
          desktopHidden
            ? 'hidden'
            : `hidden lg:flex flex-col shrink-0 border-r transition-[width] duration-200 ${
                visualInicio
                  ? 'dalet-sidebar-inicio relative border-[#0E240B] text-white'
                  : 'bg-[var(--dalet-surface)] border-[var(--dalet-border)]'
              } ${collapsed ? 'w-[64px]' : visualInicio ? 'w-[224px]' : 'w-[280px]'}`
        }
      >
        <div
          className={`shrink-0 flex items-center px-4 ${
            visualInicio
              ? collapsed
                ? 'h-[72px] justify-center border-b border-white/15'
                : 'flex-col justify-center gap-0.5 py-3 text-center'
              : `h-16 border-b border-[var(--dalet-border)] ${
                  collapsed ? 'justify-center' : 'justify-between gap-2'
                }`
          }`}
        >
          {visualInicio ? (
            collapsed ? (
              <DaletSymbol size="lg" tone="ivory" framed={false} width={30} height={30} aria-hidden="true" />
            ) : (
              <>
                <DaletSymbol size="xl" tone="ivory" framed={false} width={60} height={60} aria-hidden="true" />
                <span className="font-dalet-display text-[1.9rem] leading-none font-semibold text-white">Dalet</span>
                <span className="mt-0.5 text-[0.72rem] font-bold tracking-[0.34em] text-[#E8C476]">ESTUDOS</span>
              </>
            )
          ) : (
            <DaletBrandMark compact={collapsed} size="sm" tone="olive" />
          )}

          {!collapsed && !visualInicio && (
            <button
              type="button"
              onClick={onToggleCollapse}
              aria-label="Recolher menu de navegação"
              title="Recolher menu"
              className={`inline-flex h-8 w-8 items-center justify-center rounded-full transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8C476] ${visualInicio ? 'absolute right-3 top-3 text-white/75 hover:bg-white/10 hover:text-white' : 'rounded-md text-[var(--dalet-ink-subtle)] hover:bg-[var(--dalet-ivory)] hover:text-[var(--dalet-ink)]'}`}
            >
              <DaletIcon name="chevron-left" size={16} />
            </button>
          )}
        </div>

        {renderNavigationBody(collapsed)}

        <div className={`shrink-0 p-3 ${visualInicio ? '' : 'border-t border-[var(--dalet-border)]'}`}>
          {collapsed ? (
            <button
              type="button"
              onClick={onToggleCollapse}
              aria-label="Expandir menu de navegação"
              title="Expandir menu"
              className={`w-full min-h-[44px] flex items-center justify-center transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8C476] ${
                visualInicio
                  ? 'rounded-full text-white hover:bg-white/12'
                  : 'rounded-md text-[var(--dalet-ink-muted)] hover:bg-[var(--dalet-ivory)] hover:text-[var(--dalet-ink)]'
              }`}
            >
              <DaletIcon name="chevron-right" size={visualInicio ? 20 : 16} />
            </button>
          ) : visualInicio ? (
            <>
              <div className="flex items-center justify-between border-t border-white/18 px-1.5 py-2.5 text-[11.5px] text-white/85">
                <span>Navegação independente</span>
                <DaletIcon name="chevron-down" size={15} className="text-white/70" />
              </div>
              {cartaoBiblia}
            </>
          ) : (
            <div className="px-2 py-1 flex items-center justify-between text-xs text-[var(--dalet-ink-subtle)]">
              <span>Navegação independente</span>
              <span className="font-dalet-mono text-[11px] text-[var(--dalet-gold-700)]">ד</span>
            </div>
          )}
        </div>
      </aside>

      {/* Celular/tablet: menu sobe de baixo para cima, nunca de lado */}
      <DaletBottomSheet
        isOpen={mobileOpen}
        onClose={onCloseMobile}
        title="Menu"
        subtitle={
          modo === 'simples'
            ? 'Leitura, biblioteca e anotações'
            : 'Todas as ferramentas do Dalet Estudos'
        }
        ariaLabel="Menu de navegação"
        size="md"
        defaultExpanded
        contentClassName="p-0"
      >
        <div className={`flex flex-col ${visualInicio ? 'dalet-sidebar-inicio text-white' : ''}`}>
          {renderNavigationBody(false)}
          {visualInicio && (
            <div className="shrink-0 px-3 pb-3">
              <div className="flex items-center justify-between border-t border-white/18 px-1.5 py-2.5 text-[11.5px] text-white/85">
                <span>Navegação independente</span>
                <DaletIcon name="chevron-down" size={15} className="text-white/70" />
              </div>
              {cartaoBiblia}
            </div>
          )}
          <div className={`shrink-0 border-t px-5 py-3 text-xs ${visualInicio ? 'border-white/15 text-white/65' : 'border-[var(--dalet-border)] text-[var(--dalet-ink-subtle)]'}`}>
            DALET ESTUDOS · Estudos Bíblicos
          </div>
        </div>
      </DaletBottomSheet>
    </>
  );
}
