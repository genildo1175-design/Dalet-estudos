import { useState } from 'react';
import { Moon, ScrollText, Sun } from 'lucide-react';
import {
  DALET_THEME_LABELS,
  getNextDaletTheme,
  useDaletHomeTheme,
} from '../services/homeTheme';
import { useDaletAppearance } from '../services/appAppearance';
import { AppearanceSheet } from './AppearanceSheet';
import type { DaletModuleDefinition, DaletModuleId } from '../types/navigation';
import { DaletBrandMark } from '../ui/DaletBrandMark';
import { DaletIcon } from '../ui/DaletIcons';
import { DaletBackArrow } from '../ui/DaletBackArrow';
import { MusicStatusButton } from './PlaybackStatusIcons';

interface WorkspaceHeaderProps {
  activeModule: DaletModuleDefinition;
  onOpenMobileMenu: () => void;
  onNavigateHome: (id: DaletModuleId) => void;
  onOpenDiscover: () => void;
  /** Seta de retorno à página anterior; null na inicial. */
  onGoBack: (() => void) | null;
}

/**
 * Cabeçalho profissional com logotipo DALET (símbolo ד + nome DALET),
 * trilha da seção ativa e botão circular de tema.
 */
export function WorkspaceHeader({
  activeModule,
  onOpenMobileMenu,
  onNavigateHome,
  onOpenDiscover,
  onGoBack,
}: WorkspaceHeaderProps) {
  const [homeTheme, toggleHomeTheme] = useDaletHomeTheme();
  const { appearance } = useDaletAppearance();
  const [appearanceOpen, setAppearanceOpen] = useState(false);
  const isHomeDark = homeTheme === 'dark' || homeTheme === 'black';
  const nextTheme = getNextDaletTheme(homeTheme);

  return (
    <>
    <header
      className={`sticky top-0 z-20 h-16 shrink-0 backdrop-blur-sm border-b px-3 sm:px-6 lg:px-8 flex items-center justify-between gap-2 transition-colors ${
        isHomeDark
          ? 'bg-[#1D221F]/95 border-[#36403A] text-[#F3F0E8]'
          : 'bg-[var(--dalet-surface)]/95 border-[var(--dalet-border)] text-[var(--dalet-ink)]'
      }`}
    >
      <div className="flex items-center gap-2 min-w-0">
        {onGoBack && <DaletBackArrow onGoBack={onGoBack} dark={isHomeDark} />}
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
        {/* Fora do Leitor a narração já parou; se a música continua,
            a nota mora aqui, antes da busca, só com sessão ativa, e
            o toque só mostra/esconde a barra (14 dez 2026). */}
        <MusicStatusButton
          iconSize={18}
          className={`h-11 w-11 lg:h-10 lg:w-10 shrink-0 border ${
            isHomeDark ? 'border-[#36403A]' : 'border-[var(--dalet-border)]'
          }`}
        />
        {/* Na tela inicial não há lupa no topo (decisão de Genildo,
            14 dez 2026): a busca da home é o campo grande da página,
            e a lupa continua nas outras páginas e no Leitor. */}
        {activeModule.id !== 'inicio' && (
        <button
          type="button"
          onClick={onOpenDiscover}
          aria-label="Abrir busca universal"
          title="Buscar em todo o Dalet"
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
        )}

        {/* Aa: tamanho e estilo da letra do aplicativo inteiro, fora
            do Leitor bíblico (14 dez 2026). O texto bíblico continua
            no Aa próprio do Leitor. */}
        <button
          type="button"
          onClick={() => setAppearanceOpen(true)}
          aria-label={`Tamanho da letra do aplicativo: ${appearance.fontScalePercent}%. Ajustar`}
          title={`Letra do aplicativo: ${appearance.fontScalePercent}% · tocar para ajustar`}
          className={`h-10 min-w-10 px-1.5 rounded-full border flex items-center justify-center shrink-0 text-sm font-semibold transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)] ${
            isHomeDark
              ? 'border-[#36403A] bg-[#242A27] text-[#F3F0E8] hover:border-[#D5AA4A]'
              : 'border-[var(--dalet-border)] bg-[var(--dalet-ivory)] text-[var(--dalet-olive-900)] hover:border-[var(--dalet-gold-600)]'
          }`}
        >
          Aa
        </button>

        {/* Botão circular de alternância de tema no extremo direito */}
        <button
          type="button"
          onClick={toggleHomeTheme}
          aria-label={`Tema atual: ${DALET_THEME_LABELS[homeTheme]}. Ativar tema ${DALET_THEME_LABELS[nextTheme]}`}
          title={`Tema: ${DALET_THEME_LABELS[homeTheme]} · tocar para ${DALET_THEME_LABELS[nextTheme]}`}
          className={`h-9 w-9 rounded-full border flex items-center justify-center shrink-0 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)] ${
            isHomeDark
              ? 'border-[#36403A] bg-[#242A27] text-[#D5AA4A] hover:border-[#D5AA4A]'
              : 'border-[var(--dalet-border)] bg-[var(--dalet-ivory)] text-[var(--dalet-olive-900)] hover:border-[var(--dalet-gold-600)]'
          }`}
        >
          {nextTheme === 'linen' ? (
            <ScrollText size={16} />
          ) : nextTheme === 'dark' || nextTheme === 'black' ? (
            <Moon size={16} />
          ) : (
            <Sun size={16} />
          )}
        </button>
      </div>
    </header>
    <AppearanceSheet
      isOpen={appearanceOpen}
      onClose={() => setAppearanceOpen(false)}
    />
    </>
  );
}
