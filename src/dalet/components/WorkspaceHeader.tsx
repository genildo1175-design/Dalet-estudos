import { Moon, Sun } from 'lucide-react';
import { useDaletHomeTheme } from '../services/homeTheme';
import type { DaletModuleDefinition, DaletModuleId } from '../types/navigation';
import { DaletBrandMark } from '../ui/DaletBrandMark';
import { DaletButton } from '../ui/DaletButton';
import { DaletIcon } from '../ui/DaletIcons';

interface WorkspaceHeaderProps {
  activeModule: DaletModuleDefinition;
  contextPanelOpen: boolean;
  onToggleContextPanel: () => void;
  onOpenMobileMenu: () => void;
  onNavigateHome: (id: DaletModuleId) => void;
  onOpenDiscover: () => void;
}

/**
 * Cabeçalho profissional com logotipo DALET (símbolo ד + nome DALET),
 * trilha contextual da seção ativa, alternador do painel direito e botão circular de tema.
 */
export function WorkspaceHeader({
  activeModule,
  contextPanelOpen,
  onToggleContextPanel,
  onOpenMobileMenu,
  onNavigateHome,
  onOpenDiscover,
}: WorkspaceHeaderProps) {
  const [homeTheme, toggleHomeTheme] = useDaletHomeTheme();
  const isHomeDark = homeTheme === 'dark';

  return (
    <header
      className={`sticky top-0 z-20 h-16 shrink-0 backdrop-blur-sm border-b px-3 sm:px-6 lg:px-8 flex items-center justify-between gap-2 transition-colors ${
        isHomeDark
          ? 'bg-[#1D221F]/95 border-[#36403A] text-[#F3F0E8]'
          : 'bg-[var(--dalet-surface)]/95 border-[var(--dalet-border)] text-[var(--dalet-ink)]'
      }`}
    >
      <div className="flex items-center gap-3 min-w-0">
        {activeModule.id === 'inicio' && (
          <button
            type="button"
            onClick={onOpenMobileMenu}
            aria-label="Abrir menu lateral"
            className={`lg:hidden inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-md border transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)] ${
              isHomeDark
                ? 'border-[#36403A] bg-[#242A27] text-[#F3F0E8] hover:border-[#D5AA4A]'
                : 'border-[var(--dalet-border)] bg-[var(--dalet-ivory)] text-[var(--dalet-olive-900)] hover:border-[var(--dalet-olive-700)]'
            }`}
          >
            <DaletIcon name="menu" size={18} />
          </button>
        )}

        {/* Símbolo DALET à esquerda + somente o nome DALET */}
        <button
          type="button"
          onClick={() => onNavigateHome('inicio')}
          aria-label="Ir para a página inicial DALET"
          className="inline-flex items-center rounded-md py-1 pr-1 text-left transition-opacity hover:opacity-85 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)] shrink-0"
        >
          <DaletBrandMark
            size="sm"
            tone={isHomeDark ? 'ivory' : 'olive'}
            showBrandSuffix={false}
          />
        </button>

        <div className="hidden md:flex items-center gap-2.5 min-w-0 pl-1">
          <span
            aria-hidden="true"
            className={isHomeDark ? 'text-[#D5AA4A]' : 'text-[var(--dalet-gold-600)]'}
          >
            /
          </span>
          <h1
            className={`font-dalet-display text-xl font-semibold truncate ${
              isHomeDark ? 'text-[#F3F0E8]' : 'text-[var(--dalet-olive-950)]'
            }`}
          >
            {activeModule.label}
          </h1>
        </div>
      </div>

      <div className="flex items-center gap-2.5 shrink-0">
        <button
          type="button"
          onClick={onOpenDiscover}
          aria-label="Abrir busca e Descobrir"
          title="Buscar na Bíblia e no acervo"
          aria-current={activeModule.id === 'descobrir' ? 'page' : undefined}
          className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)] ${
            activeModule.id === 'descobrir'
              ? 'border-[var(--dalet-olive-900)] bg-[var(--dalet-olive-900)] text-white'
              : isHomeDark
                ? 'border-[#36403A] bg-[#242A27] text-[#F3F0E8] hover:border-[#D5AA4A]'
                : 'border-[var(--dalet-border)] bg-[var(--dalet-ivory)] text-[var(--dalet-olive-900)] hover:border-[var(--dalet-gold-600)]'
          }`}
        >
          <DaletIcon name="search" size={18} />
        </button>

        {activeModule.supportsContextPanel && (
          <DaletButton
            variant={contextPanelOpen ? 'subtle' : 'secondary'}
            size="sm"
            aria-expanded={contextPanelOpen}
            aria-label={contextPanelOpen ? 'Ocultar painel contextual' : 'Abrir painel contextual'}
            className={
              isHomeDark
                ? '!bg-[#242A27] !border-[#36403A] !text-[#F3F0E8] hover:!border-[#D5AA4A]'
                : ''
            }
            leadingIcon={
              <DaletIcon
                name={contextPanelOpen ? 'panel-close' : 'panel-open'}
                size={16}
                className={
                  contextPanelOpen
                    ? isHomeDark
                      ? 'text-[#D5AA4A]'
                      : 'text-[var(--dalet-gold-700)]'
                    : ''
                }
              />
            }
            onClick={onToggleContextPanel}
          >
            <span className="hidden sm:inline">
              {contextPanelOpen ? 'Ocultar painel' : 'Painel contextual'}
            </span>
          </DaletButton>
        )}

        {/* Botão circular de alternância de tema no extremo direito */}
        <button
          type="button"
          onClick={toggleHomeTheme}
          aria-label={homeTheme === 'light' ? 'Ativar tema escuro' : 'Ativar tema claro'}
          title={homeTheme === 'light' ? 'Ativar tema escuro' : 'Ativar tema claro'}
          className={`h-9 w-9 rounded-full border flex items-center justify-center shrink-0 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)] ${
            isHomeDark
              ? 'border-[#36403A] bg-[#242A27] text-[#D5AA4A] hover:border-[#D5AA4A]'
              : 'border-[var(--dalet-border)] bg-[var(--dalet-ivory)] text-[var(--dalet-olive-900)] hover:border-[var(--dalet-gold-600)]'
          }`}
        >
          {homeTheme === 'light' ? <Moon size={16} /> : <Sun size={16} />}
        </button>
      </div>
    </header>
  );
}
