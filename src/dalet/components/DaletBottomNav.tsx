import {
  BookOpen,
  GraduationCap,
  Home,
  Landmark,
  NotebookPen,
  User,
} from 'lucide-react';
import { useDaletHomeTheme } from '../services/homeTheme';
import type { DaletModuleId } from '../types/navigation';

export type DaletBottomTabId =
  | 'inicio'
  | 'biblia'
  | 'curso'
  | 'esbocos'
  | 'estudos'
  | 'eu';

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
  if (
    activeModuleId === 'laboratorio-idiomas' ||
    activeModuleId === 'hebraico-biblico' ||
    activeModuleId === 'grego-biblico'
  ) {
    return 'curso';
  }
  if (activeModuleId === 'notas-estudo') return 'esbocos';
  if (
    activeModuleId === 'laboratorio-exegese' ||
    activeModuleId === 'exegese' ||
    activeModuleId === 'laboratorio-hermeneutica'
  ) {
    return 'estudos';
  }
  return null;
}

const BOTTOM_TABS: Array<{
  id: Exclude<DaletBottomTabId, 'inicio'>;
  label: string;
  icon: typeof BookOpen;
}> = [
  { id: 'biblia', label: 'Bíblia', icon: BookOpen },
  { id: 'curso', label: 'Curso', icon: GraduationCap },
  { id: 'esbocos', label: 'Esboços', icon: NotebookPen },
  { id: 'estudos', label: 'Estudos', icon: Landmark },
  { id: 'eu', label: 'Eu', icon: User },
];

/**
 * Barra de navegação inferior compartilhada para celular e tablet (< lg).
 * Mantém a casinha roxa de Início à esquerda e as abas principais
 * (Bíblia, Curso, Esboços, Estudos, Eu) visíveis inclusive durante a leitura bíblica.
 */
export function DaletBottomNav({
  activeModuleId,
  activeTabOverride = null,
  onSelectHome,
  onSelectTab,
}: DaletBottomNavProps) {
  const [homeTheme] = useDaletHomeTheme();
  const isDark = homeTheme === 'dark' || homeTheme === 'black';
  const isLinen = homeTheme === 'linen';
  const activeTab = resolveActiveTab(activeModuleId, activeTabOverride);

  return (
    <nav
      aria-label="Navegação inferior DALET ESTUDOS"
      className={`lg:hidden fixed bottom-0 left-0 right-0 z-30 border-t backdrop-blur-md transition-colors ${
        isDark
          ? 'bg-[#1D221F]/95 border-[#36403A] shadow-[0_-4px_18px_rgba(0,0,0,0.35)]'
          : isLinen
            ? 'bg-[#FFF9EC]/95 border-[#E2D2B4] shadow-[0_-4px_18px_rgba(62,44,24,0.08)]'
            : 'bg-white/95 border-[#DFD9C9] shadow-[0_-4px_18px_rgba(20,26,22,0.06)]'
      }`}
    >
      <div className="mx-auto flex h-14 max-w-2xl items-center gap-1.5 px-2.5">
        <button
          type="button"
          onClick={onSelectHome}
          aria-label="Tela inicial"
          title="Início"
          aria-current={activeTab === 'inicio' ? 'page' : undefined}
          className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${isLinen ? 'bg-[#5E2B6E]' : 'bg-[#6B4C9A]'} text-white shadow-md transition-transform active:scale-95 cursor-pointer touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C69B3A] ${
            activeTab === 'inicio'
              ? isDark
                ? 'ring-2 ring-[#B092E6] ring-offset-2 ring-offset-[#1D221F]'
                : isLinen
                  ? 'ring-2 ring-[#5E2B6E]/35 ring-offset-2 ring-offset-[#FFF9EC]'
                  : 'ring-2 ring-[#6B4C9A]/35 ring-offset-2 ring-offset-white'
              : isLinen
                ? 'hover:bg-[#4E235D]'
                : 'hover:bg-[#5E418A]'
          }`}
        >
          <Home className="h-5 w-5" aria-hidden="true" />
        </button>

        <div className="grid flex-1 grid-cols-5 items-center h-full min-w-0">
          {BOTTOM_TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onSelectTab(tab.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`relative flex h-full min-h-[44px] flex-col items-center justify-center gap-0.5 px-0.5 text-[11px] sm:text-xs transition-colors cursor-pointer touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C69B3A] ${
                  isActive
                    ? isDark
                      ? 'font-semibold text-[#C6AEF2]'
                      : isLinen
                        ? 'font-semibold text-[#5E2B6E]'
                        : 'font-semibold text-[#6B4C9A]'
                    : isDark
                      ? 'font-medium text-[#C7CDC8] hover:text-[#F3F0E8]'
                      : isLinen
                        ? 'font-medium text-[#5E5042] hover:text-[#2E241B]'
                        : 'font-medium text-[#3A433D] hover:text-[#141A16]'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="max-w-full truncate whitespace-nowrap leading-none">
                  {tab.label}
                </span>
                <span
                  aria-hidden="true"
                  className={`h-1 w-1 rounded-full transition-opacity ${
                    isActive
                      ? isDark
                        ? 'opacity-100 bg-[#C6AEF2]'
                        : isLinen
                          ? 'opacity-100 bg-[#5E2B6E]'
                          : 'opacity-100 bg-[#6B4C9A]'
                      : 'opacity-0 bg-transparent'
                  }`}
                />
              </button>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
