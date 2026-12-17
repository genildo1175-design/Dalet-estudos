import {
  Suspense,
  createContext,
  lazy,
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from 'react';
import { createPortal } from 'react-dom';
import { DaletIcon } from './DaletIcons';
import { loadWindowState, saveWindowState } from './windowState';

// Seletor de cor do painel: preguiçoso, só baixa ao abrir um painel.
const PanelColorPicker = lazy(() =>
  import('./PanelColorPicker').then((module) => ({
    default: module.PanelColorPicker,
  })),
);

export type DaletBottomSheetSize = 'sm' | 'md' | 'lg' | 'xl';

/**
 * Camada de empilhamento da janela. 'sheet' é o padrão (z-50, acima do
 * conteúdo e dos painéis laterais do shell). 'study' (z-70) é o painel
 * de estudo do Leitor: acima das janelas comuns, abaixo do 'top'.
 * 'top' (z-80) é para painéis que têm que ficar POR CIMA de qualquer
 * outro painel comum aberto. 'max' (z-100) é só para o seletor de
 * livros: o estudo da palavra também usa 'top' (z-80), e os dois
 * disputavam a mesma camada — o seletor ficava atrás da tela que
 * subiu. Com 'max', o seletor fica acima de qualquer painel aberto.
 *
 * Na web, a última janela tocada/focada sobe DENTRO da faixa da sua
 * camada (sheet 50–69, study 70–79, top 80–99, max 100–119), sem
 * furar a hierarquia. Tela cheia fica temporariamente acima de todas
 * as faixas (ver `daletWindowZIndex`).
 */
export type DaletBottomSheetLayer = 'sheet' | 'study' | 'top' | 'max';

/** Como a janela abre na web (≥1024px). No celular não muda nada. */
export type DaletWebWindowInitialMode = 'popup' | 'drawer';

/**
 * Modo efetivo da janela, exposto ao conteúdo:
 * - 'sheet': celular (<1024px), folha de baixo para cima, como sempre;
 * - 'popup': web, janela flutuante arrastável;
 * - 'drawer': web, gaveta fixa à direita (estreita — grades e colunas
 *   do conteúdo devem se ajustar a uma coluna só);
 * - 'fullscreen': web, janela ocupando o app inteiro.
 */
export type DaletWindowMode = 'sheet' | 'popup' | 'drawer' | 'fullscreen';

export interface DaletWindowState {
  mode: DaletWindowMode;
  /** true em 'popup' | 'drawer' | 'fullscreen' (≥1024px). */
  isWeb: boolean;
}

const DaletWindowContext = createContext<DaletWindowState>({
  mode: 'sheet',
  isWeb: false,
});

/**
 * Modo atual da janela que envolve este conteúdo, para o conteúdo se
 * ajustar (ex.: seletor de livros em uma coluna dentro da gaveta).
 * Fora de uma janela devolve `{ mode: 'sheet', isWeb: false }`.
 * Quem monta o conteúdo no mesmo componente que chama o
 * `DaletBottomSheet` pode usar, em vez do hook, `children` como função:
 * `{(janela) => ...}` — recebe o mesmo `DaletWindowState`.
 */
export function useDaletWindowMode(): DaletWindowState {
  return useContext(DaletWindowContext);
}

export interface DaletBottomSheetProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  subtitle?: string;
  subtitleClassName?: string;
  size?: DaletBottomSheetSize;
  defaultExpanded?: boolean;
  ariaLabel?: string;
  headerExtra?: ReactNode;
  /**
   * Identidade do painel para a cor de fundo escolhida pelo usuário
   * (panelColors.ts). Sem ela, a identidade sai do rótulo acessível
   * ou do título, sem números — o mesmo painel mantém a cor entre
   * capítulos e passagens. Cada painel guarda a própria cor.
   */
  panelColorId?: string;
  footer?: ReactNode;
  contentClassName?: string;
  bodyScroll?: boolean;
  /** Web: rolagem do corpo, se diferente do celular (seletor de livros). */
  webBodyScroll?: boolean;
  layer?: DaletBottomSheetLayer;
  /**
   * Web (≥1024px): como a janela abre. Padrão 'popup' (flutuante,
   * centralizada). 'drawer' abre como gaveta à direita — é o estudo
   * do Leitor. Se a gaveta já estiver ocupada por outra janela, abre
   * como popup (abrir uma janela nova nunca rouba a gaveta). Se o
   * usuário já mudou o modo/posição/tela cheia deste painel, a
   * escolha salva no aparelho manda (windowState.ts) e este padrão
   * só vale na primeira abertura.
   */
  webInitialMode?: DaletWebWindowInitialMode;
  /**
   * Web: largura da gaveta em px, no lugar do padrão do `size`
   * (sm 420, md 480, lg 560, xl 720). O estudo usa 460. Sempre com
   * teto na largura da janela do navegador.
   */
  webDrawerWidth?: number;
  children: ReactNode | ((windowState: DaletWindowState) => ReactNode);
}

const SIZE_CLASSES: Record<DaletBottomSheetSize, string> = {
  sm: 'sm:max-w-lg',
  md: 'sm:max-w-2xl',
  lg: 'sm:max-w-3xl',
  xl: 'sm:max-w-4xl',
};

/** As mesmas larguras de hoje (max-w-lg/2xl/3xl/4xl), em px, p/ o popup. */
const POPUP_WIDTHS: Record<DaletBottomSheetSize, number> = {
  sm: 512,
  md: 672,
  lg: 768,
  xl: 896,
};

const DRAWER_WIDTHS: Record<DaletBottomSheetSize, number> = {
  sm: 420,
  md: 480,
  lg: 560,
  xl: 720,
};

const WEB_QUERY = '(min-width: 1024px)';
/** Margem mínima do popup inteiro dentro da janela do navegador. */
const POPUP_MARGIN = 12;
/** Deslocamento de cada popup novo em relação ao centro (cascata). */
const CASCADE_STEP = 28;
const DRAG_THRESHOLD = 4;

/* ------------------------------------------------------------------ */
/* Registro global mínimo das janelas web abertas                      */
/*                                                                     */
/* Só o necessário para três regras: uma gaveta por vez, a última     */
/* tocada/focada sobe dentro da faixa da camada e a tela cheia fica   */
/* temporariamente acima. Sem biblioteca, sem estado persistido.      */
/* ------------------------------------------------------------------ */

interface DaletWindowEntry {
  id: string;
  layer: DaletBottomSheetLayer;
  /** Sequência do último toque/foco/abertura (maior = mais recente). */
  seq: number;
  mode: DaletWebWindowInitialMode;
  fullscreen: boolean;
  /** Sequência de quando entrou (ou foi tocada) em tela cheia. */
  fullscreenSeq: number;
  /** Devolve esta janela a popup quando outra fixa a gaveta. */
  demoteDrawer: () => void;
}

const LAYER_BANDS: Record<DaletBottomSheetLayer, { base: number; span: number }> = {
  sheet: { base: 50, span: 20 },
  study: { base: 70, span: 10 },
  top: { base: 80, span: 20 },
  max: { base: 100, span: 20 },
};

const windowEntries = new Map<string, DaletWindowEntry>();
let windowSequence = 0;
let drawerOwnerId: string | null = null;
let registryVersion = 0;
const registryListeners = new Set<() => void>();

function emitRegistryChange() {
  registryVersion += 1;
  registryListeners.forEach((listener) => listener());
}

function subscribeRegistry(listener: () => void) {
  registryListeners.add(listener);
  return () => {
    registryListeners.delete(listener);
  };
}

function getRegistryVersion() {
  return registryVersion;
}

/**
 * z-index de uma janela web. Normal: base da camada + posição dela
 * entre as da mesma camada (pela sequência de toque), sem sair da
 * faixa. Tela cheia: acima de todas as faixas. Uma janela aberta ou
 * tocada DEPOIS da tela cheia (ex.: o seletor de livros aberto de
 * dentro dela) fica acima dela — senão nasceria escondida; tocar de
 * novo na tela cheia a traz de volta para a frente.
 */
function daletWindowZIndex(id: string): number {
  const entry = windowEntries.get(id);
  if (!entry) return LAYER_BANDS.sheet.base;
  const entries = [...windowEntries.values()];
  const band = LAYER_BANDS[entry.layer];
  const rank = entries
    .filter((other) => other.layer === entry.layer)
    .sort((a, b) => a.seq - b.seq)
    .findIndex((other) => other.id === id);
  const inBand = band.base + Math.min(Math.max(rank, 0), band.span - 1);

  if (entry.fullscreen) {
    const order = entries
      .filter((other) => other.fullscreen)
      .sort((a, b) => a.fullscreenSeq - b.fullscreenSeq)
      .findIndex((other) => other.id === id);
    return 200 + Math.max(order, 0);
  }
  const latestFullscreenSeq = entries.reduce(
    (latest, other) =>
      other.fullscreen ? Math.max(latest, other.fullscreenSeq) : latest,
    0,
  );
  if (latestFullscreenSeq > 0 && entry.seq > latestFullscreenSeq) {
    return 300 + inBand;
  }
  return inBand;
}

function raiseWindow(id: string) {
  const entry = windowEntries.get(id);
  if (!entry || entry.seq === windowSequence) return;
  entry.seq = ++windowSequence;
  if (entry.fullscreen) entry.fullscreenSeq = entry.seq;
  emitRegistryChange();
}

/* ------------------------------------------------------------------ */

interface WindowPosition {
  x: number;
  y: number;
}

interface WebSession {
  /** Quem tinha o foco ao abrir, para devolver ao fechar. */
  opener: HTMLElement | null;
  /** Deslocamento da cascata, consumido na primeira centralização. */
  cascade: number;
  focusInside: boolean;
  initialFocusDone: boolean;
  /** Sequência de camada de antes da tela cheia, para restaurar exata. */
  preFullscreenSeq: number | null;
}

function viewportSize() {
  if (typeof document === 'undefined') return { width: 1024, height: 768 };
  return {
    width: document.documentElement.clientWidth,
    height: document.documentElement.clientHeight,
  };
}

/** Popup sempre inteiro dentro da janela, com margem pequena. */
function clampPosition(
  position: WindowPosition,
  panelWidth: number,
  panelHeight: number,
  viewport: { width: number; height: number },
): WindowPosition {
  const maxX = Math.max(POPUP_MARGIN, viewport.width - panelWidth - POPUP_MARGIN);
  const maxY = Math.max(POPUP_MARGIN, viewport.height - panelHeight - POPUP_MARGIN);
  return {
    x: Math.min(Math.max(position.x, POPUP_MARGIN), maxX),
    y: Math.min(Math.max(position.y, POPUP_MARGIN), maxY),
  };
}

function samePosition(a: WindowPosition, b: WindowPosition) {
  return Math.abs(a.x - b.x) < 0.5 && Math.abs(a.y - b.y) < 0.5;
}

function useIsWebWidth(): boolean {
  const [isWeb, setIsWeb] = useState(
    () => typeof window !== 'undefined' && window.matchMedia(WEB_QUERY).matches,
  );
  useEffect(() => {
    const query = window.matchMedia(WEB_QUERY);
    const onChange = (event: MediaQueryListEvent) => setIsWeb(event.matches);
    setIsWeb(query.matches);
    query.addEventListener('change', onChange);
    return () => query.removeEventListener('change', onChange);
  }, []);
  return isWeb;
}

/**
 * Identidade do painel para a cor quando quem chama não passa uma:
 * rótulo acessível (ou título) sem acento e sem números, para o
 * mesmo painel manter a cor entre capítulos. Cópia mínima de
 * `panelColorIdFromLabel` (panelColors.ts), para a casca não
 * importar o módulo de cores no pacote inicial.
 */
function panelColorSlug(label: string | undefined): string {
  const slug = (label ?? 'painel')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[0-9]+/g, '')
    .replace(/[^a-z]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return slug || 'painel';
}

/**
 * Casca comum de todas as janelas da plataforma DALET ESTUDOS.
 *
 * Celular (<1024px), exatamente como sempre: folha que abre
 * suavemente a partir da base da tela, contexto anterior visível ao
 * fundo com escurecimento e desfoque leve, alça com gestos de arraste
 * (expandir/fechar), botão de fechar, tecla Escape e rolagem interna
 * independente.
 *
 * Web (≥1024px): janela NÃO modal — sem borrão, sem escurecer e sem
 * camada atrás; o texto descoberto continua clicável, selecionável e
 * rolável, e clicar fora não fecha. Popup flutuante arrastável pelo
 * cabeçalho (ou gaveta à direita, uma por vez), tela cheia do app,
 * Esc só na janela focada e foco devolvido a quem abriu. Modo,
 * posição, tela cheia e altura da folha ficam salvos por painel
 * neste aparelho e voltam iguais ao reiniciar.
 */
export function DaletBottomSheet({
  isOpen,
  onClose,
  title,
  subtitle,
  subtitleClassName,
  size = 'lg',
  defaultExpanded = false,
  ariaLabel,
  headerExtra,
  panelColorId,
  footer,
  contentClassName = 'p-4 sm:p-5',
  bodyScroll = true,
  webBodyScroll,
  layer = 'sheet',
  webInitialMode = 'popup',
  webDrawerWidth,
  children,
}: DaletBottomSheetProps) {
  const isWeb = useIsWebWidth();
  const windowId = useId();
  // Cor de fundo deste painel (escolha do usuário, salva no aparelho).
  // O módulo de cores é preguiçoso como o seletor: a casca mora no
  // pacote inicial e não pode pesar a abertura do aplicativo. A cor
  // salva entra logo após abrir o painel, sem bloquear a leitura.
  const colorPanelId = panelColorId ?? panelColorSlug(ariaLabel ?? title);
  const [colorStyle, setColorStyle] = useState<
    ReturnType<typeof import('./panelColors').panelColorStyle> | undefined
  >(undefined);
  // Modo da cor do painel (claro/escuro) para o CSS resolver o
  // texto do Leitor e o `dark:` dentro do painel, não pelo tema.
  const [colorModo, setColorModo] = useState<'claro' | 'escuro' | undefined>(
    undefined,
  );
  useEffect(() => {
    let alive = true;
    let unsubscribe: (() => void) | undefined;
    void import('./panelColors').then((module) => {
      if (!alive) return;
      const apply = () => {
        const color = module.panelColorById(
          module.getPanelColorId(colorPanelId),
        );
        setColorStyle(color ? module.panelColorStyle(color) : undefined);
        setColorModo(color?.modo);
      };
      apply();
      unsubscribe = module.subscribePanelColorChanges(apply);
    });
    return () => {
      alive = false;
      unsubscribe?.();
    };
  }, [colorPanelId]);
  const colorPicker = (
    <Suspense fallback={null}>
      <PanelColorPicker panelId={colorPanelId} />
    </Suspense>
  );
  // Re-renderiza quando outra janela abre/fecha/sobe/troca de modo.
  useSyncExternalStore(subscribeRegistry, getRegistryVersion, getRegistryVersion);

  const [expanded, setExpanded] = useState(defaultExpanded);
  const [isDragging, setIsDragging] = useState(false);

  // Estado da sessão web (uma por abertura; modo/posição/tela cheia
  // restaurados da escolha salva do usuário, ver windowState.ts).
  const [webSession, setWebSession] = useState<number | null>(null);
  const [webMode, setWebMode] = useState<DaletWebWindowInitialMode>('popup');
  const [isFullscreen, setIsFullscreen] = useState(false);
  /** null = ainda não centralizado (abertura ou 1ª soltura da gaveta). */
  const [position, setPosition] = useState<WindowPosition | null>(null);
  const [isMoving, setIsMoving] = useState(false);
  const [viewport, setViewport] = useState(viewportSize);

  const dragStartRef = useRef<{ y: number; time: number } | null>(null);
  // Só fecha pelo fundo se o toque COMEÇOU no fundo. Sem isto, o toque
  // que abre o sheet no celular pode gerar um clique sintético logo em
  // seguida já com o fundo montado debaixo do dedo — o sheet abre e
  // fecha no mesmo gesto, parecendo que não abriu.
  const scrimPointerDownRef = useRef(false);
  const panelRef = useRef<HTMLDivElement | null>(null);
  // Lote 2 de velocidade (14 dez 2026): durante o arraste, o
  // deslocamento da folha (celular) e a posição do popup (web) são
  // aplicados direto no painel, via ref + requestAnimationFrame, sem
  // estado por movimento — o conteúdo da janela não re-renderiza a
  // cada pixel. O estado só confirma no início/fim do gesto, com os
  // mesmos limiares e velocidades de sempre.
  const sheetPanelRef = useRef<HTMLDivElement | null>(null);
  const dragOffsetRef = useRef(0);
  const dragFrameRef = useRef<number | null>(null);
  const moveFrameRef = useRef<number | null>(null);
  const sessionRef = useRef<WebSession | null>(null);
  const moveRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    origin: WindowPosition;
    current: WindowPosition;
    active: boolean;
  } | null>(null);
  // Lidos dentro de limpezas de efeito, onde as props já mudaram.
  const isOpenRef = useRef(isOpen);
  isOpenRef.current = isOpen;
  const isWebRef = useRef(isWeb);
  isWebRef.current = isWeb;
  const positionRef = useRef(position);
  // Durante o arraste do popup, positionRef guarda a posição
  // temporária aplicada no painel; não sobrescrever com o estado.
  if (!moveRef.current?.active) positionRef.current = position;

  useEffect(() => {
    if (isOpen) {
      // Altura da folha: a escolha salva do usuário manda; sem ela,
      // o padrão de quem chamou.
      setExpanded(loadWindowState(colorPanelId).expanded ?? defaultExpanded);
      setIsDragging(false);
      dragOffsetRef.current = 0;
      if (dragFrameRef.current !== null) {
        cancelAnimationFrame(dragFrameRef.current);
        dragFrameRef.current = null;
      }
      if (sheetPanelRef.current) {
        sheetPanelRef.current.style.transform = '';
      }
    }
  }, [isOpen, defaultExpanded, colorPanelId]);

  // Celular: Escape como sempre foi. Na web o Esc é tratado no painel
  // (só a janela focada responde), nunca numa escuta global.
  useEffect(() => {
    if (!isOpen || isWeb) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, isWeb, onClose]);

  /*
   * Sessão web: nasce ao abrir em ≥1024px (ou ao cruzar para a web com
   * a janela aberta — recentraliza, no modo inicial) e morre ao fechar
   * ou ao voltar para o celular. Em efeito de layout, antes da pintura:
   * o primeiro desenho já sai no modo e no lugar certos, sem piscar.
   * `webInitialMode`/`layer` são lidos só na abertura, de propósito.
   */
  useLayoutEffect(() => {
    if (!isOpen || !isWeb) return;

    const openPopups = [...windowEntries.values()].filter(
      (entry) => entry.mode === 'popup' && !entry.fullscreen,
    ).length;
    // Escolha salva do usuário (modo/posição/tela cheia) manda sobre
    // o padrão de abertura; gaveta ocupada abre como popup sem
    // roubar e sem apagar a escolha salva.
    const saved = loadWindowState(colorPanelId);
    const wantedMode = saved.mode ?? webInitialMode;
    const initialMode: DaletWebWindowInitialMode =
      wantedMode === 'drawer' && drawerOwnerId === null ? 'drawer' : 'popup';
    const entry: DaletWindowEntry = {
      id: windowId,
      layer,
      seq: ++windowSequence,
      mode: initialMode,
      fullscreen: saved.fullscreen === true,
      fullscreenSeq: saved.fullscreen === true ? windowSequence : 0,
      // Outra janela fixou a gaveta: esta volta a popup no lugar onde
      // estava (a posição fica guardada; gaveta inicial, sem posição,
      // centraliza na primeira soltura).
      demoteDrawer: () => setWebMode('popup'),
    };
    windowEntries.set(windowId, entry);
    if (initialMode === 'drawer') drawerOwnerId = windowId;

    const active = document.activeElement;
    sessionRef.current = {
      opener:
        active instanceof HTMLElement && active !== document.body ? active : null,
      cascade:
        initialMode === 'popup' ? Math.min(openPopups, 4) * CASCADE_STEP : 0,
      focusInside: false,
      initialFocusDone: false,
      preFullscreenSeq: null,
    };
    setWebMode(initialMode);
    setIsFullscreen(saved.fullscreen === true);
    setPosition(
      typeof saved.x === 'number' && typeof saved.y === 'number'
        ? { x: saved.x, y: saved.y }
        : null,
    );
    setIsMoving(false);
    setViewport(viewportSize());
    setWebSession(entry.seq);
    emitRegistryChange();

    return () => {
      const session = sessionRef.current;
      windowEntries.delete(windowId);
      if (drawerOwnerId === windowId) drawerOwnerId = null;
      sessionRef.current = null;
      moveRef.current = null;
      setWebSession(null);
      emitRegistryChange();
      // Devolução de foco: só ao fechar (ou desmontar) com o foco ainda
      // dentro — cruzar para o celular não mexe no foco, e se quem
      // fechou já colocou o foco em outro lugar, não roubamos de volta.
      const crossedToMobile = isOpenRef.current && !isWebRef.current;
      if (!crossedToMobile && session?.focusInside && session.opener) {
        const opener = session.opener;
        requestAnimationFrame(() => {
          const current = document.activeElement;
          if (
            opener.isConnected &&
            (current === null || current === document.body)
          ) {
            opener.focus({ preventScroll: true });
          }
        });
      }
    };
  }, [isOpen, isWeb, windowId, colorPanelId]);

  // Camada trocada com a janela aberta (raro): o registro acompanha.
  useLayoutEffect(() => {
    const entry = windowEntries.get(windowId);
    if (entry && entry.layer !== layer) {
      entry.layer = layer;
      emitRegistryChange();
    }
  }, [layer, windowId, webSession]);

  // Janela do navegador redimensionada: larguras e limites acompanham.
  useEffect(() => {
    if (webSession === null) return;
    const onResize = () =>
      setViewport((previous) => {
        const next = viewportSize();
        return previous.width === next.width && previous.height === next.height
          ? previous
          : next;
      });
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [webSession]);

  const isPopup = webSession !== null && webMode === 'popup' && !isFullscreen;

  /*
   * Centraliza na primeira vez (com a cascata) e depois só reajusta
   * para o popup continuar inteiro dentro da janela — ao redimensionar
   * o navegador, ao voltar da gaveta/tela cheia ou quando o conteúdo
   * muda de tamanho. Antes da pintura, sem piscar.
   */
  useLayoutEffect(() => {
    if (!isPopup) return;
    const panel = panelRef.current;
    if (!panel) return;
    const width = panel.offsetWidth;
    const height = panel.offsetHeight;
    if (position === null) {
      const session = sessionRef.current;
      const cascade = session?.cascade ?? 0;
      if (session) session.cascade = 0;
      setPosition(
        clampPosition(
          {
            x: (viewport.width - width) / 2 + cascade,
            y: (viewport.height - height) / 2 + cascade,
          },
          width,
          height,
          viewport,
        ),
      );
      return;
    }
    const clamped = clampPosition(position, width, height, viewport);
    if (!samePosition(clamped, position)) setPosition(clamped);
  }, [isPopup, position, viewport, webSession]);

  // Conteúdo que cresce ou encolhe depois de aberto (base que chega,
  // acordeão, etapa do seletor): reajusta sem laço — só mexe na
  // posição se o popup tiver saído da janela.
  useEffect(() => {
    if (!isPopup || typeof ResizeObserver === 'undefined') return;
    const panel = panelRef.current;
    if (!panel) return;
    const observer = new ResizeObserver(() => {
      // Arrastando: a posição temporária manda; o reajuste espera soltar.
      if (moveRef.current?.active) return;
      const current = positionRef.current;
      if (!current) return;
      const clamped = clampPosition(
        current,
        panel.offsetWidth,
        panel.offsetHeight,
        viewportSize(),
      );
      if (!samePosition(clamped, current)) setPosition(clamped);
    });
    observer.observe(panel);
    return () => observer.disconnect();
  }, [isPopup, webSession]);

  // Foco inicial da web: campo de texto visível quando houver (busca do
  // seletor, anotação), senão a própria janela — assim o Esc e as setas
  // sabem de qual janela são, sem rolar a página atrás.
  useLayoutEffect(() => {
    if (webSession === null) return;
    const session = sessionRef.current;
    const panel = panelRef.current;
    if (!session || !panel || session.initialFocusDone) return;
    session.initialFocusDone = true;
    // Conteúdo que já colocou o foco (autoFocus próprio) manda.
    if (panel.contains(document.activeElement)) return;
    const field = [
      ...panel.querySelectorAll<HTMLElement>(
        'input:not([type="hidden"]):not([type="checkbox"]):not([type="radio"]):not([type="range"]):not([type="file"]):not([type="button"]):not([type="submit"]):not(:disabled), textarea:not(:disabled), [contenteditable="true"]',
      ),
    ].find((candidate) => candidate.getClientRects().length > 0);
    (field ?? panel).focus({ preventScroll: true });
  }, [webSession]);

  // Identidade estável: consumidores do contexto não re-renderizam
  // só porque a casca renderizou de novo com o mesmo modo.
  const windowState = useMemo<DaletWindowState>(
    () =>
      !isWeb
        ? { mode: 'sheet', isWeb: false }
        : { mode: isFullscreen ? 'fullscreen' : webMode, isWeb: true },
    [isWeb, isFullscreen, webMode],
  );

  if (!isOpen) return null;
  const content =
    typeof children === 'function' ? children(windowState) : children;

  /* ------------------------- Celular ------------------------- */

  if (!isWeb) {
    const handlePointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
      const target = event.target as HTMLElement | null;
      if (target?.closest('button, a, input, select, textarea')) return;

      dragStartRef.current = {
        y: event.clientY,
        time: typeof performance !== 'undefined' ? performance.now() : Date.now(),
      };
      dragOffsetRef.current = 0;
      // A animação de entrada (fill both) venceria o transform do
      // arraste; desligar ao pegar a alça faz o painel acompanhar o
      // dedo, como o gesto sempre pretendeu.
      if (sheetPanelRef.current) {
        sheetPanelRef.current.style.animation = 'none';
      }
      setIsDragging(true);
      try {
        event.currentTarget.setPointerCapture(event.pointerId);
      } catch {
        // Ambientes sem suporte completo a setPointerCapture seguem normalmente
      }
    };

    const handlePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
      if (!dragStartRef.current) return;
      const deltaY = event.clientY - dragStartRef.current.y;
      dragOffsetRef.current =
        deltaY >= 0
          ? deltaY
          : // Resistência suave ao arrastar para cima antes de soltar para expandir
            Math.max(-28, deltaY * 0.28);
      if (dragFrameRef.current === null) {
        dragFrameRef.current = requestAnimationFrame(() => {
          dragFrameRef.current = null;
          const panel = sheetPanelRef.current;
          if (panel && dragStartRef.current) {
            panel.style.transform =
              dragOffsetRef.current !== 0
                ? `translate3d(0, ${dragOffsetRef.current}px, 0)`
                : '';
          }
        });
      }
    };

    const finishDrag = (event: ReactPointerEvent<HTMLDivElement>) => {
      if (!dragStartRef.current) return;
      const deltaY = event.clientY - dragStartRef.current.y;
      const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
      const elapsed = Math.max(1, now - dragStartRef.current.time);
      const velocity = deltaY / elapsed;

      dragStartRef.current = null;
      if (dragFrameRef.current !== null) {
        cancelAnimationFrame(dragFrameRef.current);
        dragFrameRef.current = null;
      }
      dragOffsetRef.current = 0;
      setIsDragging(false);
      // Devolve o transform no quadro seguinte, já com a transição
      // restaurada, para o painel voltar deslizando como antes —
      // sem re-renderizar o conteúdo durante o gesto.
      requestAnimationFrame(() => {
        if (!dragStartRef.current && sheetPanelRef.current) {
          sheetPanelRef.current.style.transform = '';
        }
      });

      try {
        if (event.currentTarget.hasPointerCapture(event.pointerId)) {
          event.currentTarget.releasePointerCapture(event.pointerId);
        }
      } catch {
        // Ignora erro se captura já foi liberada
      }

      if (deltaY <= -42 || (deltaY < -20 && velocity < -0.35)) {
        setExpanded(true);
        saveWindowState(colorPanelId, { expanded: true });
        return;
      }

      if (deltaY >= 96 || (deltaY >= 36 && velocity >= 0.45)) {
        onClose();
        return;
      }

      if (expanded && deltaY >= 42) {
        setExpanded(false);
        saveWindowState(colorPanelId, { expanded: false });
      }
    };

    const heightClasses = expanded
      ? 'h-[94dvh] max-h-[94dvh]'
      : 'max-h-[84dvh] sm:max-h-[82dvh]';

    // O sheet é renderizado por portal direto no <body>: antes ele nascia
    // dentro da área rolável do módulo (main#dalet-workspace, com
    // overflow-y-auto / overflow-x-hidden), então o `fixed inset-0`
    // dependia de nenhum ancestral criar contexto de empilhamento — no
    // celular o painel podia nascer preso/atrás de outra tela. No portal,
    // o `fixed` é sempre relativo à janela e o z-index vale de verdade.
    // `layer="top"` (z-80) fica acima de qualquer outro sheet (z-50),
    // do painel contextual (z-40) e do menu lateral (z-40).
    // `layer="max"` (z-100) é só o seletor de livros, acima até do 'top'.
    const layerClass =
      layer === 'max'
        ? 'z-[100]'
        : layer === 'top'
          ? 'z-[80]'
          : layer === 'study'
            ? 'z-[70]'
            : 'z-50';

    return createPortal(
      <div
        data-dalet-bottom-sheet="true"
        data-dalet-window-mode="sheet"
        className={`fixed inset-0 ${layerClass} flex items-end justify-center overflow-x-hidden sm:px-4`}
        role="dialog"
        aria-modal="true"
        aria-label={ariaLabel ?? title ?? 'Detalhes'}
      >
        {/* Fundo escurecido mantendo a tela anterior visível (sem blur de tela cheia: lote 2 de velocidade) */}
        <div
          className="dalet-bottom-sheet-scrim fixed inset-0 bg-[var(--dalet-scrim)]"
          onPointerDown={() => {
            scrimPointerDownRef.current = true;
          }}
          onClick={() => {
            if (!scrimPointerDownRef.current) return;
            scrimPointerDownRef.current = false;
            onClose();
          }}
          aria-hidden="true"
        />

        {/* Painel inferior responsivo */}
        <div
          ref={sheetPanelRef}
          style={colorStyle}
          data-dalet-panel-modo={colorModo}
          className={`dalet-bottom-sheet-panel relative z-10 flex w-full min-w-0 ${SIZE_CLASSES[size]} ${heightClasses} flex-col rounded-t-2xl bg-[var(--dalet-surface)] border-t border-x border-[var(--dalet-border-strong)] shadow-2xl overflow-hidden ${
            isDragging
              ? 'transition-none'
              : 'transition-[transform,height,max-height] duration-200 ease-out'
          }`}
        >
          <DaletWindowContext.Provider value={windowState}>
            {/* Alça superior de arraste e cabeçalho da janela */}
            <div
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={finishDrag}
              onPointerCancel={finishDrag}
              className="shrink-0 touch-none select-none border-b border-[var(--dalet-border)] bg-[var(--dalet-surface)]"
            >
              <div className="flex justify-center pt-2.5 pb-1 cursor-grab active:cursor-grabbing">
                <span
                  aria-hidden="true"
                  className="h-1.5 w-11 rounded-full bg-[var(--dalet-border-strong)]"
                />
              </div>

              <div className="flex items-center justify-between gap-3 px-4 pb-3 pt-1 sm:px-5">
                <div className="min-w-0 flex-1">
                  {subtitle && (
                    <p
                      className={
                        subtitleClassName ??
                        'text-[11px] font-medium tracking-[0.05em] text-[var(--dalet-gold-700)] truncate'
                      }
                    >
                      {subtitle}
                    </p>
                  )}
                  {title && (
                    <h3 className="font-dalet-display text-xl sm:text-2xl font-semibold text-[var(--dalet-olive-950)] truncate">
                      {title}
                    </h3>
                  )}
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  {headerExtra}
                  {colorPicker}

                  <button
                    type="button"
                    onClick={() =>
                      setExpanded((prev) => {
                        saveWindowState(colorPanelId, { expanded: !prev });
                        return !prev;
                      })
                    }
                    aria-label={expanded ? 'Restaurar altura' : 'Expandir janela'}
                    title={expanded ? 'Restaurar altura' : 'Expandir'}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-md text-[var(--dalet-ink-muted)] hover:bg-[var(--dalet-ivory)] hover:text-[var(--dalet-olive-950)] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
                  >
                    <DaletIcon name={expanded ? 'chevron-down' : 'chevron-up'} size={16} />
                  </button>

                  <button
                    type="button"
                    onClick={onClose}
                    aria-label="Fechar janela"
                    title="Fechar"
                    className="inline-flex h-9 w-9 items-center justify-center rounded-md text-[var(--dalet-ink-muted)] hover:bg-[var(--dalet-ivory)] hover:text-[var(--dalet-olive-950)] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
                  >
                    <DaletIcon name="close" size={17} />
                  </button>
                </div>
              </div>
            </div>

            {/* Área de conteúdo com rolagem interna independente */}
            <div
              className={`flex-1 min-h-0 min-w-0 ${
                bodyScroll
                  ? 'overflow-y-auto overflow-x-hidden overscroll-contain'
                  : 'flex flex-col overflow-hidden'
              } ${contentClassName}`}
            >
              {content}
            </div>

            {footer && (
              <div className="shrink-0 border-t border-[var(--dalet-border)] bg-[var(--dalet-surface-subtle)] px-4 py-3 sm:px-5">
                {footer}
              </div>
            )}
          </DaletWindowContext.Provider>
        </div>
      </div>,
      document.body,
    );
  }

  /* --------------------------- Web --------------------------- */

  // A sessão nasce no efeito de layout, antes da pintura.
  if (webSession === null) return null;

  const toggleMode = () => {
    const entry = windowEntries.get(windowId);
    if (webMode === 'popup') {
      // Uma gaveta por vez: fixar esta devolve a anterior a popup, no
      // lugar onde ela estava.
      if (drawerOwnerId !== null && drawerOwnerId !== windowId) {
        const previous = windowEntries.get(drawerOwnerId);
        if (previous) {
          previous.mode = 'popup';
          previous.demoteDrawer();
        }
      }
      drawerOwnerId = windowId;
      if (entry) entry.mode = 'drawer';
      setWebMode('drawer');
    } else {
      if (drawerOwnerId === windowId) drawerOwnerId = null;
      if (entry) entry.mode = 'popup';
      setWebMode('popup');
    }
    saveWindowState(colorPanelId, {
      mode: webMode === 'popup' ? 'drawer' : 'popup',
    });
    emitRegistryChange();
  };

  const enterFullscreen = () => {
    const entry = windowEntries.get(windowId);
    const session = sessionRef.current;
    if (entry && session) {
      session.preFullscreenSeq = entry.seq;
      entry.fullscreen = true;
      entry.seq = ++windowSequence;
      entry.fullscreenSeq = entry.seq;
    }
    setIsFullscreen(true);
    saveWindowState(colorPanelId, { fullscreen: true });
    emitRegistryChange();
  };

  const exitFullscreen = () => {
    const entry = windowEntries.get(windowId);
    const session = sessionRef.current;
    if (entry) {
      entry.fullscreen = false;
      // Modo, posição e tamanho já ficaram guardados; a camada volta
      // à sequência exata de antes (o reajuste à janela é do efeito
      // de centralização/limites, logo em seguida).
      if (session?.preFullscreenSeq != null) entry.seq = session.preFullscreenSeq;
    }
    if (session) session.preFullscreenSeq = null;
    setIsFullscreen(false);
    saveWindowState(colorPanelId, { fullscreen: false });
    emitRegistryChange();
  };

  // Esc só nesta janela (o evento só chega aqui se o foco estiver
  // dentro dela): tela cheia restaura primeiro, depois fecha. Esc já
  // tratado pelo conteúdo — campo de busca com texto limpa a busca,
  // composição de acento etc. — é respeitado.
  const handlePanelKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (event.key !== 'Escape' || event.defaultPrevented) return;
    if (event.nativeEvent.isComposing) return;
    const target = event.target as HTMLElement | null;
    if (
      target instanceof HTMLInputElement &&
      target.type === 'search' &&
      target.value
    ) {
      return;
    }
    event.preventDefault();
    event.stopPropagation();
    if (isFullscreen) exitFullscreen();
    else onClose();
  };

  // Arrastar: só o cabeçalho, fora de controles, botão principal,
  // mouse/toque/caneta, com limiar e captura do ponteiro. Sem
  // redimensionar pelas bordas.
  const handleHeaderPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!isPopup || !position || !event.isPrimary || event.button !== 0) return;
    const target = event.target as HTMLElement | null;
    if (
      target?.closest(
        'button, a, input, select, textarea, [role="button"], [contenteditable="true"]',
      )
    ) {
      return;
    }
    moveRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      origin: position,
      current: position,
      active: false,
    };
    try {
      event.currentTarget.setPointerCapture(event.pointerId);
    } catch {
      // Sem captura, o arraste segue enquanto o ponteiro estiver no cabeçalho
    }
  };

  const handleHeaderPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const move = moveRef.current;
    const panel = panelRef.current;
    if (!move || !panel || event.pointerId !== move.pointerId) return;
    const deltaX = event.clientX - move.startX;
    const deltaY = event.clientY - move.startY;
    if (!move.active) {
      if (Math.hypot(deltaX, deltaY) < DRAG_THRESHOLD) return;
      move.active = true;
      setIsMoving(true);
    }
    event.preventDefault();
    const next = clampPosition(
      { x: move.origin.x + deltaX, y: move.origin.y + deltaY },
      panel.offsetWidth,
      panel.offsetHeight,
      viewport,
    );
    move.current = next;
    positionRef.current = next;
    if (moveFrameRef.current === null) {
      moveFrameRef.current = requestAnimationFrame(() => {
        moveFrameRef.current = null;
        const currentPanel = panelRef.current;
        const currentMove = moveRef.current;
        if (currentPanel && currentMove?.active) {
          currentPanel.style.left = `${currentMove.current.x}px`;
          currentPanel.style.top = `${currentMove.current.y}px`;
        }
      });
    }
  };

  const finishMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const move = moveRef.current;
    if (!move || event.pointerId !== move.pointerId) return;
    moveRef.current = null;
    if (moveFrameRef.current !== null) {
      cancelAnimationFrame(moveFrameRef.current);
      moveFrameRef.current = null;
    }
    if (move.active) {
      // Confirma a posição final uma única vez, já aplicada no painel.
      const panel = panelRef.current;
      if (panel) {
        panel.style.left = `${move.current.x}px`;
        panel.style.top = `${move.current.y}px`;
      }
      positionRef.current = move.current;
      setPosition(move.current);
      saveWindowState(colorPanelId, { x: move.current.x, y: move.current.y });
    }
    setIsMoving(false);
    try {
      if (event.currentTarget.hasPointerCapture(event.pointerId)) {
        event.currentTarget.releasePointerCapture(event.pointerId);
      }
    } catch {
      // Ignora erro se captura já foi liberada
    }
  };

  // Cabeçalho focável: setas movem o popup, Shift anda mais.
  const handleHeaderKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (!isPopup || !position || event.target !== event.currentTarget) return;
    const step = event.shiftKey ? 50 : 10;
    const deltas: Record<string, WindowPosition> = {
      ArrowLeft: { x: -step, y: 0 },
      ArrowRight: { x: step, y: 0 },
      ArrowUp: { x: 0, y: -step },
      ArrowDown: { x: 0, y: step },
    };
    const delta = deltas[event.key];
    const panel = panelRef.current;
    if (!delta || !panel) return;
    event.preventDefault();
    const next = clampPosition(
      { x: position.x + delta.x, y: position.y + delta.y },
      panel.offsetWidth,
      panel.offsetHeight,
      viewport,
    );
    setPosition(next);
    saveWindowState(colorPanelId, { x: next.x, y: next.y });
  };

  const isDrawer = webMode === 'drawer' && !isFullscreen;
  // Janelas longas (expandidas de nascença ou com rolagem própria do
  // conteúdo, que precisam de altura definida) abrem com ~90dvh; as
  // outras têm a altura do conteúdo, até ~86dvh.
  const tall = defaultExpanded || !(webBodyScroll ?? bodyScroll);
  const popupStyle = isFullscreen
    ? undefined
    : isDrawer
      ? {
          width: Math.min(webDrawerWidth ?? DRAWER_WIDTHS[size], viewport.width),
        }
      : {
          width: Math.min(POPUP_WIDTHS[size], viewport.width - POPUP_MARGIN * 2),
          // Antes da medição do efeito de layout, centro por CSS.
          left: position?.x ?? '50%',
          top: position?.y ?? '50%',
          transform: position ? undefined : 'translate(-50%, -50%)',
          ...(tall
            ? { height: `min(90dvh, calc(100dvh - ${POPUP_MARGIN * 2}px))` }
            : { maxHeight: `min(86dvh, calc(100dvh - ${POPUP_MARGIN * 2}px))` }),
        };

  const headerButtonClass =
    'inline-flex h-9 w-9 items-center justify-center rounded-md text-[var(--dalet-ink-muted)] hover:bg-[var(--dalet-ivory)] hover:text-[var(--dalet-olive-950)] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]';

  // Sem camada atrás: o portal é só a própria janela, então o texto
  // descoberto continua clicável, selecionável e rolável, e clicar
  // fora não fecha nada.
  return createPortal(
    <div
      ref={panelRef}
      data-dalet-bottom-sheet="true"
      data-dalet-window-mode={windowState.mode}
      role="dialog"
      aria-modal="false"
      aria-label={ariaLabel ?? title ?? 'Detalhes'}
      tabIndex={-1}
      onKeyDown={handlePanelKeyDown}
      onPointerDownCapture={() => raiseWindow(windowId)}
      onFocusCapture={() => {
        if (sessionRef.current) sessionRef.current.focusInside = true;
        raiseWindow(windowId);
      }}
      onBlurCapture={(event) => {
        // Blur da própria remoção (pai fechou a janela com o foco
        // dentro, ex.: escolher um versículo) não apaga o registro:
        // é ele que devolve o foco a quem abriu.
        if (!isOpenRef.current || !panelRef.current?.isConnected) return;
        if (
          sessionRef.current &&
          !panelRef.current.contains(event.relatedTarget as Node | null)
        ) {
          sessionRef.current.focusInside = false;
        }
      }}
      className={`fixed flex min-w-0 flex-col overflow-hidden bg-[var(--dalet-surface)] focus:outline-none ${
        isFullscreen
          ? 'dalet-window-fullscreen inset-0 h-dvh'
          : isDrawer
            ? 'dalet-window-drawer right-0 top-0 h-dvh border-l border-[var(--dalet-border-strong)]'
            : 'dalet-window-popup rounded-2xl border border-[var(--dalet-border-strong)] shadow-2xl'
      } ${isMoving ? 'dalet-window-moving' : ''}`}
      style={{ ...popupStyle, ...colorStyle, zIndex: daletWindowZIndex(windowId) }}
      data-dalet-panel-modo={colorModo}
    >
      <DaletWindowContext.Provider value={windowState}>
        {/* Cabeçalho: alça de arraste do popup, título não selecionável */}
        <div
          onPointerDown={handleHeaderPointerDown}
          onPointerMove={handleHeaderPointerMove}
          onPointerUp={finishMove}
          onPointerCancel={finishMove}
          onKeyDown={handleHeaderKeyDown}
          tabIndex={isPopup ? 0 : undefined}
          role={isPopup ? 'group' : undefined}
          aria-label={
            isPopup ? 'Cabeçalho da janela — arraste ou use as setas para mover' : undefined
          }
          className={`shrink-0 select-none border-b border-[var(--dalet-border)] bg-[var(--dalet-surface)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--dalet-gold-600)] ${
            isPopup ? 'touch-none cursor-grab' : ''
          }`}
        >
          <div className="flex items-center justify-between gap-3 px-5 py-3">
            <div className="min-w-0 flex-1">
              {subtitle && (
                <p
                  className={
                    subtitleClassName ??
                    'text-[11px] font-medium tracking-[0.05em] text-[var(--dalet-gold-700)] truncate'
                  }
                >
                  {subtitle}
                </p>
              )}
              {title && (
                <h3 className="font-dalet-display text-2xl font-semibold text-[var(--dalet-olive-950)] truncate">
                  {title}
                </h3>
              )}
            </div>

            <div className="flex items-center gap-1 shrink-0">
              {headerExtra}
              {colorPicker}

              {!isFullscreen && (
                <button
                  type="button"
                  onClick={toggleMode}
                  aria-label={
                    isDrawer
                      ? 'Soltar como janela flutuante'
                      : 'Fixar como gaveta à direita'
                  }
                  title={
                    isDrawer
                      ? 'Soltar como janela flutuante'
                      : 'Fixar como gaveta à direita'
                  }
                  className={headerButtonClass}
                >
                  <DaletIcon name={isDrawer ? 'window-popup' : 'window-drawer'} size={16} />
                </button>
              )}

              <button
                type="button"
                onClick={isFullscreen ? exitFullscreen : enterFullscreen}
                aria-label={isFullscreen ? 'Restaurar janela' : 'Tela cheia'}
                title={isFullscreen ? 'Restaurar janela' : 'Tela cheia'}
                className={headerButtonClass}
              >
                <DaletIcon
                  name={isFullscreen ? 'restore-window' : 'fullscreen'}
                  size={15}
                />
              </button>

              <button
                type="button"
                onClick={onClose}
                aria-label="Fechar janela"
                title="Fechar"
                className={headerButtonClass}
              >
                <DaletIcon name="close" size={17} />
              </button>
            </div>
          </div>
        </div>

        {/* Conteúdo selecionável, com rolagem interna independente */}
        <div
          className={`flex-1 min-h-0 min-w-0 ${
            (webBodyScroll ?? bodyScroll)
              ? 'overflow-y-auto overflow-x-hidden overscroll-contain'
              : 'flex flex-col overflow-hidden'
          } ${contentClassName}`}
        >
          {content}
        </div>

        {footer && (
          <div className="shrink-0 border-t border-[var(--dalet-border)] bg-[var(--dalet-surface-subtle)] px-5 py-3">
            {footer}
          </div>
        )}
      </DaletWindowContext.Provider>
    </div>,
    document.body,
  );
}
