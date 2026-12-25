import {
  abasInferioresDoModo,
  useModoApp,
  type AbaInferiorId,
} from '../core/modoApp';
import { useDaletHomeTheme } from '../services/homeTheme';
import type { DaletModuleId } from '../types/navigation';
import { DaletIcon, type DaletIconName } from '../ui/DaletIcons';

/** Ids e modos das abas moram no contrato do core (core/modoApp.ts). */
export type DaletBottomTabId = AbaInferiorId;

interface DaletBottomNavProps {
  activeModuleId: DaletModuleId;
  activeTabOverride?: 'eu' | null;
  onSelectHome: () => void;
  onSelectTab: (tab: Exclude<DaletBottomTabId, 'inicio'>) => void;
}

function resolveActiveTab(
  activeModuleId: DaletModuleId,
  activeTabOverride?: 'eu' | null,
): DaletBottomTabId | null {
  if (activeModuleId === 'inicio' && activeTabOverride === 'eu') return 'eu';
  if (activeModuleId === 'inicio') return 'inicio';
  if (activeModuleId === 'leitura-biblica') return 'biblia';
  if (activeModuleId === 'biblioteca-biblica') return 'biblioteca';
  if (
    activeModuleId === 'laboratorio-idiomas' ||
    activeModuleId === 'hebraico-biblico' ||
    activeModuleId === 'grego-biblico'
  ) {
    return 'curso';
  }
  if (activeModuleId === 'notas-estudo') return 'esbocos';
  if (
    activeModuleId === 'centro-estudos' ||
    activeModuleId === 'laboratorio-exegese' ||
    activeModuleId === 'exegese' ||
    activeModuleId === 'laboratorio-hermeneutica'
  ) {
    return 'estudos';
  }
  return null;
}

/**
 * Ícones pelo destino real de cada aba (decisão de Genildo, 14 dez 2026:
 * símbolos em vez de nomes na barra inferior do celular):
 * Início = casinha; Bíblia = livro aberto (Leitor); Curso = idiomas
 * (Laboratório de Idiomas, hebraico/grego); Esboços = caderno com lápis
 * (Caderno de Estudos, anotações pessoais); Estudos = bússola
 * (Laboratório de Exegese, mesmo ícone do menu); Eu = pessoa
 * (minha atividade). Sem lupa: ela saiu do topo e confundiria.
 */
const BOTTOM_TABS: Record<
  DaletBottomTabId,
  { label: string; labelSimples?: string; icon: DaletIconName }
> = {
  inicio: { label: 'Início', icon: 'home' },
  biblia: { label: 'Bíblia', icon: 'book' },
  biblioteca: { label: 'Biblioteca', icon: 'library' },
  curso: { label: 'Curso', icon: 'lexicon' },
  esbocos: { label: 'Anotações', icon: 'notebook' },
  estudos: { label: 'Estudos', icon: 'compass' },
  eu: { label: 'Eu', icon: 'user' },
};

/**
 * Barra de navegação inferior do celular e tablet (< lg): ícones
 * em áreas de toque iguais, sem nome visível (o nome fica no
 * aria-label/title). Aba ativa com círculo roxo preenchido, como a
 * casinha era, para o estado não depender só da cor do traço.
 */
export function DaletBottomNav({
  activeModuleId,
  activeTabOverride = null,
  onSelectHome,
  onSelectTab,
}: DaletBottomNavProps) {
  const { modo } = useModoApp();
  const abas = abasInferioresDoModo(modo);
  const [homeTheme] = useDaletHomeTheme();
  const isDark = homeTheme === 'dark' || homeTheme === 'black';
  const isLinen = homeTheme === 'linen';
  const activeTab = resolveActiveTab(activeModuleId, activeTabOverride);

  return (
    <nav
      aria-label="Navegação inferior DALET ESTUDOS"
      className={`lg:hidden fixed bottom-0 left-0 right-0 z-30 border-t transition-colors ${
        isDark
          ? 'bg-[#1D221F] border-[#36403A] shadow-[0_-4px_18px_rgba(0,0,0,0.35)]'
          : isLinen
            ? 'bg-[#FFF9EC] border-[#E2D2B4] shadow-[0_-4px_18px_rgba(62,44,24,0.08)]'
            : 'bg-white border-[#DFD9C9] shadow-[0_-4px_18px_rgba(20,26,22,0.06)]'
      }`}
    >
      <div
        className="mx-auto grid h-14 max-w-2xl items-stretch px-1"
        style={{ gridTemplateColumns: `repeat(${abas.length}, minmax(0, 1fr))` }}
      >
        {abas.map((id) => {
          const tab = { id, ...BOTTOM_TABS[id] };
          const rotulo =
            modo === 'simples' && tab.labelSimples ? tab.labelSimples : tab.label;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() =>
                tab.id === 'inicio' ? onSelectHome() : onSelectTab(tab.id)
              }
              aria-label={rotulo}
              title={rotulo}
              aria-current={isActive ? 'page' : undefined}
              className="flex min-h-[48px] min-w-0 items-center justify-center transition-colors cursor-pointer touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#C69B3A]"
            >
              <span
                aria-hidden="true"
                className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full transition-all active:scale-95 ${
                  isActive
                    ? `${isLinen ? 'bg-[#5E2B6E]' : 'bg-[#6B4C9A]'} text-white shadow-md`
                    : isDark
                      ? 'text-[#C7CDC8] hover:bg-white/10 hover:text-[#F3F0E8]'
                      : isLinen
                        ? 'text-[#5E5042] hover:bg-[#5E2B6E]/10 hover:text-[#2E241B]'
                        : 'text-[#3A433D] hover:bg-[#6B4C9A]/10 hover:text-[#141A16]'
                }`}
              >
                <DaletIcon name={tab.icon} size={22} strokeWidth={1.8} />
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
