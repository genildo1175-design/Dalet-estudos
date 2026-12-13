import { useState } from 'react';
import {
  DALET_HOME_INSTRUMENTS,
  INITIAL_FAVORITE_INSTRUMENT_IDS,
  INITIAL_READING_CONTINUITY,
  INITIAL_RECENT_STUDIES,
} from '../data/structuralCatalog';
import type { DaletNavToolItem } from '../navigation/navigationMenuData';
import { getDaletModuleById } from '../registry/modulesRegistry';
import type {
  DaletModuleId,
  DaletRecentStudy,
  DaletToolItem,
} from '../types/navigation';
import { CentralWorkspace } from './CentralWorkspace';
import { ContextualPanel } from './ContextualPanel';
import { PassageDiscoverSheet } from './PassageDiscoverSheet';
import { parseBibleReference } from '../services/advancedSearchService';
import { DaletBottomNav, type DaletBottomTabId } from './DaletBottomNav';
import { DaletNavigationMenu } from './DaletNavigationMenu';
import { WorkspaceHeader } from './WorkspaceHeader';

/**
 * Estrutura visual e responsiva principal da plataforma DALET ESTUDOS.
 * Integra o menu de navegação independente de 6 categorias, cabeçalho,
 * área central com carregamento sob demanda e painel contextual direito.
 */
export function DaletShell() {
  const [activeModuleId, setActiveModuleId] = useState<DaletModuleId>('inicio');
  const [activeNavItemId, setActiveNavItemId] = useState<string | null>(null);
  const [bottomTabOverride, setBottomTabOverride] = useState<'eu' | null>(null);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [contextPanelOpen, setContextPanelOpen] = useState(false);
  const [selectedTool, setSelectedTool] = useState<DaletToolItem | null>(null);
  const [favoriteInstrumentIds, setFavoriteInstrumentIds] = useState<string[]>(
    INITIAL_FAVORITE_INSTRUMENT_IDS,
  );
  const [recentStudies, setRecentStudies] = useState<DaletRecentStudy[]>(
    INITIAL_RECENT_STUDIES,
  );

  const activeModule = getDaletModuleById(activeModuleId);

  const recordRecentStudy = (title: string, discipline: string, moduleId: DaletModuleId) => {
    setRecentStudies((prev) => {
      const entry: DaletRecentStudy = {
        id: `session-${moduleId}-${title}`,
        title,
        reference: `${discipline} · Acesso na sessão`,
        discipline,
        moduleId,
        timeLabel: 'Agora',
      };
      const withoutSame = prev.filter((item) => item.moduleId !== moduleId);
      return [entry, ...withoutSame].slice(0, 4);
    });
  };

  const handleNavigateModule = (id: DaletModuleId) => {
    setActiveModuleId(id);
    setActiveNavItemId(null);
    setSelectedTool(null);
    setBottomTabOverride(null);

    const matchedInstrument = DALET_HOME_INSTRUMENTS.find((item) => item.moduleId === id);
    if (matchedInstrument) {
      recordRecentStudy(matchedInstrument.title, matchedInstrument.discipline, id);
    }
  };

  const handleSelectNavItem = (item: DaletNavToolItem) => {
    setActiveModuleId(item.targetModuleId);
    setActiveNavItemId(item.id);
    setBottomTabOverride(null);

    const targetModule = getDaletModuleById(item.targetModuleId);
    const isSubFocusTool =
      item.label.toLowerCase() !== targetModule.label.toLowerCase() &&
      item.targetModuleId !== 'inicio';

    if (isSubFocusTool) {
      setSelectedTool({
        id: item.id,
        code: item.categoryLabel.toUpperCase(),
        title: item.label,
        category: item.categoryLabel,
        summary: item.description,
        availabilityLabel: `Vinculado a ${targetModule.label}`,
        iconName: item.iconName,
        targetModuleId: item.targetModuleId,
        contextNotes: [
          `Ferramenta organizada na categoria ${item.categoryLabel}.`,
          `Abre a tela de ${targetModule.label}.`,
          'Ferramenta de estudo do Dalet Estudos.',
        ],
      });
    } else {
      setSelectedTool(null);
    }

    if (item.targetModuleId !== 'inicio') {
      recordRecentStudy(item.label, item.categoryLabel, item.targetModuleId);
    }

    if (item.anchorSectionId) {
      window.setTimeout(() => {
        const el = document.getElementById(item.anchorSectionId!);
        el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 80);
    }
  };

  const handleSelectTool = (tool: DaletToolItem | null) => {
    setSelectedTool(tool);
    if (!tool) return;
    if (tool.discoverReference) {
      setContextPanelOpen(true);
      return;
    }
    // Seleção que só abre uma passagem/verbete em outra tela
    // ("Passagem X aberta a partir de...") não abre painel nenhum:
    // o painel vazio de bastidor não aparece mais para o usuário.
    if (/abert[oa] a partir/i.test(tool.summary)) {
      setContextPanelOpen(false);
      return;
    }
    setContextPanelOpen(true);
  };

  const discoverParsed = selectedTool?.discoverReference
    ? parseBibleReference(selectedTool.discoverReference)
    : null;

  const handleOpenDiscoverInReader = (reference: string) => {
    setContextPanelOpen(false);
    handleNavigateModule('leitura-biblica');
    setSelectedTool({
      id: `descobrir-verse-${Date.now()}`,
      code: reference,
      title: reference,
      category: 'Descobrir',
      summary: `Passagem ${reference} aberta a partir do Descobrir.`,
      availabilityLabel: 'ARC',
      iconName: 'book',
      targetModuleId: 'leitura-biblica',
      contextNotes: [`Referência: ${reference}`],
    });
  };

  const handleOpenDiscoverStrong = (code: string, originalWord: string) => {
    setContextPanelOpen(false);
    handleNavigateModule('dicionario-strong');
    setSelectedTool({
      id: `descobrir-strong-${code}-${Date.now()}`,
      code,
      title: `${code} · ${originalWord}`,
      category: 'No original',
      summary: `Verbete ${code} aberto a partir do Descobrir.`,
      availabilityLabel: 'Base Strong',
      iconName: 'book-marked',
      targetModuleId: 'dicionario-strong',
      contextNotes: [`Código Strong: ${code}`],
    });
  };

  const handleToggleFavoriteInstrument = (instrumentId: string) => {
    setFavoriteInstrumentIds((prev) =>
      prev.includes(instrumentId)
        ? prev.filter((id) => id !== instrumentId)
        : [...prev, instrumentId],
    );
  };

  const handleBottomHome = () => {
    handleNavigateModule('inicio');
    window.setTimeout(() => {
      document.getElementById('dalet-workspace')?.scrollTo({ top: 0, behavior: 'smooth' });
    }, 40);
  };

  const handleBottomTab = (tab: Exclude<DaletBottomTabId, 'inicio'>) => {
    if (tab === 'biblia') {
      handleNavigateModule('leitura-biblica');
      return;
    }
    if (tab === 'curso') {
      handleNavigateModule('laboratorio-idiomas');
      return;
    }
    if (tab === 'esbocos') {
      handleNavigateModule('notas-estudo');
      return;
    }
    if (tab === 'estudos') {
      handleNavigateModule('laboratorio-exegese');
      return;
    }
    if (tab === 'eu') {
      handleNavigateModule('inicio');
      setBottomTabOverride('eu');
      window.setTimeout(() => {
        document
          .getElementById('minha-atividade-dalet')
          ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 120);
    }
  };

  const showWorkspaceHeader = activeModuleId !== 'leitura-biblica';

  return (
    <div className="dalet-linen-texture flex h-dvh w-full overflow-hidden bg-[var(--dalet-ivory)] text-[var(--dalet-ink)]">
      <DaletNavigationMenu
        activeModuleId={activeModuleId}
        activeNavItemId={activeNavItemId}
        onSelectHome={handleBottomHome}
        onSelectNavItem={handleSelectNavItem}
        onSelectSystemModule={(id) => handleNavigateModule(id)}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((prev) => !prev)}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        desktopHidden={activeModuleId === 'leitura-biblica'}
      />

      <div className="flex flex-1 min-w-0 flex-col">
        {showWorkspaceHeader && (
          <WorkspaceHeader
            activeModule={activeModule}
            onOpenMobileMenu={() => setMobileMenuOpen(true)}
            onNavigateHome={() => handleNavigateModule('inicio')}
            onOpenDiscover={() => handleNavigateModule('descobrir')}
          />
        )}

        <div className="flex flex-1 min-h-0 overflow-hidden">
          <CentralWorkspace
            activeModule={activeModule}
            selectedTool={selectedTool}
            onSelectTool={handleSelectTool}
            onNavigateModule={handleNavigateModule}
            onOpenContextPanel={() => setContextPanelOpen(true)}
            onOpenMobileMenu={() => setMobileMenuOpen(true)}
            favoriteInstrumentIds={favoriteInstrumentIds}
            onToggleFavoriteInstrument={handleToggleFavoriteInstrument}
            recentStudies={recentStudies}
            readingContinuity={INITIAL_READING_CONTINUITY}
          />

          {contextPanelOpen && discoverParsed && selectedTool?.discoverReference ? (
            <PassageDiscoverSheet
              reference={selectedTool.discoverReference}
              bookId={discoverParsed.bookId}
              chapter={discoverParsed.chapter ?? 1}
              verse={discoverParsed.verse ?? 1}
              onClose={() => setContextPanelOpen(false)}
              onOpenInReader={handleOpenDiscoverInReader}
              onOpenStrong={handleOpenDiscoverStrong}
            />
          ) : null}

          <ContextualPanel
            isOpen={
              contextPanelOpen &&
              !selectedTool?.discoverReference &&
              activeModule.supportsContextPanel
            }
            onClose={() => setContextPanelOpen(false)}
            activeModule={activeModule}
            selectedTool={selectedTool}
            onClearSelection={() => setSelectedTool(null)}
          />
        </div>
      </div>

      <DaletBottomNav
        activeModuleId={activeModuleId}
        activeTabOverride={bottomTabOverride}
        onSelectHome={handleBottomHome}
        onSelectTab={handleBottomTab}
      />
    </div>
  );
}
