import { lazy, Suspense, useEffect, useRef, useState } from 'react';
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
import { parseBibleReference } from '../services/bibleReference';
import { DaletBottomNav, type DaletBottomTabId } from './DaletBottomNav';
import { DaletNavigationMenu } from './DaletNavigationMenu';
import { WorkspaceHeader } from './WorkspaceHeader';
import { ReaderMusic } from './ReaderMusic';
// Busca universal sob demanda: o índice do acervo só carrega na
// primeira abertura da lupa, nunca no carregamento inicial.
const BuscaUniversalSheet = lazy(() =>
  import('../busca/BuscaUniversalSheet').then((mod) => ({
    default: mod.BuscaUniversalSheet,
  })),
);
// Folha do Descobrir sob demanda: ela arrasta os comentários clássicos
// inteiros e as introduções dos livros, que só precisam carregar na
// primeira abertura de uma passagem, nunca no pacote inicial.
const PassageDiscoverSheet = lazy(() =>
  import('./PassageDiscoverSheet').then((mod) => ({
    default: mod.PassageDiscoverSheet,
  })),
);
import {
  goBackNavigation,
  goForwardNavigation,
  pushNavigation,
  type DaletNavigationHistory,
  type DaletPageSnapshot,
} from '../navigation/navigationHistory';

/**
 * Estrutura visual e responsiva principal da plataforma DALET ESTUDOS.
 * Integra o menu de navegação independente de 6 categorias, cabeçalho,
 * área central com carregamento sob demanda e painel contextual direito.
 */
export function DaletShell() {
  const [activeModuleId, setActiveModuleId] = useState<DaletModuleId>('inicio');
  const [activeNavItemId, setActiveNavItemId] = useState<string | null>(null);
  // Seção interna do módulo ativo (ex.: aba da Biblioteca) e contador
  // de pedidos, para reaplicar mesmo quando já estamos na tela.
  const [moduleSectionId, setModuleSectionId] = useState<string | null>(null);
  const [sectionRequestNonce, setSectionRequestNonce] = useState(0);
  const [bottomTabOverride, setBottomTabOverride] = useState<'eu' | null>(null);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [contextPanelOpen, setContextPanelOpen] = useState(false);
  const [buscaUniversalOpen, setBuscaUniversalOpen] = useState(false);
  const [selectedTool, setSelectedTool] = useState<DaletToolItem | null>(null);
  const [favoriteInstrumentIds, setFavoriteInstrumentIds] = useState<string[]>(
    INITIAL_FAVORITE_INSTRUMENT_IDS,
  );
  const [recentStudies, setRecentStudies] = useState<DaletRecentStudy[]>(
    INITIAL_RECENT_STUDIES,
  );

  const activeModule = getDaletModuleById(activeModuleId);

  // Pilha de páginas para a seta de retorno (13 dez 2026), espelhada
  // no histórico do navegador: o voltar do navegador/Android volta
  // de página dentro do app em vez de sair dele. A profundidade
  // gravada em cada entrada do navegador é o tamanho da pilha.
  const navHistoryRef = useRef<DaletNavigationHistory>({ past: [], future: [] });
  const currentPageRef = useRef<DaletPageSnapshot>({
    moduleId: 'inicio',
    navItemId: null,
    sectionId: null,
    selectedTool: null,
    bottomTabOverride: null,
    scrollTop: 0,
  });
  // Retrato vivo: a ferramenta/aba podem mudar depois da navegação
  // (ex.: passagem aberta no Leitor) e é esse estado que o voltar guarda.
  currentPageRef.current = {
    ...currentPageRef.current,
    moduleId: activeModuleId,
    navItemId: activeNavItemId,
    sectionId: moduleSectionId,
    selectedTool,
    bottomTabOverride,
  };

  const captureCurrentPage = (): DaletPageSnapshot => ({
    ...currentPageRef.current,
    scrollTop: document.getElementById('dalet-workspace')?.scrollTop ?? 0,
  });

  const applyPage = (page: DaletPageSnapshot, restoreScroll = false) => {
    currentPageRef.current = page;
    setActiveModuleId(page.moduleId);
    setActiveNavItemId(page.navItemId);
    setModuleSectionId(page.sectionId);
    setSectionRequestNonce((n) => n + 1);
    setSelectedTool(page.selectedTool);
    setBottomTabOverride(page.bottomTabOverride);
    // Só o voltar/avançar fecha o painel: numa ida normal há fluxos
    // que abrem o painel de contexto junto da troca de tela.
    if (restoreScroll) setContextPanelOpen(false);
    setMobileMenuOpen(false);
    if (restoreScroll) {
      // A tela pode ainda estar carregando sob demanda; tenta de novo
      // uma vez, sem insistir contra rolagem própria do módulo.
      for (const delay of [80, 400]) {
        window.setTimeout(() => {
          document
            .getElementById('dalet-workspace')
            ?.scrollTo({ top: page.scrollTop });
        }, delay);
      }
    }
  };

  /** Troca de página registrando a anterior; mesma página não empilha. */
  const navigateToPage = (next: DaletPageSnapshot) => {
    const pushed = pushNavigation(navHistoryRef.current, captureCurrentPage(), next);
    if (pushed) {
      navHistoryRef.current = pushed;
      window.history.pushState({ daletNavDepth: pushed.past.length }, '');
    }
    applyPage(next);
  };

  const handleGoBack = () => {
    if (navHistoryRef.current.past.length > 0) {
      // Pelo navegador, para seta e botão voltar andarem juntos;
      // o popstate abaixo desfaz a página.
      window.history.back();
      return;
    }
    const result = goBackNavigation(navHistoryRef.current, captureCurrentPage());
    if (result) {
      navHistoryRef.current = result.history;
      applyPage(result.page, true);
    }
  };

  useEffect(() => {
    window.history.replaceState(
      { ...(window.history.state ?? {}), daletNavDepth: 0 },
      '',
    );
    const onPopState = (event: PopStateEvent) => {
      const target =
        typeof event.state?.daletNavDepth === 'number'
          ? event.state.daletNavDepth
          : 0;
      let guard = 0;
      while (navHistoryRef.current.past.length > target && guard++ < 200) {
        const result = goBackNavigation(navHistoryRef.current, captureCurrentPage());
        if (!result) break;
        navHistoryRef.current = result.history;
        applyPage(result.page, true);
      }
      while (navHistoryRef.current.past.length < target && guard++ < 200) {
        const result = goForwardNavigation(navHistoryRef.current, captureCurrentPage());
        if (!result) break;
        navHistoryRef.current = result.history;
        applyPage(result.page, true);
      }
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
    // Só na montagem: os refs carregam o estado vivo.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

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

  const handleNavigateModule = (id: DaletModuleId, sectionId?: string) => {
    navigateToPage({
      moduleId: id,
      navItemId: null,
      sectionId: sectionId ?? null,
      selectedTool: null,
      bottomTabOverride: null,
      scrollTop: 0,
    });

    const matchedInstrument = DALET_HOME_INSTRUMENTS.find((item) => item.moduleId === id);
    if (matchedInstrument) {
      recordRecentStudy(matchedInstrument.title, matchedInstrument.discipline, id);
    }
  };

  const handleSelectNavItem = (item: DaletNavToolItem) => {
    const targetModule = getDaletModuleById(item.targetModuleId);
    const isSubFocusTool =
      item.label.toLowerCase() !== targetModule.label.toLowerCase() &&
      item.targetModuleId !== 'inicio';

    navigateToPage({
      moduleId: item.targetModuleId,
      navItemId: item.id,
      sectionId: item.targetSectionId ?? null,
      selectedTool: isSubFocusTool
        ? {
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
          }
        : null,
      bottomTabOverride: null,
      scrollTop: 0,
    });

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
            onOpenDiscover={() => setBuscaUniversalOpen(true)}
            onGoBack={activeModuleId !== 'inicio' ? handleGoBack : null}
          />
        )}

        <div className="flex flex-1 min-h-0 overflow-hidden">
          <CentralWorkspace
            activeModule={activeModule}
            selectedTool={selectedTool}
            onSelectTool={handleSelectTool}
            onNavigateModule={handleNavigateModule}
            initialSectionId={moduleSectionId}
            sectionRequestNonce={sectionRequestNonce}
            onOpenContextPanel={() => setContextPanelOpen(true)}
            onOpenMobileMenu={() => setMobileMenuOpen(true)}
            onGoBack={handleGoBack}
            favoriteInstrumentIds={favoriteInstrumentIds}
            onToggleFavoriteInstrument={handleToggleFavoriteInstrument}
            recentStudies={recentStudies}
            readingContinuity={INITIAL_READING_CONTINUITY}
          />

          {contextPanelOpen && discoverParsed && selectedTool?.discoverReference ? (
            <Suspense
              fallback={
                // Só na primeira abertura, enquanto o pedaço da folha
                // carrega: aviso discreto, sem borrão nem salto de layout.
                <div
                  role="status"
                  className="pointer-events-none fixed bottom-24 left-1/2 z-50 -translate-x-1/2 rounded-full border border-[var(--dalet-border)] bg-[var(--dalet-surface)] px-4 py-2 text-sm text-[var(--dalet-ink-muted)] shadow-lg lg:bottom-8"
                >
                  Abrindo a passagem…
                </div>
              }
            >
              <PassageDiscoverSheet
                reference={selectedTool.discoverReference}
                bookId={discoverParsed.bookId}
                chapter={discoverParsed.chapter ?? 1}
                verse={discoverParsed.verse ?? 1}
                onClose={() => setContextPanelOpen(false)}
                onOpenInReader={handleOpenDiscoverInReader}
                onOpenStrong={handleOpenDiscoverStrong}
              />
            </Suspense>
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

      {buscaUniversalOpen && (
        <Suspense fallback={null}>
          <BuscaUniversalSheet
            isOpen={buscaUniversalOpen}
            onClose={() => setBuscaUniversalOpen(false)}
            onNavigateModule={handleNavigateModule}
          />
        </Suspense>
      )}

      {/* Música da leitura no shell: continua entre telas. */}
      <ReaderMusic />

      <DaletBottomNav
        activeModuleId={activeModuleId}
        activeTabOverride={bottomTabOverride}
        onSelectHome={handleBottomHome}
        onSelectTab={handleBottomTab}
      />
    </div>
  );
}
