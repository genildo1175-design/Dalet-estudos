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
import { DaletIcon } from '../ui/DaletIcons';
import { DaletBackArrow } from '../ui/DaletBackArrow';
import { MusicStatusButton } from './PlaybackStatusIcons';

interface WorkspaceHeaderProps {
  activeModule: DaletModuleDefinition;
  onOpenMobileMenu: () => void;
  onNavigateHome: (id: DaletModuleId) => void;
  /** Seta de retorno à página anterior, visível também na inicial (pedido de Genildo, 19 dez 2026 às 23:57). */
  onGoBack: (() => void) | null;
  onToggleSidebar?: () => void;
}

/**
 * Cabeçalho da casca única (20 dez 2026 às 16:18, pedido de
 * Genildo): a barra superior da tela inicial — paisagem de
 * amanhecer por trás de toda a barra, nome Dalet, título da
 * página e círculos de música/Aa/tema — vale em TODAS as
 * páginas que têm este cabeçalho (todas fora do Leitor, que tem
 * cabeçalho próprio com o mesmo fundo). Só visual: retorno,
 * menu, destinos, Aa, tema e música ficam onde e como estavam;
 * o miolo de cada página não muda.
 */
export function WorkspaceHeader({
  activeModule,
  onOpenMobileMenu,
  onNavigateHome,
  onGoBack,
  onToggleSidebar,
}: WorkspaceHeaderProps) {
  const [homeTheme, toggleHomeTheme] = useDaletHomeTheme();
  const { appearance } = useDaletAppearance();
  const [appearanceOpen, setAppearanceOpen] = useState(false);
  const nextTheme = getNextDaletTheme(homeTheme);

  return (
    <>
    {/* Barra superior com paisagem em todas as páginas: mesmo
        fundo em qualquer tema (a casca é o pedido expresso dele;
        o miolo e os painéis mantêm o tema/cor escolhidos). Os
        tokens dentro dela são remapeados pela classe
        dalet-topbar (dalet-theme.css) e a imagem mora na classe
        dalet-casca-topo (dalet-casca.css, sempre carregado). */}
    <header className="dalet-topbar sticky top-0 z-20 dalet-casca-topo h-[72px] lg:h-[92px] shrink-0 border-b px-3 sm:px-5 lg:px-6 flex items-center justify-between gap-2 transition-colors shadow-[0_2px_18px_rgba(10,35,18,0.28)]">
      <div className="flex items-center gap-2.5 lg:gap-4 min-w-0">
        {onGoBack && <DaletBackArrow onGoBack={onGoBack} dark />}
        {onToggleSidebar && (
          <button type="button" onClick={onToggleSidebar} aria-label="Recolher ou expandir menu lateral" className="hidden lg:inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-white transition-colors hover:bg-white/12 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8C476]">
            <DaletIcon name="menu" size={24} />
          </button>
        )}
        <button
          type="button"
          onClick={onOpenMobileMenu}
            aria-label="Abrir menu lateral"
            className="lg:hidden inline-flex h-10 w-10 shrink-0 items-center justify-center transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8C476] rounded-full text-white hover:bg-white/12"
          >
          <DaletIcon name="menu" size={18} />
        </button>

        {/* Somente o nome Dalet, como na tela inicial */}
        <button
          type="button"
          onClick={() => onNavigateHome('inicio')}
          aria-label="Ir para a página inicial DALET"
          className="inline-flex items-center rounded-md py-1 pr-1 text-left transition-opacity hover:opacity-85 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)] shrink-0"
        >
          <span className="font-dalet-display text-[1.7rem] font-semibold tracking-[0.01em] text-white">Dalet</span>
        </button>

        <div className="hidden md:flex items-center gap-3 min-w-0">
          <span aria-hidden="true" className="text-[#F2C94C] text-xl">
            /
          </span>
          <h1 className="font-dalet-display truncate text-[1.55rem] font-medium text-white">
            {activeModule.label}
          </h1>
        </div>
      </div>

      <div className="flex items-center gap-2.5 lg:gap-3.5 shrink-0">
        {/* Fora do Leitor a narração já parou; se a música continua,
            a nota mora aqui, só com sessão ativa, e
            o toque só mostra/esconde a barra (14 dez 2026). */}
        <MusicStatusButton
          iconSize={18}
          className="h-11 w-11 lg:h-[52px] lg:w-[52px] shrink-0 rounded-full border border-white/55 bg-black/15 text-white backdrop-blur-[2px] hover:bg-white/15 hover:text-white"
        />
        {/* Sem lupa de procurar tudo no topo de nenhuma página
            (decisão de Genildo, 14 dez 2026): a busca universal
            continua no campo grande da inicial, no Descobrir e na
            lupa própria do Leitor; lupas próprias de cada tela,
            como a do mapa, ficam. */}
        {/* Aa: tamanho e estilo da letra do aplicativo inteiro, fora
            do Leitor bíblico (14 dez 2026). O texto bíblico continua
            no Aa próprio do Leitor. */}
        <button
          type="button"
          onClick={() => setAppearanceOpen(true)}
          aria-label={`Tamanho da letra do aplicativo: ${appearance.fontScalePercent}%. Ajustar`}
          title={`Letra do aplicativo: ${appearance.fontScalePercent}% · tocar para ajustar`}
          className="h-11 min-w-11 lg:h-[52px] lg:min-w-[52px] px-2 rounded-full border flex items-center justify-center shrink-0 font-semibold transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8C476] border-white/55 bg-black/15 text-lg text-white backdrop-blur-[2px] hover:bg-white/15"
        >
          Aa
        </button>

        {/* Botão circular de alternância de tema no extremo direito */}
        <button
          type="button"
          onClick={toggleHomeTheme}
          aria-label={`Tema atual: ${DALET_THEME_LABELS[homeTheme]}. Ativar tema ${DALET_THEME_LABELS[nextTheme]}`}
          title={`Tema: ${DALET_THEME_LABELS[homeTheme]} · tocar para ${DALET_THEME_LABELS[nextTheme]}`}
          className="h-11 w-11 lg:h-[52px] lg:w-[52px] rounded-full border flex items-center justify-center shrink-0 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8C476] border-white/55 bg-black/15 text-white backdrop-blur-[2px] hover:bg-white/15"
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
