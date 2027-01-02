import { abrirLeitura, type DaletDestino } from '../core/destinos';
import {
  guardarUltimaTela, lerUltimaTela, linkDeContaNoEndereco,
} from '../core/ultimaTela';
import { enderecoTemQr } from '../sincronizacao/loginQr';
import { moduloVisivelNoModo, useModoApp } from '../core/modoApp';
import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import {
  DALET_HOME_INSTRUMENTS,
  INITIAL_FAVORITE_INSTRUMENT_IDS,
  INITIAL_READING_CONTINUITY,
  INITIAL_RECENT_STUDIES,
} from '../data/structuralCatalog';
import type { DaletNavToolItem } from '../navigation/navigationMenuData';
import { DALET_MODULES, getDaletModuleById } from '../registry/modulesRegistry';
import { booleanValue, usePersistedState } from '../core/usePersistedState';
import { garantirFonteMono } from '../core/fontesSobDemanda';
import type {
  DaletModuleId,
  DaletRecentStudy,
  DaletToolItem,
} from '../types/navigation';
import { CentralWorkspace } from './CentralWorkspace';
import { parseBibleReference } from '../services/bibleReference';
import { DaletBottomNav, type DaletBottomTabId } from './DaletBottomNav';
import { DaletNavigationMenu } from './DaletNavigationMenu';
import { WorkspaceHeader } from './WorkspaceHeader';
import { useRadioLigada } from '../player/useRadioLigada';
import { useReaderMusic } from '../services/readerMusicService';
import { useTelaLimpaLeitor } from '../services/telaLimpaLeitor';
import {
  CHAVE_DISPENSA_AVISO,
  avisoDispensado,
  identidadeAviso,
  useModulosGate,
} from '../adm/modulosGate';

// Peças fechadas da casca sob demanda (corte lote 3, 29 dez 2026):
// painel contextual, música da leitura e miniplayer só baixam
// quando acionados; uma vez abertos, ficam montados (persistência
// e rádio tocando intactos).
const ContextualPanel = lazy(() =>
  import('./ContextualPanel').then((mod) => ({ default: mod.ContextualPanel })),
);
const ReaderMusic = lazy(() =>
  import('./ReaderMusic').then((mod) => ({ default: mod.ReaderMusic })),
);
const RadioMiniPlayer = lazy(() =>
  import('../player/RadioMiniPlayer').then((mod) => ({ default: mod.RadioMiniPlayer })),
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
 * Integra o menu de navegação independente por categorias, cabeçalho,
 * área central com carregamento sob demanda e painel contextual direito.
 */
export function DaletShell() {
  // Modo do app (lote 2 do Modo Simples): preferência salva manda,
  // quem já usava não é rebaixado (contrato em core/modoApp.ts).
  const { modo, setModo } = useModoApp();
  // Última tela (21 dez 2026): fechar e reabrir volta exatamente
  // onde estava — módulo, destino, ferramenta, aba e rolagem —
  // não à inicial. Sem retrato salvo válido, nasce na inicial.
  // Exceção: link do e-mail da Conta abre em Conta e
  // Sincronização, onde a sessão é adotada e sincroniza — a
  // última tela guardada não pode engolir o link.
  const [telaInicial] = useState(() =>
    typeof window !== 'undefined' &&
    /^#dev-(dia-\d+|capa|metodo|planos|progresso)$/.test(window.location.hash)
      ? {
          // Âncora do Devocional no endereço manda na abertura, como o
          // link da Conta: #dev-dia-30 abre o Devocional no dia 30,
          // não a última tela guardada (Biblioteca no print).
          moduleId: 'devocional' as DaletModuleId,
          navItemId: 'nav-devocional',
          destino: null,
          selectedTool: null,
          bottomTabOverride: null,
          scrollTop: 0,
        }
      : typeof window !== 'undefined' &&
        (linkDeContaNoEndereco(window.location.hash) ||
          enderecoTemQr(window.location.hash))
      ? {
          moduleId: 'conta-sincronizacao' as DaletModuleId,
          navItemId: 'nav-conta-sincronizacao',
          destino: null,
          selectedTool: null,
          bottomTabOverride: null,
          scrollTop: 0,
        }
      : lerUltimaTela(new Set(DALET_MODULES.map((item) => item.id))),
  );
  const [activeModuleId, setActiveModuleId] = useState<DaletModuleId>(
    telaInicial?.moduleId ?? 'inicio',
  );
  const [activeNavItemId, setActiveNavItemId] = useState<string | null>(
    telaInicial?.navItemId ?? null,
  );
  // Seção interna do módulo ativo (ex.: aba da Biblioteca) e contador
  // de pedidos, para reaplicar mesmo quando já estamos na tela.
  const [moduleDestino, setModuleDestino] = useState<DaletDestino | null>(
    telaInicial?.destino ?? null,
  );
  const [destinoRequestNonce, setDestinoRequestNonce] = useState(0);
  const [bottomTabOverride, setBottomTabOverride] = useState<'eu' | null>(
    telaInicial?.bottomTabOverride ?? null,
  );
  // Opções lembradas neste aparelho (regra de 17 dez 2026): menu
  // recolhido, favoritos e recentes voltam como o usuário deixou.
  const [sidebarCollapsed, setSidebarCollapsed] = usePersistedState(
    'dalet-shell-menu-recolhido-v1',
    false,
    booleanValue,
  );
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [contextPanelOpen, setContextPanelOpen] = useState(false);
  const radioLigada = useRadioLigada();
  const musicaLeitura = useReaderMusic();
  const [painelJaAberto, setPainelJaAberto] = useState(false);
  const [musicaJaAcionada, setMusicaJaAcionada] = useState(false);
  const [radioJaLigada, setRadioJaLigada] = useState(false);
  useEffect(() => { if (contextPanelOpen) setPainelJaAberto(true); }, [contextPanelOpen]);
  useEffect(() => {
    if (musicaLeitura.status !== 'idle' || musicaLeitura.panelOpen) setMusicaJaAcionada(true);
  }, [musicaLeitura.status, musicaLeitura.panelOpen]);
  useEffect(() => { if (radioLigada) setRadioJaLigada(true); }, [radioLigada]);
  const [selectedTool, setSelectedTool] = useState<DaletToolItem | null>(
    telaInicial?.selectedTool ?? null,
  );
  const [favoriteInstrumentIds, setFavoriteInstrumentIds] = usePersistedState<
    string[]
  >('dalet-shell-favoritos-v1', INITIAL_FAVORITE_INSTRUMENT_IDS, (raw) => {
    if (!Array.isArray(raw)) return undefined;
    const validIds = new Set(DALET_HOME_INSTRUMENTS.map((item) => item.id));
    return raw.filter(
      (id): id is string => typeof id === 'string' && validIds.has(id),
    );
  });
  // Histórico unificado (lote 5): recente de exemplo semeado não
  // ocupa mais lugar de histórico real — nasce vazio, lista vazia
  // salva continua vazia e os 3 exemplos antigos saem da leitura
  // sem tocar em nenhum recente real do usuário.
  const [recentStudies, setRecentStudies] = usePersistedState<
    DaletRecentStudy[]
  >('dalet-shell-recentes-v1', [], (raw) => {
    if (!Array.isArray(raw)) return undefined;
    const validModuleIds = new Set(DALET_MODULES.map((item) => item.id));
    const items = raw.filter(
      (item): item is DaletRecentStudy =>
        Boolean(item) &&
        typeof item === 'object' &&
        typeof (item as DaletRecentStudy).id === 'string' &&
        typeof (item as DaletRecentStudy).title === 'string' &&
        typeof (item as DaletRecentStudy).reference === 'string' &&
        typeof (item as DaletRecentStudy).discipline === 'string' &&
        typeof (item as DaletRecentStudy).timeLabel === 'string' &&
        validModuleIds.has((item as DaletRecentStudy).moduleId) &&
        !INITIAL_RECENT_STUDIES.some(
          (exemplo) =>
            exemplo.id === (item as DaletRecentStudy).id &&
            exemplo.title === (item as DaletRecentStudy).title,
        ),
    );
    return items.slice(0, 4);
  });

  const activeModule = getDaletModuleById(activeModuleId);

  // JetBrains Mono sob demanda (corte lote 3): só telas de
  // estudo/números usam mono; a inicial não pede essa fonte.
  useEffect(() => {
    if (activeModuleId !== 'inicio') garantirFonteMono();
  }, [activeModuleId]);

  // Pilha de páginas para a seta de retorno (13 dez 2026), espelhada
  // no histórico do navegador: o voltar do navegador/Android volta
  // de página dentro do app em vez de sair dele. A profundidade
  // gravada em cada entrada do navegador é o tamanho da pilha.
  const navHistoryRef = useRef<DaletNavigationHistory>({ past: [], future: [] });
  const currentPageRef = useRef<DaletPageSnapshot>(
    telaInicial ?? {
      moduleId: 'inicio',
      navItemId: null,
      destino: null,
      selectedTool: null,
      bottomTabOverride: null,
      scrollTop: 0,
    },
  );
  // Retrato vivo: a ferramenta/aba podem mudar depois da navegação
  // (ex.: passagem aberta no Leitor) e é esse estado que o voltar guarda.
  currentPageRef.current = {
    ...currentPageRef.current,
    moduleId: activeModuleId,
    navItemId: activeNavItemId,
    destino: moduleDestino,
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
    setModuleDestino(page.destino);
    setDestinoRequestNonce((n) => n + 1);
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

  // Guarda a última tela a cada troca e na rolagem (com respiro
  // de 250 ms), e de novo ao esconder/fechar a página — é esse
  // retrato que a próxima abertura lê. A primeira passagem não
  // guarda: ela apagaria a rolagem salva antes de restaurá-la.
  const primeiraGuardaRef = useRef(true);
  useEffect(() => {
    if (primeiraGuardaRef.current) {
      primeiraGuardaRef.current = false;
      return;
    }
    guardarUltimaTela(captureCurrentPage());
    // captureCurrentPage lê os refs vivos.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    activeModuleId,
    activeNavItemId,
    moduleDestino,
    selectedTool,
    bottomTabOverride,
  ]);
  useEffect(() => {
    const area = document.getElementById('dalet-workspace');
    let timer: number | null = null;
    const guardar = () => guardarUltimaTela(captureCurrentPage());
    const aoRolar = () => {
      if (timer !== null) return;
      timer = window.setTimeout(() => {
        timer = null;
        guardar();
      }, 250);
    };
    const aoEsconder = () => {
      if (document.visibilityState === 'hidden') guardar();
    };
    area?.addEventListener('scroll', aoRolar, { passive: true });
    document.addEventListener('visibilitychange', aoEsconder);
    window.addEventListener('pagehide', guardar);
    return () => {
      if (timer !== null) window.clearTimeout(timer);
      area?.removeEventListener('scroll', aoRolar);
      document.removeEventListener('visibilitychange', aoEsconder);
      window.removeEventListener('pagehide', guardar);
    };
    // Só na montagem: captureCurrentPage lê os refs vivos.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  // Restaura a rolagem da última tela; a tela pode ainda estar
  // carregando sob demanda, então tenta de novo — mas nunca
  // contra a mão do usuário: toque/rodinha cancelam a restauração.
  useEffect(() => {
    const alvo = telaInicial?.scrollTop ?? 0;
    if (alvo <= 0) return;
    let cancelado = false;
    const cancelar = () => {
      cancelado = true;
    };
    window.addEventListener('wheel', cancelar, { once: true, passive: true });
    window.addEventListener('touchstart', cancelar, { once: true, passive: true });
    const timers = [80, 400, 1200].map((delay) =>
      window.setTimeout(() => {
        if (!cancelado) {
          document
            .getElementById('dalet-workspace')
            ?.scrollTo({ top: alvo });
        }
      }, delay),
    );
    return () => {
      timers.forEach((timer) => window.clearTimeout(timer));
      window.removeEventListener('wheel', cancelar);
      window.removeEventListener('touchstart', cancelar);
    };
    // Só na abertura.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /** Troca de página registrando a anterior; mesma página não empilha. */
  const navigateToPage = (next: DaletPageSnapshot) => {
    const pushed = pushNavigation(navHistoryRef.current, captureCurrentPage(), next);
    if (pushed) {
      navHistoryRef.current = pushed;
      // Âncora interna antiga (#dev-dia-30) não viaja para outra tela:
      // sem limpar, o endereço dizia Devocional com a Biblioteca aberta.
      // Link da Conta mantém o hash (a sessão é adotada a partir dele).
      const endereco =
        linkDeContaNoEndereco(window.location.hash) ||
        enderecoTemQr(window.location.hash)
          ? ''
          : window.location.pathname + window.location.search;
      window.history.pushState({ daletNavDepth: pushed.past.length }, '', endereco);
    }
    applyPage(next);
  };

  // Link do e-mail com o aplicativo já aberto: o endereço muda
  // sem recarregar; mesmo assim a tela certa é a Conta.
  useEffect(() => {
    const aoMudarEndereco = () => {
      if (
        !linkDeContaNoEndereco(window.location.hash) &&
        !enderecoTemQr(window.location.hash)
      ) return;
      navigateToPage({
        moduleId: 'conta-sincronizacao',
        navItemId: 'nav-conta-sincronizacao',
        destino: null,
        selectedTool: null,
        bottomTabOverride: null,
        scrollTop: 0,
      });
    };
    window.addEventListener('hashchange', aoMudarEndereco);
    return () => window.removeEventListener('hashchange', aoMudarEndereco);
    // navigateToPage lê os refs vivos.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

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

  const handleNavigateModule = (id: DaletModuleId, destino?: DaletDestino) => {
    navigateToPage({
      moduleId: id,
      navItemId: null,
      destino: destino ?? null,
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
      destino: item.targetDestino ?? null,
      selectedTool: isSubFocusTool
        ? {
            id: item.id,
            code: item.categoryLabel.toUpperCase(),
            title: item.label,
            category: item.categoryLabel,
            summary: item.description,
            availabilityLabel: '',
            iconName: item.iconName,
            targetModuleId: item.targetModuleId,
            contextNotes: [],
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
      availabilityLabel: 'Dicionário Strong',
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
    if (tab === 'biblioteca') {
      handleNavigateModule('biblioteca-biblica', abrirLeitura());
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
      handleNavigateModule('centro-estudos');
      return;
    }
    if (tab === 'eu') {
      // Bonequinho = minha atividade (26 dez 2026): abre a inicial e
      // rola até "Sua semana" (âncora minha-atividade-dalet no
      // InicioModule). A inicial carrega sob demanda, então espera o
      // bloco existir em vez de tentar uma vez só — era isso que fazia
      // o bonequinho cair no topo, duplicado com a casinha. Toque ou
      // rodinha do usuário cancelam: nunca rolar contra a mão dele.
      // Quando o login existir, esta aba vira a tela da conta.
      handleNavigateModule('inicio');
      setBottomTabOverride('eu');
      let cancelado = false;
      const cancelar = () => {
        cancelado = true;
      };
      window.addEventListener('wheel', cancelar, { once: true, passive: true });
      window.addEventListener('touchstart', cancelar, {
        once: true,
        passive: true,
      });
      let tentativas = 0;
      const procurar = () => {
        if (cancelado) return;
        const alvo = document.getElementById('minha-atividade-dalet');
        if (alvo) {
          alvo.scrollIntoView({ behavior: 'smooth', block: 'start' });
          return;
        }
        tentativas += 1;
        if (tentativas < 25) window.setTimeout(procurar, 100);
      };
      window.setTimeout(procurar, 80);
    }
  };

  const showWorkspaceHeader = activeModuleId !== 'leitura-biblica';
  // Tela limpa do Leitor (30 dez 2026): no texto bíblico, a barra
  // inferior e o menu móvel somem; fora do Leitor, tudo volta ao
  // normal sem apagar a escolha salva.
  const telaLimpaLeitor = useTelaLimpaLeitor();
  const leitorTelaLimpa =
    telaLimpaLeitor && activeModuleId === 'leitura-biblica';
  // Aviso ativo do ADM: faixa curta acima da área central,
  // dispensável só nesta sessão. Sem aviso, nenhuma faixa
  // ocupa espaço nem empurra o texto.
  const { aviso: avisoAdm } = useModulosGate();
  const [avisoDispensadoTexto, setAvisoDispensadoTexto] = useState<
    string | null
  >(() => {
    try {
      return sessionStorage.getItem(CHAVE_DISPENSA_AVISO);
    } catch {
      return null;
    }
  });
  const mostrarAvisoAdm =
    avisoAdm !== null &&
    !avisoDispensado(avisoAdm.texto, avisoDispensadoTexto);
  const dispensarAvisoAdm = () => {
    if (!avisoAdm) return;
    const identidade = identidadeAviso(avisoAdm.texto);
    setAvisoDispensadoTexto(identidade);
    try {
      sessionStorage.setItem(CHAVE_DISPENSA_AVISO, identidade);
    } catch {
      // Dispensar vale nesta tela mesmo sem guardar.
    }
  };

  return (
    <div className="dalet-linen-texture flex h-full min-h-0 w-full overflow-hidden bg-[var(--dalet-ivory)] text-[var(--dalet-ink)]">
      <DaletNavigationMenu
        activeModuleId={activeModuleId}
        activeNavItemId={activeNavItemId}
        activeDestino={moduleDestino}
        onSelectHome={handleBottomHome}
        onSelectNavItem={handleSelectNavItem}
        onSelectSystemModule={(id) => handleNavigateModule(id)}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((prev) => !prev)}
        mobileOpen={mobileMenuOpen && !leitorTelaLimpa}
        onCloseMobile={() => setMobileMenuOpen(false)}
        desktopHidden={activeModuleId === 'leitura-biblica'}
      />

      <div className="flex flex-1 min-h-0 min-w-0 flex-col">
        {showWorkspaceHeader && (
          <WorkspaceHeader
            activeModule={activeModule}
            onOpenMobileMenu={() => setMobileMenuOpen(true)}
            onNavigateHome={() => handleNavigateModule('inicio')}
            onGoBack={handleGoBack}
            onToggleSidebar={() => setSidebarCollapsed((prev) => !prev)}
          />
        )}

        {mostrarAvisoAdm && avisoAdm && (
          <div
            role="status"
            className="flex shrink-0 items-center gap-2 border-b border-[var(--dalet-border)] bg-[var(--dalet-surface)] py-1 pl-4 pr-1 text-sm text-[var(--dalet-ink)] sm:pl-6"
          >
            <p className="min-w-0 flex-1 break-words py-1.5">{avisoAdm.texto}</p>
            <button
              type="button"
              onClick={dispensarAvisoAdm}
              aria-label="Fechar aviso"
              className="inline-flex min-h-[48px] min-w-[48px] shrink-0 cursor-pointer items-center justify-center rounded-full text-lg leading-none text-[var(--dalet-ink-muted)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
            >
              <span aria-hidden="true">×</span>
            </button>
          </div>
        )}

        <div className="flex flex-1 min-h-0 overflow-hidden">
          <CentralWorkspace
            activeModule={activeModule}
            selectedTool={selectedTool}
            onSelectTool={handleSelectTool}
            onNavigateModule={handleNavigateModule}
            initialDestino={moduleDestino}
            destinoRequestNonce={destinoRequestNonce}
            onOpenContextPanel={() => setContextPanelOpen(true)}
            onOpenMobileMenu={() => setMobileMenuOpen(true)}
            onGoBack={handleGoBack}
            favoriteInstrumentIds={favoriteInstrumentIds}
            onToggleFavoriteInstrument={handleToggleFavoriteInstrument}
            recentStudies={recentStudies}
            readingContinuity={INITIAL_READING_CONTINUITY}
            modo={modo}
            onAtivarModoEstudo={() => setModo('estudo')}
            onVoltarInicio={handleBottomHome}
          />

          {contextPanelOpen && discoverParsed && selectedTool?.discoverReference ? (
            <Suspense
              fallback={
                // Só na primeira abertura, enquanto o pedaço da folha
                // carrega: aviso discreto, sem borrão nem salto de layout.
                <div
                  role="status"
                  className="pointer-events-none fixed bottom-24 left-1/2 z-50 max-w-[calc(100vw-16px)] -translate-x-1/2 rounded-full text-center border border-[var(--dalet-border)] bg-[var(--dalet-surface)] px-4 py-2 text-sm text-[var(--dalet-ink-muted)] shadow-lg lg:bottom-8"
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

          {painelJaAberto && (
          <Suspense fallback={null}>
          <ContextualPanel
            isOpen={
              contextPanelOpen &&
              !selectedTool?.discoverReference &&
              activeModule.supportsContextPanel &&
              moduloVisivelNoModo(activeModule, modo)
            }
            onClose={() => setContextPanelOpen(false)}
            activeModule={activeModule}
            selectedTool={selectedTool}
            onClearSelection={() => setSelectedTool(null)}
          />
          </Suspense>
          )}
        </div>
      </div>

      {/* Música da leitura no shell: continua entre telas. */}
      {musicaJaAcionada && (
        <Suspense fallback={null}><ReaderMusic /></Suspense>
      )}
      {/* Rádio no canto: persiste entre telas até o usuário parar. */}
      {radioJaLigada && (
        <Suspense fallback={null}>
          <RadioMiniPlayer aoAbrirRadio={() => handleNavigateModule('radio-dalet')} />
        </Suspense>
      )}

      {!leitorTelaLimpa && (
        <DaletBottomNav
          activeModuleId={activeModuleId}
          activeTabOverride={bottomTabOverride}
          onSelectHome={handleBottomHome}
          onSelectTab={handleBottomTab}
        />
      )}
    </div>
  );
}
