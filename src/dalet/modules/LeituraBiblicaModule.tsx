import { abrirCentroPalavra, abrirLeitura, abrirPorId, abrirStrong, normalizarBookIdCanonico } from '../core/destinos';
import { reconhecerIdNomeNoTexto } from '../nomes/nomesIndiceLeve';
import { radioLigada } from '../player/radioDalet';
import { classeAcimaDaRadio, useRadioLigada } from '../player/useRadioLigada';
import { ASSISTANT_PREFILL_KEY } from '../assistant/contracts';
import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type Dispatch,
  type SetStateAction,
} from 'react';
import { DaletButton, DaletIcon } from '../ui';
import { DaletBackArrow } from '../ui/DaletBackArrow';
import type { VerseAnnotation } from '../components/VerseStudyPanel';
import type { WordStudyContext } from '../components/WordStudySheet';
import { ReaderChapterHeader } from '../components/reader/ReaderChapterHeader';
import { ReaderVerseList } from '../components/reader/ReaderVerseList';
const TelaDivididaOriginal = lazy(() => import('../components/reader/TelaDivididaOriginal'));
// Menu de layouts do Workspace preguiçoso: só no Estudo ligado; o
// Leitor simples nunca o baixa. Montado aqui (entrada compõe) e
// entregue ao cabeçalho pelo encaixe menuWorkspace (lote 7).
const WorkspaceLayoutMenu = lazy(() =>
  import('../workspace/WorkspaceLayoutMenu').then((m) => ({
    default: m.WorkspaceLayoutMenu,
  })),
);
import { usePanelContext } from '../workspace/usePanelContext';
import { useWorkspaceLeitor } from '../workspace/useWorkspaceLeitor';
import { WORKSPACE_ALL_MODULES } from '../workspace/workspaceRegistro';
import { WorkspaceArea } from '../workspace/WorkspaceArea';
import {
  MAX_FONT_SIZE,
  MIN_FONT_SIZE,
  interlinearShowFromPrefs,
  makeVerseKey,
  proximaSelecaoBarrinha,
  type ReaderStudyToolRequest,
} from '../components/reader/readerShared';
import { recursosLeitorDoModo, useModoApp } from '../core/modoApp';
import {
  FERRAMENTAS_ANOTACAO,
  barraAnotacoesCompacta,
  categoriaMarca,
  faixaVersiculos,
  ferramentaDoModo,
  sanearCategoriaMarca,
  sanearEstiloMarca,
  strongValido,
  type EstiloMarca,
  type FerramentaAnotacao,
  type ItemAnotacao,
  type MarcaMeta,
} from '../core/anotacoesBarra';
import { oneOf, usePersistedState } from '../core/usePersistedState';
import {
  applyReaderHeadingColor,
  applyReaderLinkedColor,
  applyReaderJesusWordsColor,
  applyReaderStrongAboveColor,
  applyReaderTextColor,
  readerVerseGapBasePx,
  loadReaderDisplayPrefs,
  loadReaderStudyMode,
  persistReaderDisplayPrefs,
  persistReaderStudyMode,
  type ReaderDisplayPrefs,
} from '../services/readerDisplayPrefs';
import { marcadoresCapituloLeitor } from '../data/marcadoresLeitorIndice';
import type { VerseStrongOccurrence } from '../services/wordStudyService';
import { parseBibleReference } from '../services/advancedSearchService';
import type { ReaderInterlinearChapter } from '../services/readerInterlinearService';
import {
  BIBLICAL_BOOKS,
  VERSE_HIGHLIGHT_OPTIONS,
  type BiblicalBook,
  type ReaderVerse,
  type VerseHighlightTone,
} from '../data/biblicalBooks';
import {
  BIBLE_TRANSLATIONS,
  getBiblicalTextService,
  type BibleTranslationId,
} from '../services/biblicalTextService';
import {
  READER_STORAGE_KEYS,
  loadReaderFavorites,
  loadReaderHighlights,
  loadReaderHistory,
  loadReaderNotes,
  loadReaderPosition,
  loadReaderWordHighlights,
  persistClearHistory,
  persistFavoriteToggle,
  persistHighlightChange,
  persistHistoryVisit,
  persistNoteChange,
  persistReaderPosition,
  persistWordHighlightChange,
  type ReaderFavoriteEntry,
  type ReaderHistoryEntry,
  type ReaderPositionState,
} from '../services/readerPersistenceService';
import type { ChapterAudioStatus } from '../components/ChapterAudioBar';
import {
  audioPositionMatches,
  createPendingAudioAdvance,
  decideAudioChapterEnd,
  getNextAudioSpeed,
  isChapterSpeechSupported,
  listPortugueseVoices,
  loadChapterAudioPosition,
  loadChapterAudioPreferences,
  nextAudioChapter,
  normalizeVerseForSpeech,
  persistChapterAudioPosition,
  persistChapterAudioPreferences,
  pickPreferredPortugueseVoice,
  type ChapterAudioPosition,
  type ChapterAudioPreferences,
} from '../services/chapterAudioService';
import { useDaletHomeTheme } from '../services/homeTheme';
import {
  definirTelaLimpaLeitor,
  useTelaLimpaLeitor,
} from '../services/telaLimpaLeitor';
import { setReaderNarrationState } from '../services/readerMusicService';
import {
  MusicStatusButton,
  NarrationStatusButton,
} from '../components/PlaybackStatusIcons';
import {
  headingsForChapter,
  loadSectionHeadings,
  type SectionHeading,
} from '../services/sectionHeadingsService';
import { publishStudyHandoff } from '../services/studyContextBridge';
import type { DaletModuleId, DaletModuleProps } from '../types/navigation';
import type { BuscaDestino } from '../busca/buscaTipos';
import { parseDestinoLeitor } from '../busca/buscaDestino';
import {
  useCtrlKPalavraNaBiblia,
  usePalavraNaBiblia,
} from '../busca/usePalavraNaBiblia';

// Busca universal sob demanda: só baixa ao abrir.
const BuscaUniversalSheet = lazy(() =>
  import('../busca/BuscaUniversalSheet').then((m) => ({
    default: m.BuscaUniversalSheet,
  })),
);

// Resposta à pergunta na busca da lupa (21 dez 2026): painel do
// Assistente composto aqui, na entrada; só baixa se houver pergunta.
const RespostaPerguntaBusca = lazy(() =>
  import('../assistant/RespostaPerguntaBusca').then((m) => ({
    default: m.RespostaPerguntaBusca,
  })),
);

// Concordância da palavra (lupa do Leitor), também sob demanda.
const PalavraNaBibliaHost = lazy(() =>
  import('../busca/PalavraNaBibliaSheet').then((m) => ({
    default: m.PalavraNaBibliaHost,
  })),
);

// Aba "Sentidos" (sistema semântico isolado, camada 1): painel
// preguiçoso composto aqui, pelo contrato do core, para a busca não
// importar a ferramenta semântica. Só baixa ao abrir a aba.
const SentidosPanel = lazy(() =>
  import('../semantica/SentidosPanel').then((m) => ({
    default: m.SentidosPanel,
  })),
);

// Peças avançadas do Leitor preguiçosas (lote 3 do Modo Simples):
// cartões técnicos, ferramentas, painel de estudo e significado
// simples só baixam quando a cara certa do Leitor os pede. Abrir o
// Leitor simples não baixa Workspace, comentários nem ferramentas.
const ReaderChapterCards = lazy(() =>
  import('../components/reader/ReaderChapterCards').then((m) => ({
    default: m.ReaderChapterCards,
  })),
);
// Editor completo do Caderno no lápis do versículo: preguiçoso,
// só baixa ao anotar (pacote inicial sem o Caderno).
const ReaderCadernoVersiculo = lazy(() =>
  import('../components/reader/ReaderCadernoVersiculo').then((m) => ({
    default: m.ReaderCadernoVersiculo,
  })),
);
const ReaderToolsRail = lazy(() =>
  import('../components/reader/ReaderToolsRail').then((m) => ({
    default: m.ReaderToolsRail,
  })),
);
const ReaderToolsMenu = lazy(() =>
  import('../components/reader/ReaderToolsMenu').then((m) => ({
    default: m.ReaderToolsMenu,
  })),
);
const ReaderStudyPanel = lazy(() =>
  import('../components/reader/ReaderStudyPanel').then((m) => ({
    default: m.ReaderStudyPanel,
  })),
);
// Corte de peso (29 dez 2026): folhas, barra de áudio e lateral web
// fora do caminho inicial — texto e controles essenciais primeiro.
// Folhas/áudio montam ao abrir e ficam montados (fechamento intacto);
// a lateral só existe na web e entra com reserva de largura igual.
const ReaderSheets = lazy(() =>
  import('../components/reader/ReaderSheets').then((m) => ({ default: m.ReaderSheets })),
);
const ChapterAudioBar = lazy(() =>
  import('../components/ChapterAudioBar').then((m) => ({ default: m.ChapterAudioBar })),
);
const ReaderWebSidebar = lazy(() =>
  import('../components/reader/ReaderWebSidebar').then((m) => ({ default: m.ReaderWebSidebar })),
);
const SignificadoSimplesSheet = lazy(() =>
  import('../components/reader/SignificadoSimplesSheet').then((m) => ({
    default: m.SignificadoSimplesSheet,
  })),
);

// Verbete completo do dicionário de nomes (redesign DALET | NOMES,
// 21 dez 2026): tocar num nome reconhecido no texto abre esta
// folha sobre o capítulo, sem sair do ponto de leitura. O
// reconhecimento usa o índice leve (nomesIndiceLeve, cerca de
// 17 KB); a folha e a base completa (cerca de 712 KB) só baixam
// no toque num nome — nada de pré-carga em tempo ocioso
// (desempenho, 24 dez 2026).
const carregarNomeVerbeteSheet = () =>
  import('../nomes/NomeVerbeteCompleto');
const NomeVerbeteSheet = lazy(() =>
  carregarNomeVerbeteSheet().then((m) => ({
    default: m.NomeVerbeteSheet,
  })),
);

// Barra de anotações sob demanda: só aparece no modo anotação,
// que nasce desligado. Baixa só ao entrar no modo — nada em
// segundo plano (desempenho, 24 dez 2026).
const carregarBarraAnotacoes = () =>
  import('../components/reader/ReaderAnnotationBar');
const ReaderAnnotationBar = lazy(() =>
  carregarBarraAnotacoes().then((m) => ({
    default: m.ReaderAnnotationBar,
  })),
);

/** Compartilhar versículo: texto + referência (antes só a referência). */
/** Mapas vazios estáveis enquanto a faixa interlinear carrega. */
const EMPTY_TOKENS_BY_VERSE = new Map();

const avisoCarregando = (texto: string) => (
  <p
    role="status"
    className="fixed bottom-24 left-1/2 z-50 max-w-[calc(100vw-16px)] -translate-x-1/2 rounded-full text-center bg-[var(--dalet-surface)] px-4 py-2 text-sm text-[var(--dalet-ink)] shadow-lg"
  >
    {texto}
  </p>
);
const EMPTY_MEANING_BY_CODE = new Map<string, string>();

export function buildVerseShareText(reference: string, verseText: string): string {
  const text = verseText.trim();
  return text ? `"${text}"\n${reference}` : reference;
}

export default function LeituraBiblicaModule({
  selectedTool,
  onSelectTool,
  onNavigateModule,
  onGoBack,
  initialDestino,
  destinoRequestNonce,
}: DaletModuleProps) {
  // Modo do aplicativo (lotes 1–3 do Modo Simples): simples é a
  // Bíblia limpa; estudo abre o avançado. O interruptor do
  // Workspace continua dentro do Estudo, na sessão.
  const { modo: modoApp, setModo: setModoApp } = useModoApp();
  const recursos = recursosLeitorDoModo(modoApp);
  const modoSimples = modoApp === 'simples';
  const [telaDividida, setTelaDividida] = useState<boolean>(() => {
    try { return localStorage.getItem('dalet-tela-dividida-v1') === '1'; } catch { return false; }
  });
  // Bíblia de leitura escolhida na barra (Genildo, 30 dez 2026):
  // português, hebraico, grego ou aramaico como leitura principal
  // no Modo Estudo, sem precisar duplicar a tela. Escolha salva.
  const [bibliaLeitura, setBibliaLeitura] = useState<'portugues' | 'hebraico' | 'grego' | 'aramaico'>(() => {
    try {
      const v = localStorage.getItem('dalet-biblia-leitura-v1');
      if (v === 'hebraico' || v === 'grego' || v === 'aramaico') return v;
    } catch { /* aparelho sem armazenamento */ }
    return 'portugues';
  });
  const escolherBibliaLeitura = (v: 'portugues' | 'hebraico' | 'grego' | 'aramaico') => {
    setBibliaLeitura(v);
    try { localStorage.setItem('dalet-biblia-leitura-v1', v); } catch { /* segue sem guardar */ }
  };
  const [alturaPortugues, setAlturaPortugues] = useState<number>(() => {
    try { const v = Number(localStorage.getItem('dalet-tela-dividida-altura-v1')); return v >= 30 && v <= 70 ? v : 45; } catch { return 45; }
  });
  const [homeTheme, toggleHomeTheme, setHomeTheme] = useDaletHomeTheme();
  const bibleService = useMemo(() => getBiblicalTextService(), []);
  const [initialPosition] = useState<ReaderPositionState>(() => loadReaderPosition());

  const initialBook =
    BIBLICAL_BOOKS.find((b) => b.id === normalizarBookIdCanonico(initialPosition.bookId)) ??
    BIBLICAL_BOOKS.find((b) => b.id === 'gen') ??
    BIBLICAL_BOOKS[0];

  const [currentBook, setCurrentBook] = useState<BiblicalBook>(initialBook);
  const [currentChapter, setCurrentChapter] = useState<number>(
    Math.min(Math.max(1, initialPosition.chapter), initialBook.chapters),
  );
  const [selectedEditionId, setSelectedEditionId] = useState<BibleTranslationId>(
    initialPosition.translationId,
  );
  const [fontSizePx, setFontSizePx] = useState<number>(initialPosition.fontSizePx);
  // Leitor abre limpo (Genildo, 12 dez 2026): nada pré-selecionado.
  const [selectedVerseNumber, setSelectedVerseNumber] = useState<number | null>(
    null,
  );
  const [focusedVerseNumber, setFocusedVerseNumber] = useState<number | null>(
    null,
  );
  const pendingFocusScrollRef = useRef<number | null>(null);
  const [bookSelectorOpen, setBookSelectorOpen] = useState<boolean>(false);
  const [folhasJaAbertas, setFolhasJaAbertas] = useState<boolean>(false);
  const [audioBarJaAberta, setAudioBarJaAberta] = useState<boolean>(false);
  const [studyPanelOpen, setStudyPanelOpen] = useState<boolean>(false);
  const [verseScopeOpen, setVerseScopeOpen] = useState<boolean>(false);
  // Painéis acima do texto (PLANO-TELA-LEITURA.md): um por vez;
  // celular de baixo para cima, web à direita.
  const [studyToolRequest, setStudyToolRequest] =
    useState<ReaderStudyToolRequest | null>(null);
  // Menu da chave de boca (celular): todas as ferramentas de estudo.
  const [toolsMenuOpen, setToolsMenuOpen] = useState<boolean>(false);
  // Lupa do Leitor: concordância da palavra (Genildo, 14 dez 2026).
  const palavra = usePalavraNaBiblia(selectedEditionId);
  const abrirPalavraNaBiblia = palavra.abrir;
  // Busca universal no Leitor, sem perder a posição.
  const [buscaUniversalOpen, setBuscaUniversalOpen] = useState(false);
  const [buscaConsultaInicial, setBuscaConsultaInicial] = useState('');
  const abrirBuscaUniversal = (consulta = '') => {
    setBuscaConsultaInicial(consulta);
    setBuscaUniversalOpen(true);
  };
  const [panelTabRequest, setPanelTabRequest] = useState<{
    tab: 'contexto' | 'salvos' | 'historico';
    focusNote?: boolean;
    nonce: number;
  } | null>(null);
  const [typographyOpen, setTypographyOpen] = useState<boolean>(false);
  const [settingsOpen, setSettingsOpen] = useState<boolean>(false);
  // Modo Estudo (web): a escolha do interruptor fica salva neste
  // aparelho e volta igual ao reiniciar (regra de Genildo, 17 dez
  // 2026, substituindo o "só na sessão" de 14 dez). Sem escolha
  // salva, entra desligado, como sempre.
  const [studyMode, setStudyModeState] = useState<boolean>(() =>
    loadReaderStudyMode(),
  );
  const setStudyMode: Dispatch<SetStateAction<boolean>> = (action) => {
    setStudyModeState((prev) => {
      const next =
        typeof action === 'function'
          ? (action as (value: boolean) => boolean)(prev)
          : action;
      persistReaderStudyMode(next);
      return next;
    });
  };
  // No simples o Workspace nem existe: interruptor escondido e
  // motor nunca montado, mesmo se a sessão tinha ligado no Estudo.
  const studyModeEfetivo = recursos.workspace && studyMode;
  // Workspace do Modo Estudo: o arranjo atual fica salvo neste
  // aparelho e volta igual ao reiniciar; desligar não perde nada.
  // Ferramenta pedida de Livros e capítulos (Lote 4): entra no
  // ambiente existente, no painel que acompanha o principal.
  const [ambienteToolRequest, setAmbienteToolRequest] = useState<{
    moduleId: string;
    nonce: number;
  } | null>(null);
  const { config: workspaceConfig, setConfig: setWorkspaceConfig } =
    useWorkspaceLeitor({
      studyMode: studyModeEfetivo,
      studyToolRequest,
      clearStudyToolRequest: () => setStudyToolRequest(null),
      ambienteToolRequest,
      clearAmbienteToolRequest: () => setAmbienteToolRequest(null),
      contextVerseNumber: selectedVerseNumber ?? focusedVerseNumber ?? 1,
    });
  const [linkedWordKeys, setLinkedWordKeys] = useState<Set<string>>(
    () => new Set(),
  );
  // Número Strong acima da palavra (Aa): códigos confirmados por
  // palavra do capítulo, do mesmo mapa da pintura das ligadas.
  const [strongAboveCodes, setStrongAboveCodes] = useState<
    Map<string, string>
  >(() => new Map());

  // Trocar para o simples com ferramenta avançada aberta fecha o
  // avançado na hora, sem perder posição, favoritos nem anotações.
  useEffect(() => {
    if (!modoSimples) return;
    setToolsMenuOpen(false);
    setStudyToolRequest(null);
    setVerseScopeOpen(false);
    setWordStudy(null);
    setWordPanelRequest(null);
    palavra.fechar();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [modoSimples]);
  const [webSearchQuery, setWebSearchQuery] = useState<string>('');
  const [goToQuery, setGoToQuery] = useState<string>('');
  const [webSidebarNotice, setWebSidebarNotice] = useState<string | null>(
    null,
  );
  const [sidebarTestament, setSidebarTestament] = useState<'AT' | 'NT'>(
    initialBook.testament,
  );
  const [sidebarExpandedBookId, setSidebarExpandedBookId] = useState<
    string | null
  >(initialBook.id);
  const webSearchInputRef = useRef<HTMLInputElement | null>(null);
  // Menu Aa "LEITURA" (13 dez 2026): leitura limpa, letra, cor do
  // original, espaço entre linhas e marcadores — salvos no aparelho.
  const [displayPrefs, setDisplayPrefs] = useState<ReaderDisplayPrefs>(() =>
    loadReaderDisplayPrefs(),
  );
  const updateDisplayPrefs = (patch: Partial<ReaderDisplayPrefs>) => {
    setDisplayPrefs((prev) => {
      const next = { ...prev, ...patch };
      persistReaderDisplayPrefs(next);
      return next;
    });
  };
  useEffect(() => {
    applyReaderLinkedColor(displayPrefs.linkedColor);
  }, [displayPrefs.linkedColor]);
  useEffect(() => {
    applyReaderTextColor(displayPrefs.textColor);
  }, [displayPrefs.textColor]);
  useEffect(() => {
    applyReaderHeadingColor(displayPrefs.headingColor);
  }, [displayPrefs.headingColor]);
  useEffect(() => {
    applyReaderStrongAboveColor(displayPrefs.strongAboveWordColor);
  }, [displayPrefs.strongAboveWordColor]);
  useEffect(() => {
    applyReaderJesusWordsColor(displayPrefs.jesusWordsColor);
  }, [displayPrefs.jesusWordsColor]);
  // Palavras de Jesus em cor: base só carrega com a opção ligada
  // e livro do Novo Testamento (só o acionado carrega).
  const [jesusTrechosByVerse, setJesusTrechosByVerse] = useState<
    Record<string, [number, number][]>
  >({});
  useEffect(() => {
    if (!displayPrefs.jesusWords || currentBook.testament !== 'NT') {
      setJesusTrechosByVerse({});
      return;
    }
    let vivo = true;
    import('../services/palavrasJesus').then(async (mod) => {
      const base = await mod.carregarPalavrasJesus();
      if (vivo) {
        setJesusTrechosByVerse(
          mod.trechosDoCapitulo(base, currentBook.id, currentChapter),
        );
      }
    });
    return () => {
      vivo = false;
    };
  }, [
    displayPrefs.jesusWords,
    currentBook.id,
    currentBook.testament,
    currentChapter,
  ]);
  const toolbarPopoversRef = useRef<HTMLDivElement | null>(null);
  // Cabeçalho fixo no topo; cartões e texto rolam por baixo
  // (Genildo, 14 dez 2026). A altura medida alimenta o
  // scroll-margin dos versículos.
  const stickyHeaderRef = useRef<HTMLDivElement | null>(null);
  const [stickyHeaderHeight, setStickyHeaderHeight] = useState<number>(0);
  /*
   * Correção do celular (17 dez 2026): a barra de anotações vira
   * faixa compacta em coluna estreita ou tela baixa (celular em pé
   * e deitado, Workspace estreito). A largura medida é a do bloco
   * fixo — a largura real que a barra tem — e a altura é a da tela;
   * a decisão pura mora em `core/anotacoesBarra.ts`.
   */
  const [larguraBlocoFixo, setLarguraBlocoFixo] = useState<number>(() =>
    typeof window === 'undefined' ? 1280 : window.innerWidth,
  );
  const [alturaTela, setAlturaTela] = useState<number>(() =>
    typeof window === 'undefined' ? 800 : window.innerHeight,
  );
  const barraCompacta = barraAnotacoesCompacta(larguraBlocoFixo, alturaTela);
  useEffect(() => {
    const updateAltura = () => setAlturaTela(window.innerHeight);
    updateAltura();
    window.addEventListener('resize', updateAltura);
    window.addEventListener('orientationchange', updateAltura);
    return () => {
      window.removeEventListener('resize', updateAltura);
      window.removeEventListener('orientationchange', updateAltura);
    };
  }, []);
  useEffect(() => {
    const element = stickyHeaderRef.current;
    if (!element) return;
    const updateHeight = () => {
      const rect = element.getBoundingClientRect();
      const nextHeight = Math.ceil(rect.height);
      setStickyHeaderHeight((prev) =>
        prev === nextHeight ? prev : nextHeight,
      );
      const nextWidth = Math.round(rect.width);
      setLarguraBlocoFixo((prev) =>
        prev === nextWidth ? prev : nextWidth,
      );
    };
    updateHeight();
    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(updateHeight);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  const readerHeaderCollapsed = displayPrefs.headerCollapsed;
  const pendingHeaderToggleScrollRef = useRef<{
    scroller: HTMLElement;
    scrollTop: number;
    headerHeight: number;
  } | null>(null);
  /*
   * Compensação de rolagem quando o bloco fixo muda de altura
   * (recolher/expandir o cabeçalho, entrar/sair das anotações): o
   * versículo que estava na tela continua na tela, sem pulo.
   */
  const capturarRolagemCabecalho = () => {
    const element = stickyHeaderRef.current;
    if (!element) return;
    let scroller: HTMLElement | null = element.parentElement;
    while (scroller) {
      const overflowY = window.getComputedStyle(scroller).overflowY;
      if (overflowY === 'auto' || overflowY === 'scroll') break;
      scroller = scroller.parentElement;
    }
    const scrollElement =
      scroller ??
      (document.scrollingElement as HTMLElement | null) ??
      document.documentElement;
    pendingHeaderToggleScrollRef.current = {
      scroller: scrollElement,
      scrollTop: scrollElement.scrollTop,
      headerHeight: element.getBoundingClientRect().height,
    };
  };
  const compensarRolagemCabecalho = () => {
    const pending = pendingHeaderToggleScrollRef.current;
    const element = stickyHeaderRef.current;
    if (!pending || !element) return;
    pendingHeaderToggleScrollRef.current = null;
    if (pending.scrollTop <= 0) return;
    const heightDelta =
      element.getBoundingClientRect().height - pending.headerHeight;
    pending.scroller.scrollTop = Math.max(
      0,
      pending.scrollTop + heightDelta,
    );
  };
  const toggleReaderHeaderCollapsed = () => {
    capturarRolagemCabecalho();
    if (!readerHeaderCollapsed) {
      setTypographyOpen(false);
      setSettingsOpen(false);
    }
    updateDisplayPrefs({ headerCollapsed: !readerHeaderCollapsed });
  };
  useLayoutEffect(compensarRolagemCabecalho, [readerHeaderCollapsed]);
  // Tela limpa (30 dez 2026): estado próprio, salvo no aparelho,
  // sem mexer no cabeçalho recolhido/expandido que o usuário
  // deixou — sair da tela limpa devolve o cabeçalho como estava.
  const telaLimpa = useTelaLimpaLeitor();
  const alternarTelaLimpa = () => {
    capturarRolagemCabecalho();
    setTypographyOpen(false);
    setSettingsOpen(false);
    setToolsMenuOpen(false);
    definirTelaLimpaLeitor(!telaLimpa);
  };
  useLayoutEffect(compensarRolagemCabecalho, [telaLimpa]);
  useEffect(() => {
    if (!telaLimpa) return;
    const aoTeclar = (event: KeyboardEvent) => {
      if (event.key === 'Escape') definirTelaLimpaLeitor(false);
    };
    window.addEventListener('keydown', aoTeclar);
    return () => window.removeEventListener('keydown', aoTeclar);
  }, [telaLimpa]);

  const [verses, setVerses] = useState<ReaderVerse[]>([]);
  // De qual livro/capítulo/tradução são os versículos na tela: a
  // leitura contínua só retoma quando os do capítulo seguinte
  // chegam de verdade, nunca com os do capítulo anterior.
  const [versesLoadedFor, setVersesLoadedFor] = useState<string | null>(null);
  // Subtítulos de seção (Almeida 1911, domínio público, ortografia
  // atualizada), carregados por livro sob demanda.
  const [sectionHeadings, setSectionHeadings] = useState<SectionHeading[]>(
    [],
  );
  useEffect(() => {
    let active = true;
    loadSectionHeadings(currentBook.id).then((headings) => {
      if (active) setSectionHeadings(headings);
    });
    return () => {
      active = false;
    };
  }, [currentBook.id]);
  const chapterHeadings = useMemo(
    () => headingsForChapter(sectionHeadings, currentChapter),
    [sectionHeadings, currentChapter],
  );
  const [loadingChapter, setLoadingChapter] = useState<boolean>(true);
  const [chapterError, setChapterError] = useState<string | null>(null);
  const [chapterFromCache, setChapterFromCache] = useState<boolean>(false);
  const [reloadToken, setReloadToken] = useState<number>(0);

  const [highlightsByKey, setHighlightsByKey] = useState<
    Record<string, VerseHighlightTone>
  >(() => loadReaderHighlights());
  const [wordHighlightsByKey, setWordHighlightsByKey] = useState<
    Record<string, VerseHighlightTone>
  >(() => loadReaderWordHighlights());
  // Modo de anotações (modelo Strong): barra de ferramentas escura no
  // topo, marcador/borracha/desfazer e anotação escrita, com o texto
  // visível. Tudo fica neste aparelho, sem sincronização.
  const [annotationMode, setAnnotationMode] = useState<boolean>(false);
  // Ferramenta e cor do marcador são opções do usuário: voltam
  // iguais ao reiniciar. O modo ligado em si é passageiro.
  const [annotationTool, setAnnotationTool] =
    usePersistedState<FerramentaAnotacao>(
      'dalet-reader-annotation-tool-v1',
      'marker',
      oneOf(FERRAMENTAS_ANOTACAO),
    );
  // Opções da barra evoluída (Estudo): persistem como o usuário
  // deixou. Estilo/categoria/projeto/referência/Strong valem para
  // a próxima marca; a marca gravada guarda os seus na base única.
  const [annotationEstilo, setAnnotationEstilo] =
    usePersistedState<EstiloMarca>(
      'dalet-reader-annotation-estilo-v1',
      'marca',
      sanearEstiloMarca,
    );
  const [annotationCategoria, setAnnotationCategoria] =
    usePersistedState<string>(
      'dalet-reader-annotation-categoria-v1',
      '',
      sanearCategoriaMarca,
    );
  const [annotationProjetoId, setAnnotationProjetoId] =
    usePersistedState<string>('dalet-reader-annotation-projeto-v1', '');
  const [annotationRefCruzada, setAnnotationRefCruzada] =
    usePersistedState<string>('dalet-reader-annotation-refcruzada-v1', '');
  const [annotationStrong, setAnnotationStrong] =
    usePersistedState<string>('dalet-reader-annotation-strong-v1', '');
  const [faixaInicio, setFaixaInicio] = useState<number | null>(null);
  // Estilo/categoria das marcas já gravadas (base única, preguiçosa)
  // e projetos do Caderno para ligar a marca (Estudo).
  const [marcasMeta, setMarcasMeta] = useState<Record<string, MarcaMeta>>({});
  const [projetosCaderno, setProjetosCaderno] = useState<
    { id: string; titulo: string }[]
  >([]);
  const [annotationTone, setAnnotationTone] =
    usePersistedState<VerseHighlightTone>(
      'dalet-reader-annotation-tone-v1',
      'gold',
      oneOf(VERSE_HIGHLIGHT_OPTIONS.map((option) => option.id)),
    );
  const [annotationHelpOpen, setAnnotationHelpOpen] = useState<boolean>(false);
  // Alvo congelado ao abrir o editor do Caderno no versículo: na
  // web a janela não é modal e o Leitor atrás pode mudar sem a
  // anotação cair no versículo errado.
  const [cadernoVersiculoAlvo, setCadernoVersiculoAlvo] = useState<{
    bookId: string;
    bookName: string;
    chapter: number;
    verse: number;
    verseText: string;
    traducao: string;
  } | null>(null);
  // Desfazer/refazer em lote: uma faixa inteira desfaz de uma vez.
  type MudancaAnotacao = {
    kind: 'verse-highlight' | 'word-highlight' | 'favorite' | 'note';
    key: string;
    verseNumber: number;
    previousTone: VerseHighlightTone;
    nextTone: VerseHighlightTone;
    previousMeta: MarcaMeta | null;
    nextMeta: MarcaMeta | null;
    previousFavorite: boolean;
    nextFavorite: boolean;
    previousText?: string;
    nextText?: string;
    reference?: string;
    alvo?: { bookId: string; chapter: number; verse: number };
  };
  const [annotationUndoStack, setAnnotationUndoStack] = useState<
    MudancaAnotacao[][]
  >([]);
  const [annotationRedoStack, setAnnotationRedoStack] = useState<
    MudancaAnotacao[][]
  >([]);
  const [favoritesByKey, setFavoritesByKey] = useState<
    Record<string, ReaderFavoriteEntry>
  >(() => loadReaderFavorites());
  const [notesByKey, setNotesByKey] = useState<Record<string, VerseAnnotation>>(() =>
    loadReaderNotes(),
  );
  const [readingHistory, setReadingHistory] = useState<ReaderHistoryEntry[]>(() =>
    loadReaderHistory(),
  );
  const [storageNotice, setStorageNotice] = useState<string | null>(null);
  const [shareNotice, setShareNotice] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [selectedTerm, setSelectedTerm] = useState<string>('');
  // Estudo da palavra clicada (bottom sheet de baixo para cima).
  // Ficha da palavra no Ambiente de Estudo: pedido ao painel.
  const [wordPanelRequest, setWordPanelRequest] = useState<{
    context: WordStudyContext;
    initialStrongCode?: string | null;
    nonce: number;
  } | null>(null);
  const [wordStudy, setWordStudy] = useState<
    (WordStudyContext & { initialStrongCode?: string | null }) | null
  >(null);
  // Palavra clicada no texto principal (21 dez 2026): viaja no
  // contexto do Workspace para cada painel aberto responder à
  // palavra/Strong clicados, sem ficar estagnado no versículo
  // anterior. Só vale no livro/capítulo/versículo dela: clicar
  // outro versículo limpa a palavra do contexto (a ficha aberta
  // continua sendo da palavra dela, declarada no painel).
  const [palavraClicada, setPalavraClicada] = useState<{
    word: string;
    strongCode?: string;
    bookId: string;
    chapter: number;
    verse: number;
  } | null>(null);
  // Significado simples da palavra tocada (só no Modo Simples).
  const [significadoSimples, setSignificadoSimples] =
    useState<WordStudyContext | null>(null);
  // Verbete completo de nome reconhecido tocado no texto (21 dez
  // 2026): folha sobre o capítulo, nos dois modos; fechar volta ao
  // ponto exato, porque o Leitor nunca desmonta.
  const [nomeVerbeteAbertoId, setNomeVerbeteAbertoId] =
    useState<string | null>(null);
  // Ponto exato de leitura guardado ao ir do verbete de um nome
  // para uma referência em outro lugar do texto: o botão de
  // retorno devolve livro, capítulo, versículo em foco e
  // rolagem, sem perder onde estava (21 dez 2026).
  const radioTocando = useRadioLigada();
  const [retornoNomeVerbete, setRetornoNomeVerbete] = useState<{
    bookId: string;
    bookName: string;
    chapter: number;
    verse: number | null;
    scrollTop: number;
  } | null>(null);
  // Ocorrências dos Strong do versículo selecionado (painel de estudo).
  const [verseOccurrences, setVerseOccurrences] = useState<
    VerseStrongOccurrence[] | undefined
  >(undefined);
  const [verseOccurrencesLoading, setVerseOccurrencesLoading] =
    useState<boolean>(false);

  const hasSeededInitialHistoryRef = useRef(false);

  // Áudio do capítulo (Fase 3A — síntese de voz do aparelho).
  // Sessão e barra separadas (14 dez 2026): audioOpen é a sessão
  // ativa (versículo, destaque e rolagem seguem), audioBarVisible é
  // só a barra na tela. Esconder nunca pausa nem perde o lugar.
  const [audioOpen, setAudioOpen] = useState<boolean>(false);
  useEffect(() => { if (audioOpen) setAudioBarJaAberta(true); }, [audioOpen]);
  useEffect(() => {
    if (bookSelectorOpen || studyPanelOpen || verseScopeOpen || wordStudy) setFolhasJaAbertas(true);
  }, [bookSelectorOpen, studyPanelOpen, verseScopeOpen, wordStudy]);
  const [audioBarVisible, setAudioBarVisible] = useState<boolean>(true);
  const [audioStatus, setAudioStatus] = useState<ChapterAudioStatus>('idle');
  const [audioVerseNumber, setAudioVerseNumber] = useState<number | null>(null);
  const [audioError, setAudioError] = useState<string | null>(null);
  // Texto do fim honesto quando a leitura contínua chega ao fim da
  // Bíblia; null = fim de capítulo comum.
  const [audioFinishedMessage, setAudioFinishedMessage] =
    useState<string | null>(null);
  const [savedAudioPosition, setSavedAudioPosition] =
    useState<ChapterAudioPosition | null>(() => loadChapterAudioPosition());
  const [audioPrefs, setAudioPrefs] = useState<ChapterAudioPreferences>(() =>
    loadChapterAudioPreferences(),
  );
  const [audioVoices, setAudioVoices] = useState<SpeechSynthesisVoice[]>(() =>
    listPortugueseVoices(),
  );
  const playbackTokenRef = useRef(0);
  // Avanço automático armado no fim do capítulo (leitura contínua):
  // consumido quando os versículos do capítulo seguinte chegam;
  // pausar, parar/fechar ou trocar manualmente cancela.
  const pendingAudioAdvanceRef = useRef(createPendingAudioAdvance());
  const versesRef = useRef<ReaderVerse[]>(verses);
  const audioPrefsRef = useRef<ChapterAudioPreferences>(audioPrefs);
  const audioVoicesRef = useRef<SpeechSynthesisVoice[]>(audioVoices);
  versesRef.current = verses;
  audioPrefsRef.current = audioPrefs;
  audioVoicesRef.current = audioVoices;
  const rememberAudioPosition = (position: ChapterAudioPosition | null) => {
    setSavedAudioPosition(position);
    persistChapterAudioPosition(position);
  };

  // Menu lateral web acompanha o livro aberto (aba do testamento e
  // grade de capítulos do livro atual).
  useEffect(() => {
    setSidebarTestament(currentBook.testament);
    setSidebarExpandedBookId(currentBook.id);
  }, [currentBook.id, currentBook.testament]);

  // Palavras ligadas ao original e número Strong acima da palavra
  // (Aa, 20 dez 2026) leem o MESMO mapa de códigos confirmados do
  // capítulo, numa consulta só: pintar e numerar nunca divergem.
  // Os dois são do Modo Estudo (regra de Genildo, 26 dez 2026): no
  // Simples não pintam, não numeram e nem são buscados — mas a
  // preferência salva não é apagada e volta igual ao Estudo. A
  // pintura pede ainda leitura limpa desligada; o número vale mesmo
  // na leitura limpa, porque é interruptor próprio ligado de
  // propósito. Desligados os dois, nada é buscado e o texto fica
  // limpo. Palavra sem correspondência confirmada não entra no
  // mapa: fica sem pintura e sem número, sem inventar.
  const paintLinked =
    studyModeEfetivo &&
    workspaceConfig.paintLinkedWords &&
    !displayPrefs.cleanReading;
  const strongAboveEfetivo =
    recursos.numeroStrong && displayPrefs.strongAboveWord;
  // Prévia da ficha no hover da palavra (30 dez 2026): precisa do
  // mapa de códigos mesmo com o número acima desligado.
  const previaStrongEfetiva = recursos.numeroStrong && studyModeEfetivo;
  useEffect(() => {
    if (
      (!paintLinked && !strongAboveEfetivo && !previaStrongEfetiva) ||
      loadingChapter ||
      versesRef.current.length === 0
    ) {
      setLinkedWordKeys(new Set());
      setStrongAboveCodes(new Map());
      return;
    }
    let active = true;
    import('../services/wordStudyService')
      .then(({ fetchChapterWordStrongCodes }) =>
        fetchChapterWordStrongCodes(
          currentBook.id,
          currentChapter,
          versesRef.current.map((v) => ({ number: v.number, text: v.text })),
        ),
      )
      .then((codes) => {
        if (!active) return;
        setStrongAboveCodes(codes);
        setLinkedWordKeys(new Set(codes.keys()));
      })
      .catch(() => {
        if (!active) return;
        setLinkedWordKeys(new Set());
        setStrongAboveCodes(new Map());
      });
    return () => {
      active = false;
    };
  }, [
    paintLinked,
    strongAboveEfetivo,
    previaStrongEfetiva,
    loadingChapter,
    currentBook.id,
    currentChapter,
    selectedEditionId,
  ]);

  // Botão do original (א/α): faixa interlinear embaixo de cada
  // versículo. Capítulo inteiro numa carga só, com cache por
  // capítulo (readerInterlinearService); desligado, nada é buscado
  // e o texto fica limpo. A escolha fica salva no aparelho.
  const [interlinearChapter, setInterlinearChapter] = useState<{
    key: string;
    data: ReaderInterlinearChapter;
  } | null>(null);
  const [interlinearRetryToken, setInterlinearRetryToken] =
    useState<number>(0);
  const interlinearKey = `${currentBook.id}:${currentChapter}`;
  useEffect(() => {
    // No simples o original nem é buscado, mesmo com a preferência
    // salva ligada no Estudo.
    if (!recursos.interlinear || !displayPrefs.interlinear) return;
    let active = true;
    import('../services/readerInterlinearService')
      .then(({ fetchReaderInterlinearChapter }) =>
        fetchReaderInterlinearChapter(currentBook.id, currentChapter),
      )
      .then((data) => {
        if (!active) return;
        setInterlinearChapter({ key: interlinearKey, data });
      })
      .catch(() => {
        // Falha de carga do serviço: faixa fica sem dados, texto limpo.
      });
    return () => {
      active = false;
    };
  }, [
    recursos.interlinear,
    displayPrefs.interlinear,
    currentBook.id,
    currentChapter,
    interlinearKey,
    interlinearRetryToken,
  ]);
  const interlinearData =
    interlinearChapter?.key === interlinearKey
      ? interlinearChapter.data
      : null;

  // Lupa do Leitor nas duas caras: no Estudo abre a concordância
  // completa; no simples abre a busca simples de referência/palavra
  // (busca universal com destinos por modo, lote 4: resultado
  // avançado agrupado como convite ao Modo Estudo).
  const abrirBuscaDoLeitor = useCallback(
    (consulta = '') => {
      if (modoSimples) {
        setBuscaConsultaInicial(consulta);
        setBuscaUniversalOpen(true);
      } else if (consulta) {
        abrirPalavraNaBiblia(consulta);
      } else {
        abrirPalavraNaBiblia();
      }
    },
    [modoSimples, abrirPalavraNaBiblia],
  );
  useCtrlKPalavraNaBiblia(() => abrirBuscaDoLeitor());

  const reportWriteResult = (result: { ok: boolean; error?: string }) => {
    if (!result.ok) {
      setStorageNotice(
        'Não foi possível gravar no armazenamento local deste navegador. Os dados continuam disponíveis nesta sessão.',
      );
    } else if (storageNotice) {
      setStorageNotice(null);
    }
  };

  // Fecha popovers de tipografia e configurações ao clicar fora ou pressionar Escape
  useEffect(() => {
    if (!typographyOpen && !settingsOpen) return;

    const handlePointerDown = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null;
      // A folha do menu Aa no celular vive num portal fora do
      // cabeçalho: tocar nela não pode fechar o próprio menu.
      if (target?.closest('[data-dalet-bottom-sheet]')) return;
      if (
        toolbarPopoversRef.current &&
        !toolbarPopoversRef.current.contains(event.target as Node)
      ) {
        setTypographyOpen(false);
        setSettingsOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setTypographyOpen(false);
        setSettingsOpen(false);
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [typographyOpen, settingsOpen]);

  // Sincroniza quando outro micronúcleo solicita abrir uma referência específica no Leitor
  useEffect(() => {
    if (!selectedTool || selectedTool.targetModuleId !== 'leitura-biblica') return;
    const resolved = bibleService.resolveReference(selectedTool.title);
    if (!resolved) return;

    setCurrentBook(resolved.book);
    setCurrentChapter(resolved.chapter);
    setSelectedVerseNumber(null);
    setFocusedVerseNumber(resolved.verse);
    pendingFocusScrollRef.current = resolved.verse;
    setStudyPanelOpen(false);
    setVerseScopeOpen(false);

    const posRes = persistReaderPosition({
      bookId: resolved.book.id,
      chapter: resolved.chapter,
      translationId: selectedEditionId,
      selectedVerseNumber: resolved.verse,
      fontSizePx,
    });
    reportWriteResult(posRes.result);

    const histRes = persistHistoryVisit(
      {
        book: resolved.book,
        chapter: resolved.chapter,
        verse: resolved.verse,
        translationId: selectedEditionId,
      },
      readingHistory,
    );
    setReadingHistory(histRes.next);
    reportWriteResult(histRes.result);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bibleService, selectedTool]);

  // Sincroniza atualizações feitas em outras abas do mesmo navegador
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const handleStorage = (event: StorageEvent) => {
      if (event.key === READER_STORAGE_KEYS.highlights) {
        setHighlightsByKey(loadReaderHighlights());
      } else if (event.key === READER_STORAGE_KEYS.favorites) {
        setFavoritesByKey(loadReaderFavorites());
      } else if (event.key === READER_STORAGE_KEYS.notes) {
        setNotesByKey(loadReaderNotes());
      } else if (event.key === 'dalet_reader_word_highlights_v1') {
        setWordHighlightsByKey(loadReaderWordHighlights());
      } else if (event.key === READER_STORAGE_KEYS.history) {
        setReadingHistory(loadReaderHistory());
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  // Carrega sob demanda apenas o capítulo e tradução selecionados no Supabase (com cache e deduplicação)
  useEffect(() => {
    let active = true;
    setLoadingChapter(true);
    setChapterError(null);

    bibleService
      .getChapterVerses(currentBook.id, currentChapter, selectedEditionId)
      .then((chapterResult) => {
        if (!active) return;
        const mapped: ReaderVerse[] = chapterResult.verses.map((v) => ({
          number: v.verseNumber,
          text: v.text,
          isDemo: false,
          translationCode: chapterResult.translation.code,
          crossRefHints: [
            `Passagem oficial (${chapterResult.translation.code}): ${chapterResult.book.name} ${chapterResult.chapter}:${v.verseNumber}`,
            'Veja em Referências Cruzadas.',
          ],
        }));
        setVerses(mapped);
        setVersesLoadedFor(
          `${currentBook.id}:${currentChapter}:${selectedEditionId}`,
        );
        setChapterFromCache(chapterResult.fromCache);
        if (
          mapped.length === 0 &&
          pendingAudioAdvanceRef.current.matches(
            currentBook.id,
            currentChapter,
            selectedEditionId,
          )
        ) {
          // Capítulo seguinte veio vazio: para com aviso, sem travar.
          pendingAudioAdvanceRef.current.cancel();
          setAudioOpen(true);
          setAudioBarVisible(true);
          setAudioVerseNumber(null);
          setAudioError(
            'Não foi possível carregar o próximo capítulo. A leitura parou aqui.',
          );
          setAudioStatus('error');
        }
        // Nunca pré-selecionar versículo ao carregar o capítulo: a tela
        // abre só com o texto. Só limpa seleção/foco que não existam
        // neste capítulo (ex.: troca de tradução).
        setSelectedVerseNumber((prev) =>
          prev && mapped.some((v) => v.number === prev) ? prev : null,
        );
        setFocusedVerseNumber((prev) =>
          prev && mapped.some((v) => v.number === prev) ? prev : null,
        );
        if (pendingFocusScrollRef.current !== null) {
          const target = pendingFocusScrollRef.current;
          pendingFocusScrollRef.current = null;
          window.setTimeout(() => {
            document
              .getElementById(`dalet-verse-${target}`)
              ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
          }, 60);
        }
        if (!hasSeededInitialHistoryRef.current && mapped.length > 0) {
          hasSeededInitialHistoryRef.current = true;
          const existing = loadReaderHistory();
          if (existing.length === 0) {
            const histRes = persistHistoryVisit(
              {
                book: chapterResult.book,
                chapter: chapterResult.chapter,
                verse: mapped[0]?.number ?? null,
                translationId: chapterResult.translation.code,
              },
              [],
            );
            setReadingHistory(histRes.next);
            reportWriteResult(histRes.result);
          }
        }
      })
      .catch((err) => {
        if (!active) return;
        if (
          pendingAudioAdvanceRef.current.matches(
            currentBook.id,
            currentChapter,
            selectedEditionId,
          )
        ) {
          // Falha ao carregar o capítulo seguinte da leitura
          // contínua: para com aviso honesto, sem silêncio travado.
          pendingAudioAdvanceRef.current.cancel();
          setAudioOpen(true);
          setAudioBarVisible(true);
          setAudioVerseNumber(null);
          setAudioError(
            'Não foi possível carregar o próximo capítulo. A leitura parou aqui.',
          );
          setAudioStatus('error');
        }
        setVerses([]);
        setChapterError(
          err instanceof Error
            ? err.message
            : 'Falha ao carregar o capítulo bíblico.',
        );
      })
      .finally(() => {
        if (active) setLoadingChapter(false);
      });

    return () => {
      active = false;
    };
  }, [bibleService, currentBook.id, currentChapter, selectedEditionId, reloadToken]);

  // Carrega vozes em português disponíveis no aparelho e cancela narração ao desmontar
  useEffect(() => {
    if (!isChapterSpeechSupported()) return;
    const syncVoices = () => {
      setAudioVoices(listPortugueseVoices());
    };
    syncVoices();
    window.speechSynthesis.addEventListener?.('voiceschanged', syncVoices);
    return () => {
      window.speechSynthesis.removeEventListener?.('voiceschanged', syncVoices);
      playbackTokenRef.current += 1;
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignora erro ao cancelar na desmontagem.
      }
    };
  }, []);

  // Música instrumental: abaixa durante a narração e empilha as
  // barras só quando a da voz está VISÍVEL (escondida, a música
  // desce ao lugar normal, mesmo com a voz tocando).
  useEffect(() => {
    setReaderNarrationState(
      audioStatus === 'playing' || audioStatus === 'loading',
      audioOpen && audioBarVisible,
    );
    return () => setReaderNarrationState(false, false);
  }, [audioStatus, audioOpen, audioBarVisible]);

  // Para a narração ao trocar de livro, capítulo ou tradução —
  // exceto na virada da leitura contínua, em que a sessão segue
  // para o capítulo seguinte sem exigir toque.
  useEffect(() => {
    if (
      pendingAudioAdvanceRef.current.matches(
        currentBook.id,
        currentChapter,
        selectedEditionId,
      )
    ) {
      return;
    }
    pendingAudioAdvanceRef.current.cancel();
    playbackTokenRef.current += 1;
    if (isChapterSpeechSupported()) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignora erro ao cancelar na troca de passagem.
      }
    }
    setAudioOpen(false);
    setAudioBarVisible(true);
    setAudioStatus('idle');
    setAudioVerseNumber(null);
    setAudioError(null);
    setAudioFinishedMessage(null);
  }, [currentBook.id, currentChapter, selectedEditionId]);

  // Pausa a narração do capítulo se o usuário abrir a pronúncia de uma palavra no original
  useEffect(() => {
    if (!wordStudy || (audioStatus !== 'playing' && audioStatus !== 'loading')) return;
    playbackTokenRef.current += 1;
    if (isChapterSpeechSupported()) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // noop
      }
    }
    pendingAudioAdvanceRef.current.cancel();
    setAudioStatus('paused');
  }, [wordStudy, audioStatus]);

  // Rola suavemente para manter o versículo narrado visível na tela
  useEffect(() => {
    if (
      audioStatus !== 'playing' ||
      audioVerseNumber === null ||
      studyPanelOpen ||
      palavra.open ||
      bookSelectorOpen ||
      wordStudy !== null
    ) {
      return;
    }
    const el = document.getElementById(`dalet-verse-${audioVerseNumber}`);
    el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, [
    audioStatus,
    audioVerseNumber,
    studyPanelOpen,
    palavra.open,
    bookSelectorOpen,
    wordStudy,
  ]);

  // Versículos na tela são mesmo os do livro/capítulo/tradução
  // atuais (durante uma carga, ainda são os do capítulo anterior).
  const chapterVersesReady = () =>
    versesLoadedFor ===
    `${currentBook.id}:${currentChapter}:${selectedEditionId}`;

  const stopChapterAudio = (closeBar = true) => {
    // Parar/fechar cancela avanço automático pendente.
    pendingAudioAdvanceRef.current.cancel();
    playbackTokenRef.current += 1;
    if (isChapterSpeechSupported()) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // noop
      }
    }
    setAudioError(null);
    setAudioFinishedMessage(null);
    setAudioStatus('idle');
    setAudioBarVisible(true);
    if (closeBar) {
      setAudioOpen(false);
      setAudioVerseNumber(null);
    }
  };

  const pauseChapterAudio = () => {
    // Pausar cancela avanço automático pendente: nada de leitura
    // fantasma quando o capítulo seguinte terminar de carregar.
    pendingAudioAdvanceRef.current.cancel();
    playbackTokenRef.current += 1;
    if (isChapterSpeechSupported()) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // noop
      }
    }
    setAudioError(null);
    setAudioStatus('paused');
  };

  // `newSession` só no começo pelo cabeçalho: a continuação (versículo
  // seguinte, velocidade, voz) nunca faz a barra escondida reaparecer.
  const speakVerseAtIndex = (
    index: number,
    options?: { newSession?: boolean },
  ) => {
    if (radioLigada()) return;
    if (!isChapterSpeechSupported()) {
      setAudioOpen(true);
      setAudioBarVisible(true);
      setAudioStatus('unsupported');
      return;
    }

    const list = versesRef.current;
    if (index < 0 || index >= list.length) {
      playbackTokenRef.current += 1;
      // Fim do capítulo (leitura contínua, 17 dez 2026): ligada,
      // vira para o capítulo seguinte — inclusive de livro — e
      // segue lendo sem toque; desligada, para aqui, como antes.
      // No fim de Apocalipse para de forma honesta.
      const decision = decideAudioChapterEnd({
        continueNextChapter: audioPrefsRef.current.continueNextChapter,
        books: BIBLICAL_BOOKS,
        currentBookOrder: currentBook.order,
        currentChapter,
      });
      if (decision.kind === 'advance') {
        const nextBook = BIBLICAL_BOOKS.find(
          (book) => book.id === decision.target.bookId,
        );
        if (nextBook) {
          pendingAudioAdvanceRef.current.arm({
            bookId: nextBook.id,
            chapter: decision.target.chapter,
            editionId: selectedEditionId,
          });
          setAudioOpen(true);
          setAudioError(null);
          setAudioFinishedMessage(null);
          setAudioVerseNumber(null);
          setAudioStatus('loading');
          setCurrentBook(nextBook);
          setCurrentChapter(decision.target.chapter);
          setSelectedVerseNumber(null);
          setFocusedVerseNumber(null);
          setStudyPanelOpen(false);
          commitLocationAndHistory(nextBook, decision.target.chapter, 1);
          return;
        }
      }
      // Fim do capítulo: a retomada aponta para o capítulo
      // seguinte; no fim da Bíblia, limpa. Nunca volta ao início
      // do capítulo que acabou de terminar.
      if (decision.kind === 'finished-bible') {
        rememberAudioPosition(null);
      } else {
        const next = nextAudioChapter(
          BIBLICAL_BOOKS,
          currentBook.order,
          currentChapter,
        );
        rememberAudioPosition(
          next
            ? { ...next, verse: 1, editionId: selectedEditionId }
            : null,
        );
      }
      // Concluída não salta: escondida continua escondida, e os
      // fones apagados mostram o fim ao toque.
      setAudioFinishedMessage(
        decision.kind === 'finished-bible'
          ? 'Leitura concluída · fim da Bíblia'
          : null,
      );
      setAudioStatus('finished');
      return;
    }

    const target = list[index];
    const speechText = normalizeVerseForSpeech(target.text);
    if (!speechText) {
      speakVerseAtIndex(index + 1, options);
      return;
    }

    const token = ++playbackTokenRef.current;
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(speechText);
      const chosenVoice = pickPreferredPortugueseVoice(
        audioVoicesRef.current,
        audioPrefsRef.current.voiceURI,
      );
      if (chosenVoice) {
        utterance.voice = chosenVoice;
        utterance.lang = chosenVoice.lang;
      } else {
        utterance.lang = 'pt-BR';
      }
      utterance.rate = audioPrefsRef.current.rate;
      utterance.onend = () => {
        if (playbackTokenRef.current !== token) return;
        speakVerseAtIndex(index + 1);
      };
      utterance.onerror = (event) => {
        if (playbackTokenRef.current !== token) return;
        const code = (event as SpeechSynthesisErrorEvent | undefined)?.error;
        if (code === 'interrupted' || code === 'canceled') {
          setAudioStatus('paused');
          return;
        }
        setAudioError('O aparelho interrompeu a síntese de voz.');
        // Erro faz a barra reaparecer: escondida, ninguém o veria.
        setAudioBarVisible(true);
        setAudioStatus('error');
      };

      rememberAudioPosition({
        bookId: currentBook.id,
        chapter: currentChapter,
        verse: target.number,
        editionId: selectedEditionId,
      });
      setAudioOpen(true);
      if (options?.newSession) setAudioBarVisible(true);
      setAudioError(null);
      setAudioFinishedMessage(null);
      setAudioVerseNumber(target.number);
      setAudioStatus('playing');
      window.speechSynthesis.speak(utterance);
    } catch {
      if (playbackTokenRef.current !== token) return;
      setAudioOpen(true);
      setAudioBarVisible(true);
      setAudioError('Não foi possível iniciar a voz do aparelho.');
      setAudioStatus('error');
    }
  };

  // Leitura contínua: os versículos do capítulo seguinte chegaram,
  // consome o avanço pendente (uma vez só) e segue lendo do
  // primeiro versículo, sem toque, com voz/velocidade/música como
  // estavam. Se pausou/parou/trocou no caminho, o pendente já foi
  // cancelado e nada toca sozinho.
  useEffect(() => {
    if (
      audioStatus !== 'loading' ||
      loadingChapter ||
      verses.length === 0 ||
      versesLoadedFor !==
        `${currentBook.id}:${currentChapter}:${selectedEditionId}`
    ) {
      return;
    }
    const taken = pendingAudioAdvanceRef.current.takeIfMatches(
      currentBook.id,
      currentChapter,
      selectedEditionId,
    );
    if (!taken) return;
    const resumeIdx = verses.findIndex((v) => v.number === (taken.verse ?? 1));
    speakVerseAtIndex(resumeIdx >= 0 ? resumeIdx : 0, { newSession: true });
    // speakVerseAtIndex lê refs e o capítulo atual; as dependências
    // acima são o gatilho certo (chegada dos versículos novos).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    audioStatus,
    loadingChapter,
    verses,
    versesLoadedFor,
    currentBook.id,
    currentChapter,
    selectedEditionId,
  ]);

  const handleToggleAudioFromHeader = () => {
    setTypographyOpen(false);
    setSettingsOpen(false);
    // Com sessão ativa, os fones só mostram/escondem a barra — nunca
    // pausam (pausar é na barra). Vale para tocando, pausada,
    // concluída e erro.
    if (audioOpen) {
      setAudioBarVisible((prev) => !prev);
      return;
    }
    if (loadingChapter || verses.length === 0 || !chapterVersesReady()) return;

    if (!isChapterSpeechSupported()) {
      setAudioOpen(true);
      setAudioBarVisible(true);
      setAudioStatus('unsupported');
      return;
    }

    const savedHere = audioPositionMatches(
      savedAudioPosition,
      currentBook.id,
      currentChapter,
      selectedEditionId,
    )
      ? savedAudioPosition?.verse
      : undefined;
    const startVerse =
      selectedVerseNumber ?? focusedVerseNumber ?? savedHere ?? verses[0]?.number ?? 1;
    const startIdx = verses.findIndex((v) => v.number === startVerse);
    speakVerseAtIndex(startIdx >= 0 ? startIdx : 0, { newSession: true });
  };

  const handleToggleAudioPlayPause = () => {
    if (audioStatus === 'loading') {
      pauseChapterAudio();
      return;
    }
    if (verses.length === 0 || !chapterVersesReady()) return;
    if (audioStatus === 'playing') {
      pauseChapterAudio();
      return;
    }
    const targetVerse =
      audioVerseNumber ?? selectedVerseNumber ?? focusedVerseNumber ?? verses[0]?.number ?? 1;
    const idx = verses.findIndex((v) => v.number === targetVerse);
    speakVerseAtIndex(idx >= 0 ? idx : 0);
  };

  const handleStartAudioFromVerse = (verseNumber: number) => {
    if (loadingChapter || verses.length === 0 || !chapterVersesReady()) return;
    const idx = verses.findIndex((v) => v.number === verseNumber);
    if (idx < 0) return;
    setFocusedVerseNumber(verseNumber);
    speakVerseAtIndex(idx, { newSession: true });
  };

  const handleResumeSavedAudio = () => {
    const saved = savedAudioPosition;
    if (!saved || radioLigada()) return;
    if (
      audioPositionMatches(saved, currentBook.id, currentChapter, selectedEditionId)
    ) {
      handleStartAudioFromVerse(saved.verse);
      return;
    }
    const book = BIBLICAL_BOOKS.find(
      (b) => b.id === normalizarBookIdCanonico(saved.bookId),
    );
    if (!book) {
      rememberAudioPosition(null);
      return;
    }
    const chapter = Math.min(Math.max(1, saved.chapter), book.chapters);
    const edition = BIBLE_TRANSLATIONS.some((t) => t.id === saved.editionId)
      ? (saved.editionId as BibleTranslationId)
      : selectedEditionId;
    pendingAudioAdvanceRef.current.arm({
      bookId: book.id,
      chapter,
      verse: saved.verse,
      editionId: edition,
    });
    setAudioOpen(true);
    setAudioBarVisible(true);
    setAudioError(null);
    setAudioFinishedMessage(null);
    setAudioVerseNumber(saved.verse);
    setAudioStatus('loading');
    setSelectedVerseNumber(null);
    setFocusedVerseNumber(saved.verse);
    setStudyPanelOpen(false);
    setCurrentBook(book);
    setCurrentChapter(chapter);
    setSelectedEditionId(edition);
    commitLocationAndHistory(book, chapter, saved.verse, edition);
  };

  const handleClearSavedAudio = () => rememberAudioPosition(null);

  const handleAudioPreviousVerse = () => {
    if (verses.length === 0 || !chapterVersesReady()) return;
    const currentIdx = verses.findIndex((v) => v.number === (audioVerseNumber ?? 1));
    const prevIdx = Math.max(0, (currentIdx >= 0 ? currentIdx : 0) - 1);
    if (audioStatus === 'playing') {
      speakVerseAtIndex(prevIdx);
    } else {
      setAudioVerseNumber(verses[prevIdx].number);
      rememberAudioPosition({
        bookId: currentBook.id,
        chapter: currentChapter,
        verse: verses[prevIdx].number,
        editionId: selectedEditionId,
      });
      setAudioError(null);
      setAudioStatus('paused');
    }
  };

  const handleAudioNextVerse = () => {
    if (verses.length === 0 || !chapterVersesReady()) return;
    const currentIdx = verses.findIndex((v) => v.number === (audioVerseNumber ?? 1));
    const nextIdx = Math.min(verses.length - 1, (currentIdx >= 0 ? currentIdx : 0) + 1);
    if (audioStatus === 'playing') {
      speakVerseAtIndex(nextIdx);
    } else {
      setAudioVerseNumber(verses[nextIdx].number);
      rememberAudioPosition({
        bookId: currentBook.id,
        chapter: currentChapter,
        verse: verses[nextIdx].number,
        editionId: selectedEditionId,
      });
      setAudioError(null);
      setAudioStatus('paused');
    }
  };

  const handleCycleAudioSpeed = () => {
    const nextRate = getNextAudioSpeed(audioPrefs.rate);
    const nextPrefs: ChapterAudioPreferences = { ...audioPrefs, rate: nextRate };
    audioPrefsRef.current = nextPrefs;
    setAudioPrefs(nextPrefs);
    persistChapterAudioPreferences(nextPrefs);
    if (audioStatus === 'playing' && audioVerseNumber !== null) {
      const idx = verses.findIndex((v) => v.number === audioVerseNumber);
      speakVerseAtIndex(idx >= 0 ? idx : 0);
    }
  };

  const handleSelectAudioVoice = (voiceURI: string | null) => {
    const nextPrefs: ChapterAudioPreferences = { ...audioPrefs, voiceURI };
    audioPrefsRef.current = nextPrefs;
    setAudioPrefs(nextPrefs);
    persistChapterAudioPreferences(nextPrefs);
    if (audioStatus === 'playing' && audioVerseNumber !== null) {
      const idx = verses.findIndex((v) => v.number === audioVerseNumber);
      speakVerseAtIndex(idx >= 0 ? idx : 0);
    }
  };

  const handleToggleContinueNextChapter = (value: boolean) => {
    const nextPrefs: ChapterAudioPreferences = {
      ...audioPrefs,
      continueNextChapter: value,
    };
    audioPrefsRef.current = nextPrefs;
    setAudioPrefs(nextPrefs);
    persistChapterAudioPreferences(nextPrefs);
    if (!value && audioStatus === 'loading') {
      // Desligar durante a virada cancela o avanço e pausa aqui.
      pendingAudioAdvanceRef.current.cancel();
      playbackTokenRef.current += 1;
      setAudioStatus('paused');
    }
  };

  const selectedVerse = useMemo(
    () => verses.find((v) => v.number === selectedVerseNumber) ?? null,
    [verses, selectedVerseNumber],
  );

  // Versículo de contexto das ferramentas da leitura: o selecionado,
  // senão o em foco, senão o primeiro do capítulo. Abrir o Leitor
  // continua limpo — isto não seleciona nem abre painel sozinho.
  const contextVerse =
    selectedVerse ??
    verses.find((v) => v.number === focusedVerseNumber) ??
    verses[0] ??
    null;
  // Conteúdo extra do capítulo (marcadores, Versículo Vivo, Até
  // onde o texto vai): só no Estudo, pelo índice leve de
  // marcadores (cerca de 4 KB). Abrir o Leitor não baixa mais os
  // comentários clássicos inteiros só para pintar marcador — a
  // base completa só baixa ao abrir o painel que mostra o texto
  // (desempenho, 24 dez 2026: só o acionado carrega).
  const contextVerseNumber = contextVerse?.number ?? null;
  const marcadores = useMemo(
    () =>
      modoSimples
        ? { extra: new Set<number>(), vivo: new Set<number>(), escopo: new Set<number>() }
        : marcadoresCapituloLeitor(currentBook.id, currentChapter),
    [modoSimples, currentBook.id, currentChapter],
  );
  const livingVerseAvailable =
    contextVerseNumber !== null && marcadores.vivo.has(contextVerseNumber);
  const verseScopeAvailable =
    contextVerseNumber !== null && marcadores.escopo.has(contextVerseNumber);
  const extraContentVerses = marcadores.extra;

  const currentEdition =
    BIBLE_TRANSLATIONS.find((item) => item.id === selectedEditionId) ??
    BIBLE_TRANSLATIONS[0];

  const selectedVerseKey =
    selectedVerse !== null
      ? makeVerseKey(currentBook.id, currentChapter, selectedVerse.number)
      : null;

  const isAtBeginning = currentBook.order === 1 && currentChapter === 1;
  const isAtEnd =
    currentBook.order === BIBLICAL_BOOKS.length &&
    currentChapter === currentBook.chapters;

  const commitLocationAndHistory = (
    book: BiblicalBook,
    chapter: number,
    verse: number | null,
    editionId: BibleTranslationId = selectedEditionId,
    nextFontSize: number = fontSizePx,
  ) => {
    const posRes = persistReaderPosition({
      bookId: book.id,
      chapter,
      translationId: editionId,
      selectedVerseNumber: verse,
      fontSizePx: nextFontSize,
    });
    reportWriteResult(posRes.result);

    const histRes = persistHistoryVisit(
      {
        book,
        chapter,
        verse,
        translationId: editionId,
      },
      readingHistory,
    );
    setReadingHistory(histRes.next);
    reportWriteResult(histRes.result);
  };

  const handleSelectLocation = (
    book: BiblicalBook,
    chapter: number,
    verse?: number,
    editionOverride?: BibleTranslationId,
  ) => {
    const targetEdition = editionOverride ?? selectedEditionId;
    const targetVerse = verse ?? null;
    setCurrentBook(book);
    setCurrentChapter(chapter);
    // Chegar a um versículo (seletor, busca, ocorrência, Descobrir,
    // favoritos/histórico) só destaca e rola até ele — propriedades só
    // aparecem quando Genildo toca no versículo.
    setSelectedVerseNumber(null);
    setFocusedVerseNumber(targetVerse);
    setStudyPanelOpen(false);
    setVerseScopeOpen(false);
    setStudyToolRequest(null);
    if (editionOverride) {
      setSelectedEditionId(editionOverride);
    }
    commitLocationAndHistory(book, chapter, targetVerse, targetEdition);

    if (verse) {
      // Se o capítulo já está carregado, rola agora; senão, o efeito de
      // carregamento consome o pedido quando os versículos chegarem.
      pendingFocusScrollRef.current = verse;
      window.setTimeout(() => {
        const el = document.getElementById(`dalet-verse-${verse}`);
        if (el) {
          pendingFocusScrollRef.current = null;
          el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }, 60);
    }
  };

  // Destino da busca no Leitor: versículo/comentário sem sair da
  // leitura; false = navegar para outro módulo.
  const abrirDestinoBusca = (destino: BuscaDestino): boolean => {
    if (destino.moduleId !== 'leitura-biblica') return false;
    const alvo = parseDestinoLeitor(destino.destino);
    if (!alvo) return false;
    const book = BIBLICAL_BOOKS.find((b) => b.id === normalizarBookIdCanonico(alvo.bookId));
    if (!book) return false;
    const chapter = Math.min(alvo.chapter, book.chapters);
    if (alvo.tipo === 'versiculo') {
      handleSelectLocation(book, chapter, alvo.verse, alvo.edition);
    } else if (alvo.tipo === 'ferramenta-estudo') {
      handleSelectLocation(book, chapter, alvo.verse, alvo.edition);
      // Só ferramenta real do registro abre no ambiente; id fora
      // dele abre só o capítulo, sem inventar painel. Ligar o
      // ambiente aqui é o toque explícito dele na ferramenta.
      const registrada = WORKSPACE_ALL_MODULES.some(
        (entry) => entry.id === alvo.ferramentaId,
      );
      if (registrada && !modoSimples && alvo.ferramentaId !== 'leitor') {
        setStudyMode(true);
        window.setTimeout(() => {
          setAmbienteToolRequest({
            moduleId: alvo.ferramentaId,
            nonce: Date.now(),
          });
        }, 80);
      } else if (registrada && !modoSimples) {
        setStudyMode(true);
      }
    } else {
      handleSelectLocation(book, chapter, alvo.verse);
      window.setTimeout(() => {
        setStudyToolRequest({ id: 'comentarios', scope: 'chapter', focusAuthorId: alvo.authorId });
      }, 80);
    }
    return true;
  };

  // Deep link da busca universal (ref:/comentario:) ao chegar ao Leitor.
  useEffect(() => {
    if (!initialDestino) return;
    abrirDestinoBusca({ moduleId: 'leitura-biblica', destino: initialDestino });
    // Só quando chega um pedido novo de seção.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialDestino, destinoRequestNonce]);

  const handlePreviousChapter = () => {
    if (isAtBeginning) return;
    if (currentChapter > 1) {
      const nextChap = currentChapter - 1;
      setCurrentChapter(nextChap);
      setSelectedVerseNumber(null);
      setFocusedVerseNumber(null);
      setStudyPanelOpen(false);
      commitLocationAndHistory(currentBook, nextChap, null);
      return;
    }
    const prevBook = BIBLICAL_BOOKS.find(
      (b) => b.order === currentBook.order - 1,
    );
    if (prevBook) {
      setCurrentBook(prevBook);
      setCurrentChapter(prevBook.chapters);
      setSelectedVerseNumber(null);
      setFocusedVerseNumber(null);
      setStudyPanelOpen(false);
      commitLocationAndHistory(prevBook, prevBook.chapters, null);
    }
  };

  const handleNextChapter = () => {
    if (isAtEnd) return;
    if (currentChapter < currentBook.chapters) {
      const nextChap = currentChapter + 1;
      setCurrentChapter(nextChap);
      setSelectedVerseNumber(null);
      setFocusedVerseNumber(null);
      setStudyPanelOpen(false);
      commitLocationAndHistory(currentBook, nextChap, null);
      return;
    }
    const nextBook = BIBLICAL_BOOKS.find(
      (b) => b.order === currentBook.order + 1,
    );
    if (nextBook) {
      setCurrentBook(nextBook);
      setCurrentChapter(1);
      setSelectedVerseNumber(null);
      setFocusedVerseNumber(null);
      setStudyPanelOpen(false);
      commitLocationAndHistory(nextBook, 1, null);
    }
  };

  const extractVerseSelectedTerm = (verseNumber?: number): string => {
    if (typeof window === 'undefined') return '';
    const selection = window.getSelection();
    if (!selection || selection.isCollapsed === true) return '';

    if (typeof verseNumber === 'number' && selection.anchorNode) {
      const verseEl = document.getElementById(`dalet-verse-${verseNumber}`);
      if (verseEl) {
        const anchorInside = verseEl.contains(selection.anchorNode);
        const focusInside = selection.focusNode
          ? verseEl.contains(selection.focusNode)
          : false;
        if (!anchorInside && !focusInside) {
          return '';
        }
      }
    }

    const normalized = selection.toString().replace(/\s+/g, ' ').trim();
    if (normalized.length > 0 && normalized.length <= 60) {
      return normalized;
    }
    return '';
  };

  // Quando o painel de estudo abre, carrega as ocorrências dos Strong
  // do versículo em toda a Bíblia (contagem de strong_entries + amostras
  // da concordância). É o "assunto do versículo" pedido por Genildo:
  // cada palavra com Strong do versículo, com seu total na Bíblia.
  //
  // Em duas etapas, como no WordStudySheet: primeiro tokens + contagens
  // (rápido) e depois as amostras em segundo plano — a seção não fica
  // presa esperando a amostra mais lenta (H0853, ~3,5 s) sem timeout.
  useEffect(() => {
    if (modoSimples || !studyPanelOpen || !selectedVerse) {
      setVerseOccurrences(undefined);
      return;
    }
    let active = true;
    setVerseOccurrencesLoading(true);
    import('../services/wordStudyService')
      .then(async ({ fetchVerseStrongTokens, enrichOccurrencesWithSamples }) => {
        const { occurrences } = await fetchVerseStrongTokens(
          currentBook.id,
          currentChapter,
          selectedVerse.number,
        );
        if (!active) return;
        setVerseOccurrences(occurrences);
        setVerseOccurrencesLoading(false);
        const enriched = await enrichOccurrencesWithSamples(occurrences);
        if (active) setVerseOccurrences(enriched);
      })
      .catch(() => {
        if (!active) return;
        setVerseOccurrences([]);
        setVerseOccurrencesLoading(false);
      });
    return () => {
      active = false;
    };
  }, [modoSimples, studyPanelOpen, selectedVerse, currentBook.id, currentChapter]);

  /**
   * Clicar no NÚMERO do versículo: só seleciona o versículo e mostra
   * a barrinha horizontal de propriedades logo abaixo dele (cores,
   * compartilhar, copiar, favoritar, anotar e o ícone de estudo).
   * NÃO abre aba/cartão subindo de baixo para cima — a tela de estudo
   * só abre quando a pessoa toca no ícone de estudo da barrinha.
   * Tocar de novo no mesmo versículo (número ou texto) fecha a
   * barrinha; tocar em outro troca a seleção para ele (correção
   * de 17 dez 2026 — antes o número nunca fechava).
   */
  const handleVerseNumberClick = (verseNumber: number) => {
    const nextSelected = proximaSelecaoBarrinha(
      selectedVerseNumber, verseNumber);
    setSelectedVerseNumber(nextSelected);
    setFocusedVerseNumber(nextSelected);
    setSelectedTerm('');
    const posRes = persistReaderPosition({
      bookId: currentBook.id,
      chapter: currentChapter,
      translationId: selectedEditionId,
      selectedVerseNumber: nextSelected,
      fontSizePx,
    });
    reportWriteResult(posRes.result);
  };

  /**
   * Clicar numa PALAVRA do versículo: abre o bottom sheet de estudo da
   * palavra (ocorrências na Bíblia, Strong no original, estudos
   * relacionados). Seleção de texto (toque longo) não abre o sheet.
   * wordContentIndex é o índice da palavra entre as palavras de
   * conteúdo do versículo — o sheet usa ele para sugerir o Strong
   * correspondente por posição (ver mapClickedWordToStrong).
   *
   * Redesign DALET | NOMES (21 dez 2026): palavra que é nome
   * reconhecido do dicionário de nomes abre o verbete completo
   * dele, nos dois modos. Toque no NÚMERO Strong
   * (origemToque 'numero-strong', inclusive faixa interlinear) e
   * palavra comum seguem exatamente o caminho de sempre, sem
   * duplicar: significado simples no Simples, ficha/painel no
   * Estudo. Nome sem verbete nesta edição não é reconhecido.
   */
  const openWordStudy = useCallback(
    (
      rawWord: string,
      verseNumber: number,
      verseText: string,
      initialStrongCode?: string,
      wordContentIndex?: number | null,
      origemToque?: 'palavra' | 'numero-strong',
    ) => {
    const selection = window.getSelection();
    if (selection && !selection.isCollapsed) return;
    // Palavra clicada abre o original dela — não as propriedades do
    // versículo. O versículo fica só em foco (destaque) ao fechar.
    setSelectedVerseNumber(null);
    setFocusedVerseNumber(verseNumber);
    setPalavraClicada({
      word: rawWord,
      strongCode: initialStrongCode || undefined,
      bookId: currentBook.id,
      chapter: currentChapter,
      verse: verseNumber,
    });
    const context: WordStudyContext = {
      word: rawWord,
      bookId: currentBook.id,
      bookName: currentBook.name,
      chapter: currentChapter,
      verse: verseNumber,
      verseText,
      translationLabel: currentEdition.shortLabel,
      wordContentIndex: wordContentIndex ?? null,
    };
    // Workspace ligado (22 dez 2026, print de Genildo): a resposta
    // ao clique ocorre SÓ nos painéis habilitados. Nome reconhecido
    // não abre folha de Nomes por cima e nenhum módulo fora dos
    // painéis é puxado: a palavra já viajou no contexto acima
    // (Nomes/Strong/Concordância/léxicos respondem se estiverem em
    // painel) e o pedido abaixo só atualiza a Ficha/Strong se já
    // estiverem num painel — o WorkspaceHost não cria painel novo.
    if (studyModeEfetivo) {
      setNomeVerbeteAbertoId(null);
      setWordStudy(null);
      setWordPanelRequest((prev) => ({
        context,
        initialStrongCode: initialStrongCode ?? null,
        nonce: (prev?.nonce ?? 0) + 1,
      }));
      return;
    }
    const abrirPalavraComoSempre = () => {
      // Modo Simples: toque na palavra abre o significado simples,
      // sem código Strong nem ficha completa.
      if (modoSimples) {
        setSignificadoSimples(context);
        return;
      }
      // Modo Estudo na web (15 dez 2026): a ficha abre num painel do
      // Ambiente, sem tela inteira e sem perder a posição. Fora dele,
      // popup na web e folha de baixo para cima no celular.
      if (
        studyModeEfetivo &&
        window.matchMedia('(min-width: 1024px)').matches
      ) {
        setWordPanelRequest((prev) => ({
          context,
          initialStrongCode: initialStrongCode ?? null,
          nonce: (prev?.nonce ?? 0) + 1,
        }));
        return;
      }
      setWordStudy({
        ...context,
        initialStrongCode: initialStrongCode ?? null,
      });
    };
    if (origemToque === 'palavra') {
      // Índice leve, decisão na hora: nome reconhecido abre o
      // verbete (a base completa baixa só agora, na folha);
      // palavra comum segue o caminho de sempre sem espera.
      const nomeId = reconhecerIdNomeNoTexto(rawWord);
      if (nomeId) {
        setNomeVerbeteAbertoId(nomeId);
      } else {
        abrirPalavraComoSempre();
      }
      return;
    }
    abrirPalavraComoSempre();
    },
    [
      currentBook.id,
      currentBook.name,
      currentChapter,
      currentEdition.shortLabel,
      modoSimples,
      studyModeEfetivo,
    ],
  );

  // Ações do verbete completo aberto sobre o texto: referência vai
  // ao versículo no próprio Leitor; Strong e vínculo abrem pelos
  // destinos que já existem (no Simples, o toque muda para o
  // Estudo, como já faz o significado simples ao abrir o estudo).
  const nomeVerbeteHostBridge = useMemo(
    () => ({
      openVerse: (referencia: {
        bookId: string;
        chapter: number;
        verse: number;
      }) => {
        const book = BIBLICAL_BOOKS.find((b) => b.id === normalizarBookIdCanonico(referencia.bookId));
        if (!book) return;
        // Guarda o ponto exato antes do salto, para o botão de
        // retorno devolver a leitura de onde ela saiu.
        setRetornoNomeVerbete({
          bookId: currentBook.id,
          bookName: currentBook.name,
          chapter: currentChapter,
          verse: focusedVerseNumber,
          scrollTop:
            document.getElementById('dalet-workspace')?.scrollTop ?? 0,
        });
        setNomeVerbeteAbertoId(null);
        handleSelectLocation(
          book,
          Math.min(referencia.chapter, book.chapters),
          referencia.verse,
        );
      },
      openStrong: (code: string) => {
        setNomeVerbeteAbertoId(null);
        if (modoSimples) setModoApp('estudo');
        onNavigateModule('dicionario-strong', abrirStrong(code));
      },
      openVinculo: (vinculo: {
        tipo: 'personagem' | 'povo' | 'genealogias' | 'atlas';
        id?: string;
      }) => {
        setNomeVerbeteAbertoId(null);
        if (modoSimples) setModoApp('estudo');
        if (vinculo.tipo === 'personagem' && vinculo.id) {
          onNavigateModule(
            'enciclopedia-personagens',
            abrirPorId('personagem', vinculo.id),
          );
        } else if (vinculo.tipo === 'povo' && vinculo.id) {
          onNavigateModule('povos-civilizacoes', abrirPorId('povo', vinculo.id));
        } else if (vinculo.tipo === 'genealogias') {
          onNavigateModule('genealogias-biblicas');
        } else if (vinculo.tipo === 'atlas') {
          onNavigateModule('atlas-biblico');
        }
      },
    }),
    // handleSelectLocation é recriado a cada render do módulo; o
    // bridge lê sempre o estado atual pelas dependências abaixo.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [modoSimples, onNavigateModule, setModoApp, selectedEditionId, currentBook, currentChapter, focusedVerseNumber],
  );

  // Volta ao ponto exato guardado ao sair do verbete de um nome
  // para uma referência: livro, capítulo, versículo em foco e
  // rolagem como estavam.
  const voltarAoPontoDoNome = () => {
    const retorno = retornoNomeVerbete;
    if (!retorno) return;
    const book = BIBLICAL_BOOKS.find((b) => b.id === normalizarBookIdCanonico(retorno.bookId));
    setRetornoNomeVerbete(null);
    if (!book) return;
    handleSelectLocation(book, retorno.chapter, retorno.verse ?? undefined);
    window.setTimeout(() => {
      void import('../components/retornoRevista').then(
        ({ rolarParaPontoExatoRevista }) =>
          rolarParaPontoExatoRevista(retorno.scrollTop),
      );
    }, 80);
  };

  const handleSelectVerse = (verseNumber: number) => {
    const capturedTerm = extractVerseSelectedTerm(verseNumber);
    const hasTextSelection = capturedTerm.length > 0;
    const nextSelected = hasTextSelection
      ? selectedVerseNumber
      : proximaSelecaoBarrinha(selectedVerseNumber, verseNumber);

    setSelectedVerseNumber(nextSelected);
    setFocusedVerseNumber(nextSelected);
    setSelectedTerm(hasTextSelection ? capturedTerm : '');

    // Toque simples na parte limpa do versículo só seleciona e mostra
    // a barrinha horizontal de propriedades logo abaixo do versículo
    // (cores, compartilhar, copiar, favoritar, anotar e o ícone de
    // estudo) — pedido de Genildo em 13 dez 2026, corrigindo a versão
    // anterior, que abria um cartão subindo de baixo para cima. A tela
    // de estudo só abre ao tocar no ícone de estudo da barrinha.
    // Seleção de texto (toque longo) não seleciona nem mostra a
    // barrinha, para não atrapalhar quem está copiando o texto.

    const posRes = persistReaderPosition({
      bookId: currentBook.id,
      chapter: currentChapter,
      translationId: selectedEditionId,
      selectedVerseNumber: nextSelected,
      fontSizePx,
    });
    reportWriteResult(posRes.result);

    if (nextSelected !== null && selectedVerseNumber !== nextSelected) {
      const histRes = persistHistoryVisit(
        {
          book: currentBook,
          chapter: currentChapter,
          verse: nextSelected,
          translationId: selectedEditionId,
        },
        readingHistory,
      );
      setReadingHistory(histRes.next);
      reportWriteResult(histRes.result);
    }
  };

  const handleCaptureVerseSelection = (verseNumber?: number) => {
    const capturedTerm = extractVerseSelectedTerm(verseNumber);
    if (!capturedTerm) return;

    setSelectedTerm(capturedTerm);
    // Selecionar texto (toque longo) não abre propriedades: o versículo
    // fica só em foco para as ferramentas saberem o contexto.
    if (typeof verseNumber === 'number' && focusedVerseNumber !== verseNumber) {
      setFocusedVerseNumber(verseNumber);
      const posRes = persistReaderPosition({
        bookId: currentBook.id,
        chapter: currentChapter,
        translationId: selectedEditionId,
        selectedVerseNumber: verseNumber,
        fontSizePx,
      });
      reportWriteResult(posRes.result);

      const histRes = persistHistoryVisit(
        {
          book: currentBook,
          chapter: currentChapter,
          verse: verseNumber,
          translationId: selectedEditionId,
        },
        readingHistory,
      );
      setReadingHistory(histRes.next);
      reportWriteResult(histRes.result);
    }
  };

  /*
   * Fechar a barrinha do versículo (correção de 17 dez 2026):
   * Escape fecha e tocar fora fecha, sem perder a troca para outro
   * versículo — toque em qualquer versículo ou na própria barrinha
   * não é "fora" (quem decide é o toque no versículo: mesmo fecha,
   * outro troca). Com folha/editor/popover aberto, Escape e toque
   * são daquela camada, não da barrinha atrás.
   */
  const barrinhaAberta = selectedVerseNumber !== null && !annotationMode;
  const camadaAcimaAberta =
    cadernoVersiculoAlvo !== null || typographyOpen || settingsOpen ||
    wordStudy !== null || significadoSimples !== null ||
    nomeVerbeteAbertoId !== null ||
    bookSelectorOpen || toolsMenuOpen || verseScopeOpen ||
    buscaUniversalOpen || studyPanelOpen || palavra.open;
  useEffect(() => {
    if (!barrinhaAberta || camadaAcimaAberta) return;
    const fecharBarrinha = () => {
      setSelectedVerseNumber(null);
      setFocusedVerseNumber(null);
      setSelectedTerm('');
      const posRes = persistReaderPosition({
        bookId: currentBook.id,
        chapter: currentChapter,
        translationId: selectedEditionId,
        selectedVerseNumber: null,
        fontSizePx,
      });
      reportWriteResult(posRes.result);
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || event.defaultPrevented ||
          event.isComposing) {
        return;
      }
      const target = event.target as HTMLElement | null;
      if (target?.closest(
        '[data-dalet-bottom-sheet], input, textarea, select, [contenteditable="true"]',
      )) {
        return;
      }
      fecharBarrinha();
    };
    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target as HTMLElement | null;
      if (!target || target === document.documentElement) return;
      // Versículo (número, texto, palavra) e a própria barrinha
      // decidem sozinhos: mesmo versículo fecha, outro troca,
      // destaque/favorito/anotar/Estudo & Exegese seguem funcionando.
      if (target.closest(
        '[data-dalet-verse-bar], [id^="dalet-verse-"], [data-dalet-bottom-sheet]',
      )) {
        return;
      }
      fecharBarrinha();
    };
    window.addEventListener('keydown', handleKeyDown);
    document.addEventListener('pointerdown', handlePointerDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('pointerdown', handlePointerDown);
    };
    // reportWriteResult/persistReaderPosition são estáveis na prática;
    // o efeito religa quando a barrinha ou a camada acima muda.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    barrinhaAberta, camadaAcimaAberta, currentBook.id, currentChapter,
    selectedEditionId, fontSizePx,
  ]);

  const handleOpenStudyTool = (
    targetModuleId: DaletModuleId,
    explicitTerm?: string,
  ) => {
    // Ferramenta avançada pedida no simples: a casca mostra o
    // convite ao Estudo (lote 2), sem baixar o módulo.
    if (modoSimples) {
      onNavigateModule(targetModuleId);
      return;
    }
    const contextVerse =
      selectedVerse ??
      verses.find((v) => v.number === focusedVerseNumber) ??
      null;
    if (!contextVerse) {
      onNavigateModule(targetModuleId);
      return;
    }

    const cleanTerm = (explicitTerm ?? selectedTerm).trim();
    const { tool } = publishStudyHandoff({
      sourceModuleId: 'leitura-biblica',
      targetModuleId,
      bookId: currentBook.id,
      bookName: currentBook.name,
      bookAbbr: currentBook.abbr,
      testament: currentBook.testament,
      chapter: currentChapter,
      verse: contextVerse.number,
      reference: `${currentBook.name} ${currentChapter}:${contextVerse.number}`,
      translationId: selectedEditionId,
      translationName: currentEdition.name,
      verseText: contextVerse.text,
      selectedTerm: cleanTerm || undefined,
    });

    onNavigateModule(targetModuleId);
    onSelectTool(tool);
  };

  const handleChangeHighlight = (tone: VerseHighlightTone, explicitVerseKey?: string) => {
    const targetKey = explicitVerseKey ?? selectedVerseKey;
    if (!targetKey) return;
    const { next, result } = persistHighlightChange(
      targetKey,
      tone,
      highlightsByKey,
    );
    setHighlightsByKey(next);
    reportWriteResult(result);
  };

  const handleToggleFavorite = (verseOverride?: ReaderVerse) => {
    const targetVerse = verseOverride ?? selectedVerse;
    if (!targetVerse) return;
    const targetKey = makeVerseKey(currentBook.id, currentChapter, targetVerse.number);
    const { next, result } = persistFavoriteToggle(
      targetKey,
      {
        bookId: currentBook.id,
        chapter: currentChapter,
        verse: targetVerse.number,
        reference: `${currentBook.name} ${currentChapter}:${targetVerse.number}`,
      },
      favoritesByKey,
    );
    setFavoritesByKey(next);
    reportWriteResult(result);
  };

  /**
   * A anotação do versículo é uma só: salvar numa tela antiga do
   * Leitor grava a chave antiga E espelha o texto puro na base
   * única do Caderno; salvar no editor do Caderno grava a base
   * única e espelha aqui. Texto igual não apaga a formatação.
   */
  const gravarNotaVersiculo = (
    key: string,
    reference: string,
    texto: string,
    alvo: { bookId: string; chapter: number; verse: number },
    versiculoTexto?: string,
  ) => {
    const trimmed = texto.trim();
    const { next, result } = persistNoteChange(
      key,
      trimmed
        ? {
            key,
            reference,
            text: trimmed,
            updatedAt: new Date().toISOString(),
          }
        : null,
      notesByKey,
    );
    setNotesByKey(next);
    reportWriteResult(result);
    void import('../core/cadernoBase')
      .then((caderno) => {
        const base = caderno.carregarCaderno();
        const nova = caderno.aplicarTextoVersiculo(base, {
          ...alvo,
          referencia: reference,
          versiculoTexto,
          texto: trimmed,
        });
        if (nova !== base) caderno.salvarCaderno(nova);
      })
      .catch(() => undefined);
  };

  const handleSaveNote = (text: string) => {
    if (!selectedVerseKey || !selectedVerse) return;
    gravarNotaVersiculo(
      selectedVerseKey,
      `${currentBook.name} ${currentChapter}:${selectedVerse.number}`,
      text,
      {
        bookId: currentBook.id,
        chapter: currentChapter,
        verse: selectedVerse.number,
      },
      selectedVerse.text,
    );
  };

  /** Lápis do versículo: editor completo do Caderno, ligado à referência. */
  const abrirAnotacaoVersiculo = (verseNumber: number) => {
    setCadernoVersiculoAlvo({
      bookId: currentBook.id,
      bookName: currentBook.name,
      chapter: currentChapter,
      verse: verseNumber,
      verseText: verses.find((v) => v.number === verseNumber)?.text ?? '',
      traducao: currentEdition.shortLabel,
    });
  };

  // Lugares do Atlas para o editor: só baixam ao buscar.
  const carregarLugaresAtlas = async () => {
    const [lugares, caderno] = await Promise.all([
      import('../atlas/biblePlacesData'),
      import('../core/cadernoBase'),
    ]);
    return lugares.BIBLE_PLACES.map(caderno.lugarOpcaoDeAtlas);
  };

  // ----- Modo de anotações (modelo Strong) -----
  const makeWordKey = (verseNumber: number, wordIndex: number) =>
    `${currentBook.id}:${currentChapter}:${verseNumber}:${selectedEditionId}:${wordIndex}`;

  const ferramentaEfetiva = ferramentaDoModo(annotationTool, modoApp);

  // Estilo/categoria/projetos vêm da base única, preguiçosa: o
  // Caderno não entra no pacote inicial do Leitor.
  const carregarMarcasDoCaderno = () => {
    void import('../core/cadernoBase')
      .then((caderno) => {
        const base = caderno.carregarCaderno();
        const mapa = caderno.mapaMarcasDaBase(base);
        setMarcasMeta(
          Object.fromEntries(
            Object.entries(mapa).map(([chave, meta]) => [
              chave,
              {
                estilo: sanearEstiloMarca(meta.estilo) ?? 'marca',
                categoria: sanearCategoriaMarca(meta.categoria) ?? '',
              },
            ]),
          ),
        );
        setProjetosCaderno(
          base.entradas
            .filter((e) => e.tipo === 'projeto' && !e.excluidoEm)
            .map((e) => ({ id: e.id, titulo: e.titulo || 'Projeto sem título' })),
        );
      })
      .catch(() => undefined);
  };
  // Base do Caderno só entra na abertura se já houver marca para
  // pintar; sem marca, só ao entrar no modo anotações.
  useEffect(() => {
    if (
      Object.keys(highlightsByKey).length > 0 ||
      Object.keys(wordHighlightsByKey).length > 0
    ) {
      carregarMarcasDoCaderno();
    }
    // Só na abertura: entrar no modo anotações recarrega.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const enterAnnotationMode = () => {
    capturarRolagemCabecalho();
    setSelectedVerseNumber(null);
    setTypographyOpen(false);
    setSettingsOpen(false);
    setStudyPanelOpen(false);
    setVerseScopeOpen(false);
    setStudyToolRequest(null);
    palavra.fechar();
    setWordStudy(null);
    setSignificadoSimples(null);
    setNomeVerbeteAbertoId(null);
    setAnnotationMode(true);
    carregarMarcasDoCaderno();
  };

  const exitAnnotationMode = () => {
    capturarRolagemCabecalho();
    setAnnotationMode(false);
    setAnnotationHelpOpen(false);
    setFaixaInicio(null);
  };
  // Entrar/sair das anotações muda a altura do bloco fixo (no
  // compacto, o cabeçalho do capítulo sai e fica só a faixa):
  // compensa a rolagem para o versículo não pular.
  useLayoutEffect(compensarRolagemCabecalho, [annotationMode]);

  const metaDaProximaMarca = (chave: string): MarcaMeta =>
    modoSimples
      ? (marcasMeta[chave] ?? { estilo: 'marca', categoria: '' })
      : { estilo: annotationEstilo, categoria: annotationCategoria };

  /** Espelha a marca na base única (estilo/categoria/etiqueta/projeto). */
  const espelharMarcaNoCaderno = (mudanca: MudancaAnotacao, tom: VerseHighlightTone, meta: MarcaMeta | null) => {
    if (mudanca.kind === 'favorite') return;
    const partes = mudanca.key.split(':');
    const bookId = partes[0] ?? currentBook.id;
    const chapter = Number(partes[1]) || currentChapter;
    const verse = mudanca.verseNumber;
    const livro = BIBLICAL_BOOKS.find((b) => b.id === bookId);
    const referencia = `${livro?.name ?? bookId} ${chapter}:${verse}`;
    void import('../core/cadernoBase')
      .then((caderno) => {
        const base = caderno.carregarCaderno();
        const tipoMarca = mudanca.kind === 'word-highlight' ? 'palavra' : 'versiculo';
        const nova = tom === 'none' || !meta
          ? caderno.removerMarcaDaBase(base, mudanca.key, tipoMarca)
          : caderno.aplicarMarcaNaBase(base, {
              chave: mudanca.key,
              tipoMarca,
              bookId,
              chapter,
              verse,
              referencia,
              cor: tom,
              estilo: meta.estilo,
              categoria: meta.categoria,
              etiqueta: categoriaMarca(meta.categoria)?.etiqueta ?? '',
              projetoId: modoSimples ? null : (annotationProjetoId || null),
              referenciaCruzada: modoSimples ? '' : annotationRefCruzada.trim(),
              strong: !modoSimples && strongValido(annotationStrong)
                ? annotationStrong.trim().toUpperCase()
                : '',
            });
        if (nova !== base) caderno.salvarCaderno(nova);
      })
      .catch(() => undefined);
  };

  const aplicarMudancas = (mudancas: MudancaAnotacao[], sentido: 'next' | 'previous') => {
    let highlights = highlightsByKey;
    let wordHighlights = wordHighlightsByKey;
    let favorites = favoritesByKey;
    const metas = { ...marcasMeta };
    for (const mudanca of mudancas) {
      const tom = sentido === 'next' ? mudanca.nextTone : mudanca.previousTone;
      const meta = sentido === 'next' ? mudanca.nextMeta : mudanca.previousMeta;
      if (mudanca.kind === 'verse-highlight') {
        const r = persistHighlightChange(mudanca.key, tom, highlights);
        highlights = r.next;
        reportWriteResult(r.result);
      } else if (mudanca.kind === 'word-highlight') {
        const r = persistWordHighlightChange(mudanca.key, tom, wordHighlights);
        wordHighlights = r.next;
        reportWriteResult(r.result);
      } else if (mudanca.kind === 'note') {
        const partes = mudanca.key.split(':');
        gravarNotaVersiculo(
          mudanca.key,
          mudanca.reference ?? '',
          (sentido === 'next' ? mudanca.nextText : mudanca.previousText) ?? '',
          mudanca.alvo ?? {
            bookId: partes[0] ?? currentBook.id,
            chapter: Number(partes[1]) || currentChapter,
            verse: mudanca.verseNumber,
          },
        );
      } else {
        const querFavorito = sentido === 'next'
          ? mudanca.nextFavorite
          : mudanca.previousFavorite;
        if (Boolean(favorites[mudanca.key]) !== querFavorito) {
          const partes = mudanca.key.split(':');
          const r = persistFavoriteToggle(
            mudanca.key,
            {
              bookId: partes[0] ?? currentBook.id,
              chapter: Number(partes[1]) || currentChapter,
              verse: mudanca.verseNumber,
              reference: `${currentBook.name} ${currentChapter}:${mudanca.verseNumber}`,
            },
            favorites,
          );
          favorites = r.next;
          reportWriteResult(r.result);
        }
      }
      if (mudanca.kind === 'verse-highlight' || mudanca.kind === 'word-highlight') {
        if (tom === 'none' || !meta) delete metas[mudanca.key];
        else metas[mudanca.key] = meta;
        espelharMarcaNoCaderno(mudanca, tom, meta);
      }
    }
    setHighlightsByKey(highlights);
    setWordHighlightsByKey(wordHighlights);
    setFavoritesByKey(favorites);
    setMarcasMeta(metas);
  };

  const registrarMudancas = (mudancas: MudancaAnotacao[]) => {
    if (mudancas.length === 0) return;
    aplicarMudancas(mudancas, 'next');
    setAnnotationUndoStack((prev) => [...prev.slice(-49), mudancas]);
    setAnnotationRedoStack([]);
  };

  /** Nota salva no editor: desfazer volta o texto anterior. */
  const registrarNotaParaDesfazer = (
    key: string,
    reference: string,
    previousText: string,
    nextText: string,
    alvo: { bookId: string; chapter: number; verse: number },
  ) => {
    setAnnotationUndoStack((prev) => [
      ...prev.slice(-49),
      [{
        kind: 'note' as const, key, verseNumber: alvo.verse,
        previousTone: 'none' as VerseHighlightTone,
        nextTone: 'none' as VerseHighlightTone,
        previousMeta: null, nextMeta: null,
        previousFavorite: false, nextFavorite: false,
        previousText, nextText, reference, alvo,
      }],
    ]);
    setAnnotationRedoStack([]);
  };

  const mudancaVersiculo = (verseNumber: number, nextTone: VerseHighlightTone): MudancaAnotacao | null => {
    const key = makeVerseKey(currentBook.id, currentChapter, verseNumber);
    const previousTone = highlightsByKey[key] ?? 'none';
    const previousMeta = marcasMeta[key] ?? null;
    const nextMeta = nextTone === 'none' ? null : metaDaProximaMarca(key);
    if (nextTone === previousTone &&
        JSON.stringify(nextMeta) === JSON.stringify(previousMeta)) return null;
    return {
      kind: 'verse-highlight', key, verseNumber,
      previousTone, nextTone, previousMeta, nextMeta,
      previousFavorite: false, nextFavorite: false,
    };
  };

  const applyVerseAnnotation = (verseNumber: number) => {
    if (ferramentaEfetiva === 'note') {
      // Ferramenta de anotar: o mesmo editor completo do Caderno
      // da barrinha do versículo (Simples enxuto, Estudo avançado,
      // modo da fonte única), sem anotação separada.
      abrirAnotacaoVersiculo(verseNumber);
      return;
    }
    if (ferramentaEfetiva === 'favorite') {
      const key = makeVerseKey(currentBook.id, currentChapter, verseNumber);
      const era = Boolean(favoritesByKey[key]);
      registrarMudancas([{
        kind: 'favorite', key, verseNumber,
        previousTone: 'none', nextTone: 'none',
        previousMeta: null, nextMeta: null,
        previousFavorite: era, nextFavorite: !era,
      }]);
      return;
    }
    if (ferramentaEfetiva === 'range') {
      if (faixaInicio === null) {
        setFaixaInicio(verseNumber);
        return;
      }
      const mudancas = faixaVersiculos(faixaInicio, verseNumber)
        .map((v) => mudancaVersiculo(v, annotationTone))
        .filter((m): m is MudancaAnotacao => m !== null);
      setFaixaInicio(null);
      registrarMudancas(mudancas);
      return;
    }
    const key = makeVerseKey(currentBook.id, currentChapter, verseNumber);
    const previousTone = highlightsByKey[key] ?? 'none';
    const nextTone =
      ferramentaEfetiva === 'eraser' || previousTone === annotationTone
        ? 'none'
        : annotationTone;
    // No Estudo, tocar de novo com estilo/categoria novos atualiza
    // a marca em vez de apagar; apagar é a borracha.
    const soAtualizaMeta = !modoSimples &&
      ferramentaEfetiva === 'marker' &&
      previousTone === annotationTone &&
      JSON.stringify(metaDaProximaMarca(key)) !==
        JSON.stringify(marcasMeta[key] ?? null);
    const mudanca = mudancaVersiculo(
      verseNumber, soAtualizaMeta ? annotationTone : nextTone,
    );
    if (mudanca) registrarMudancas([mudanca]);
  };

  const applyWordAnnotation = (verseNumber: number, wordIndex: number) => {
    if (ferramentaEfetiva !== 'marker' && ferramentaEfetiva !== 'eraser') {
      applyVerseAnnotation(verseNumber);
      return;
    }
    const key = makeWordKey(verseNumber, wordIndex);
    const previousTone = wordHighlightsByKey[key] ?? 'none';
    const previousMeta = marcasMeta[key] ?? null;
    const nextMeta = metaDaProximaMarca(key);
    const soAtualizaMeta = !modoSimples &&
      ferramentaEfetiva === 'marker' &&
      previousTone === annotationTone &&
      JSON.stringify(nextMeta) !== JSON.stringify(previousMeta);
    const nextTone = soAtualizaMeta
      ? annotationTone
      : ferramentaEfetiva === 'eraser' || previousTone === annotationTone
        ? 'none'
        : annotationTone;
    if (nextTone === previousTone && !soAtualizaMeta) return;
    registrarMudancas([{
      kind: 'word-highlight', key, verseNumber,
      previousTone, nextTone, previousMeta,
      nextMeta: nextTone === 'none' ? null : nextMeta,
      previousFavorite: false, nextFavorite: false,
    }]);
  };

  const undoAnnotation = () => {
    const lote = annotationUndoStack[annotationUndoStack.length - 1];
    if (!lote) return;
    setAnnotationUndoStack((prev) => prev.slice(0, -1));
    aplicarMudancas(lote, 'previous');
    setAnnotationRedoStack((prev) => [...prev, lote]);
  };

  const redoAnnotation = () => {
    const lote = annotationRedoStack[annotationRedoStack.length - 1];
    if (!lote) return;
    setAnnotationRedoStack((prev) => prev.slice(0, -1));
    aplicarMudancas(lote, 'next');
    setAnnotationUndoStack((prev) => [...prev, lote]);
  };

  // Lista da barra: marcas, notas e favoritos do livro aberto,
  // das mesmas bases (sem duplicar). A barra filtra capítulo/livro.
  const itensAnotacaoDoLivro = useMemo<ItemAnotacao[]>(() => {
    const nomeLivro = (bookId: string) =>
      BIBLICAL_BOOKS.find((b) => b.id === bookId)?.name ?? bookId;
    const corLabel = (tom: VerseHighlightTone) =>
      VERSE_HIGHLIGHT_OPTIONS.find((o) => o.id === tom)?.label ?? '';
    const textoVersiculo = (chapter: number, verse: number) =>
      chapter === currentChapter
        ? (verses.find((v) => v.number === verse)?.text ?? '')
        : '';
    const itens: ItemAnotacao[] = [];
    for (const [key, tom] of Object.entries(highlightsByKey)) {
      const [bookId, chapterRaw, verseRaw] = key.split(':');
      if (bookId !== currentBook.id || tom === 'none') continue;
      const chapter = Number(chapterRaw);
      const verse = Number(verseRaw);
      itens.push({
        id: `versiculo:${key}`, tipo: 'versiculo', bookId, chapter, verse,
        referencia: `${nomeLivro(bookId)} ${chapter}:${verse}`,
        detalhe: textoVersiculo(chapter, verse),
        cor: tom, corLabel: corLabel(tom),
        categoria: marcasMeta[key]?.categoria ?? '', texto: '',
      });
    }
    for (const [key, tom] of Object.entries(wordHighlightsByKey)) {
      const partes = key.split(':');
      if (partes[0] !== currentBook.id || tom === 'none') continue;
      const chapter = Number(partes[1]);
      const verse = Number(partes[2]);
      itens.push({
        id: `palavra:${key}`, tipo: 'palavra', bookId: partes[0],
        chapter, verse,
        referencia: `${nomeLivro(partes[0])} ${chapter}:${verse}`,
        detalhe: textoVersiculo(chapter, verse),
        cor: tom, corLabel: corLabel(tom),
        categoria: marcasMeta[key]?.categoria ?? '', texto: '',
      });
    }
    for (const nota of Object.values(notesByKey)) {
      const [bookId, chapterRaw, verseRaw] = nota.key.split(':');
      if (bookId !== currentBook.id) continue;
      itens.push({
        id: `nota:${nota.key}`, tipo: 'nota', bookId,
        chapter: Number(chapterRaw), verse: Number(verseRaw),
        referencia: nota.reference, detalhe: '', cor: '', corLabel: '',
        categoria: '', texto: nota.text,
      });
    }
    for (const [key, fav] of Object.entries(favoritesByKey)) {
      if (fav.bookId !== currentBook.id) continue;
      itens.push({
        id: `favorito:${key}`, tipo: 'favorito', bookId: fav.bookId,
        chapter: fav.chapter, verse: fav.verse,
        referencia: fav.reference,
        detalhe: textoVersiculo(fav.chapter, fav.verse),
        cor: '', corLabel: '', categoria: '', texto: '',
      });
    }
    return itens.sort(
      (a, b) => a.chapter - b.chapter || a.verse - b.verse,
    );
  }, [
    highlightsByKey, wordHighlightsByKey, notesByKey, favoritesByKey,
    marcasMeta, currentBook.id, currentChapter, verses,
  ]);

  const irParaItemAnotacao = (item: ItemAnotacao) => {
    if (item.chapter === currentChapter && item.bookId === currentBook.id) {
      setFocusedVerseNumber(item.verse);
      document
        .getElementById(`dalet-verse-${item.verse}`)
        ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    const livro = BIBLICAL_BOOKS.find((b) => b.id === normalizarBookIdCanonico(item.bookId));
    if (livro) handleSelectLocation(livro, item.chapter, item.verse);
  };

  const handleClearHistory = () => {
    const { next, result } = persistClearHistory();
    setReadingHistory(next);
    reportWriteResult(result);
  };

  const handleShare = async (verseToShare?: number) => {
    const verse = verseToShare
      ? verses.find((v) => v.number === verseToShare)
      : undefined;
    const refText = verseToShare
      ? `${currentBook.name} ${currentChapter}:${verseToShare} (${currentEdition.name}) — DALET ESTUDOS`
      : `${currentBook.name} ${currentChapter} (${currentEdition.name}) — DALET ESTUDOS`;
    const fullText = verse ? buildVerseShareText(refText, verse.text) : refText;
    const copyId = verseToShare ? `verse-${verseToShare}` : 'chapter';
    const showShareNotice = (message: string) => {
      setShareNotice(message);
      window.setTimeout(() => setShareNotice(null), 2600);
    };

    // 1) Compartilhamento nativo do celular (WhatsApp, etc.), quando disponível.
    if (typeof navigator !== 'undefined' && 'share' in navigator) {
      try {
        await navigator.share({ title: 'DALET ESTUDOS', text: fullText });
        setCopiedKey(copyId);
        window.setTimeout(() => setCopiedKey(null), 1800);
        showShareNotice(
          verseToShare ? 'Versículo compartilhado.' : 'Capítulo compartilhado.',
        );
        return;
      } catch (err) {
        // Usuário cancelou o painel de compartilhar: não é erro, não faz nada.
        if (err instanceof DOMException && err.name === 'AbortError') return;
        // Sem suporte ou falha: cai para o copiar abaixo.
      }
    }

    // 2) Fallback: copia o texto completo do versículo + referência.
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(fullText);
        setCopiedKey(copyId);
        window.setTimeout(() => setCopiedKey(null), 1800);
        showShareNotice(
          verseToShare
            ? 'Versículo copiado — cole onde quiser.'
            : 'Referência copiada — cole onde quiser.',
        );
      } else {
        showShareNotice('Não foi possível compartilhar neste aparelho.');
      }
    } catch {
      showShareNotice('Não foi possível compartilhar neste aparelho.');
    }
  };

  const handleCopyVerse = async (verseToCopy?: number) => {
    const verse = verseToCopy
      ? verses.find((v) => v.number === verseToCopy)
      : undefined;
    const refText = verseToCopy
      ? `${currentBook.name} ${currentChapter}:${verseToCopy} (${currentEdition.name}) — DALET ESTUDOS`
      : `${currentBook.name} ${currentChapter} (${currentEdition.name}) — DALET ESTUDOS`;
    const fullText = verse ? buildVerseShareText(refText, verse.text) : refText;
    const copyId = verseToCopy ? `verse-${verseToCopy}` : 'chapter';
    const showCopyNotice = (message: string) => {
      setShareNotice(message);
      window.setTimeout(() => setShareNotice(null), 2600);
    };

    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(fullText);
        setCopiedKey(copyId);
        window.setTimeout(() => setCopiedKey(null), 1800);
        showCopyNotice(
          verseToCopy
            ? 'Versículo copiado — cole onde quiser.'
            : 'Referência copiada — cole onde quiser.',
        );
      } else {
        showCopyNotice('Não foi possível copiar neste aparelho.');
      }
    } catch {
      showCopyNotice('Não foi possível copiar neste aparelho.');
    }
  };

  const updateFontSize = (nextSize: number) => {
    const clamped = Math.min(MAX_FONT_SIZE, Math.max(MIN_FONT_SIZE, nextSize));
    setFontSizePx(clamped);
    const posRes = persistReaderPosition({
      bookId: currentBook.id,
      chapter: currentChapter,
      translationId: selectedEditionId,
      selectedVerseNumber: selectedVerseNumber ?? focusedVerseNumber,
      fontSizePx: clamped,
    });
    reportWriteResult(posRes.result);
  };

  // Abrir o seletor de livros fecha qualquer outro painel do Leitor
  // (estudo, palavra clicada, pesquisa, tipografia, configurações):
  // só um painel por vez, e o seletor — camada máxima, por portal —
  // fica por cima de tudo. Antes, o estudo da palavra NÃO era fechado
  // aqui: ele ficava aberto na mesma camada (z-80) e o seletor não
  // aparecia por cima dele.
  const openBookSelector = () => {
    setTypographyOpen(false);
    setSettingsOpen(false);
    setStudyPanelOpen(false);
    setVerseScopeOpen(false);
    setStudyToolRequest(null);
    palavra.fechar();
    setWordStudy(null);
    setSignificadoSimples(null);
    setNomeVerbeteAbertoId(null);
    setBookSelectorOpen(true);
  };

  const openPanelTab = (
    tab: 'contexto' | 'salvos' | 'historico',
    options?: { focusNote?: boolean },
  ) => {
    setTypographyOpen(false);
    setSettingsOpen(false);
    setBookSelectorOpen(false);
    setVerseScopeOpen(false);
    palavra.fechar();
    setStudyPanelOpen(true);
    setPanelTabRequest({
      tab,
      focusNote: options?.focusNote,
      nonce: Date.now(),
    });
  };

  const favoriteList = useMemo(
    () =>
      Object.entries(favoritesByKey).map(([key, item]) => ({
        key,
        ...item,
      })),
    [favoritesByKey],
  );

  const annotationsList = useMemo(
    () => Object.values(notesByKey),
    [notesByKey],
  );

  // Espaçamento em passos de 0,1 (1,4–2,2): a altura da linha vai
  // direto ao texto; o respiro entre versículos acompanha em três
  // degraus e o controle do Aa o escala (100% = o de sempre).
  const verseDensityClasses =
    displayPrefs.lineSpacingValue >= 2
      ? { list: '', row: 'px-2 py-2.5 sm:px-3 sm:py-3' }
      : displayPrefs.lineSpacingValue <= 1.5
        ? { list: '', row: 'px-2 py-1 sm:px-3 sm:py-1.5' }
        : { list: '', row: 'px-2 py-1.5 sm:px-3 sm:py-2' };
  const verseGapPx =
    (readerVerseGapBasePx(displayPrefs.lineSpacingValue) *
      displayPrefs.verseSpacingPercent) /
    100;

  // ----- Menu lateral web: busca e "Ir para" com o parser real -----
  const goToReference = (raw: string): boolean => {
    const parsed = parseBibleReference(raw);
    if (!parsed) return false;
    const book = BIBLICAL_BOOKS.find((b) => b.id === parsed.bookId);
    if (!book) return false;
    const chapter = Math.min(
      Math.max(1, parsed.chapter ?? 1),
      book.chapters,
    );
    handleSelectLocation(book, chapter, parsed.verse ?? undefined);
    return true;
  };

  const submitWebSearch = () => {
    const query = webSearchQuery.trim();
    if (!query) return;
    setWebSidebarNotice(null);
    if (goToReference(query)) {
      setWebSearchQuery('');
      return;
    }
    // Não é referência: é palavra — no Estudo abre a concordância
    // dela; no simples, a busca simples.
    abrirBuscaDoLeitor(query);
    setWebSearchQuery('');
  };

  const submitGoTo = () => {
    const query = goToQuery.trim();
    if (!query) return;
    if (goToReference(query)) {
      setGoToQuery('');
      setWebSidebarNotice(null);
    } else {
      setWebSidebarNotice(
        `Não reconheci “${query}”. Tente como Jo 3:16 ou João 3.`,
      );
    }
  };

  // Contexto bíblico principal publicado para o Workspace
  // (contrato de painel, Lote 0).
  const palavraDoContexto =
    palavraClicada &&
    palavraClicada.bookId === currentBook.id &&
    palavraClicada.chapter === currentChapter &&
    palavraClicada.verse === (contextVerse?.number ?? null)
      ? palavraClicada
      : null;
  const panelContext = usePanelContext({
    bookId: currentBook.id,
    chapter: currentChapter,
    verse: contextVerse?.number ?? null,
    translationId: selectedEditionId,
    word: palavraDoContexto?.word,
    strongCode: palavraDoContexto?.strongCode,
  });

  const sidebarBooks = BIBLICAL_BOOKS.filter(
    (b) => b.testament === sidebarTestament,
  );

  // Coluna de leitura: mesmo conteúdo no modo normal e como
  // painel principal do Workspace, sem duplicar.
  // Hebraico é do Antigo Testamento; grego e aramaico (Peshitta),
  // do Novo. Ao cruzar o testamento lendo o original, entra o
  // original daquele testamento e a escolha salva volta depois.
  const bibliaEfetiva: 'portugues' | 'hebraico' | 'grego' | 'aramaico' =
    modoSimples || bibliaLeitura === 'portugues' ? 'portugues'
    : currentBook.testament === 'AT' ? 'hebraico'
    : bibliaLeitura === 'hebraico' ? 'grego' : bibliaLeitura;
  const elementoOriginal = (principal: boolean) => (
        <Suspense fallback={<p className="text-sm">Carregando…</p>}>
          <TelaDivididaOriginal bookId={currentBook.id} bookName={currentBook.name} chapter={currentChapter} versosPortugues={verses.reduce<string[]>((acc, v) => { acc[v.number - 1] = v.text; return acc; }, [])} testament={currentBook.testament} modoSimples={modoSimples} traducaoAtual={selectedEditionId} fontSizePx={fontSizePx}
            ladoForcado={principal ? bibliaEfetiva as 'hebraico' | 'grego' | 'aramaico' : undefined}
            principal={principal}
            selectedVerseNumber={selectedVerseNumber}
            onNumeroVersiculo={handleVerseNumberClick}
            strongOriginal={!modoSimples && displayPrefs.strongAboveOriginal}
            strongSizePercent={displayPrefs.strongAboveWordSizePercent}
            traducaoOriginal={displayPrefs.originalTranslation}
            previewTransliteration={displayPrefs.previewTransliteration}
            previewPronunciation={displayPrefs.previewPronunciation}
            transliterationFontFamily={displayPrefs.originalTransliterationFontFamily}
            transliterationColor={displayPrefs.originalTransliterationColor}
            transliterationSizePercent={displayPrefs.originalTransliterationSizePercent}
            pronunciationFontFamily={displayPrefs.originalPronunciationFontFamily}
            pronunciationColor={displayPrefs.originalPronunciationColor}
            pronunciationSizePercent={displayPrefs.originalPronunciationSizePercent}
            onAnotarVersiculo={abrirAnotacaoVersiculo}
            onEstudoVersiculo={() => openPanelTab('contexto')}
            onPalavra={(palavra, versiculo, _textoOriginal, indice, codigoConfirmado) => {
              const textoPortugues = verses.find((v) => v.number === versiculo)?.text ?? '';
              if (codigoConfirmado) {
                openWordStudy(palavra, versiculo, textoPortugues, codigoConfirmado, indice, 'numero-strong');
                return;
              }
              void import('../services/wordStudyService')
                .then(async ({ fetchVerseStrongTokens }) => {
                  const { tokens, orderedTokens } = await fetchVerseStrongTokens(currentBook.id, currentChapter, versiculo);
                  const limpar = (t: string) => t.replace(/[^\p{L}\p{M}]/gu, '');
                  const porPalavra = tokens.find((t) => limpar(t.originalWord) === limpar(palavra));
                  const codigo = porPalavra?.code ?? orderedTokens[indice]?.code;
                  openWordStudy(palavra, versiculo, textoPortugues, codigo, indice, 'numero-strong');
                })
                .catch(() => openWordStudy(palavra, versiculo, textoPortugues, undefined, indice, 'numero-strong'));
            }} />
        </Suspense>
  );
  // Bíblia de leitura + Dividir (30 dez 2026): com o Workspace
  // ligado, estes controles moram na barra do painel principal,
  // ao lado do seletor "Bíblia", para não ocupar uma faixa acima
  // do texto. Sem Workspace (celular ou interruptor desligado),
  // o mesmo grupo aparece na coluna de leitura. Um grupo só,
  // nunca duplicado na tela.
  const controlesBibliaLeitura = (compacto: boolean) => (
    !annotationMode && !loadingChapter && verses.length > 0 ? (
        <div className={`flex flex-wrap items-center ${compacto ? 'gap-1.5' : 'gap-2'}`} role="group" aria-label="Bíblia de leitura">
          {!modoSimples && (
            <>
              {!compacto && <span className="text-sm font-bold">Bíblia:</span>}
              {([
                { id: 'portugues', rotulo: 'Português', disponivel: true, motivo: '' },
                { id: 'hebraico', rotulo: 'Hebraico', disponivel: currentBook.testament === 'AT', motivo: 'Antigo Testamento' },
                { id: 'grego', rotulo: 'Grego', disponivel: currentBook.testament === 'NT', motivo: 'Novo Testamento' },
                { id: 'aramaico', rotulo: 'Aramaico', disponivel: currentBook.testament === 'NT', motivo: 'Novo Testamento (Peshitta)' },
              ] as const).map((o) => (
                <button key={o.id} type="button" disabled={!o.disponivel}
                  aria-pressed={bibliaEfetiva === o.id}
                  title={o.disponivel ? `Ler a Bíblia em ${o.rotulo.toLowerCase()}` : `${o.rotulo}: ${o.motivo}`}
                  onClick={() => escolherBibliaLeitura(o.id)}
                  className={`${compacto ? 'min-h-[40px] px-3 text-xs' : 'min-h-[44px] px-4 text-sm'} rounded-full font-semibold touch-manipulation disabled:cursor-not-allowed disabled:opacity-45 ${bibliaEfetiva === o.id ? 'bg-[var(--dalet-olive-900)] text-[var(--dalet-ivory)] cursor-pointer' : 'border border-[var(--dalet-border)] bg-[var(--dalet-surface)] cursor-pointer'}`}>
                  {o.rotulo}
                </button>
              ))}
              {bibliaLeitura !== 'portugues' && bibliaEfetiva !== bibliaLeitura && (
                <span className={compacto ? 'text-[11px] opacity-75' : 'text-xs opacity-75'}>
                  {bibliaLeitura === 'hebraico' ? 'Hebraico é do Antigo Testamento; neste livro, grego.' : `${bibliaLeitura === 'grego' ? 'Grego' : 'Aramaico'} é do Novo Testamento; neste livro, hebraico.`}
                </span>
              )}
            </>
          )}
          {bibliaEfetiva === 'portugues' && (
          <button type="button" aria-pressed={telaDividida}
            onClick={() => { const v = !telaDividida; setTelaDividida(v); try { localStorage.setItem('dalet-tela-dividida-v1', v ? '1' : '0'); } catch { /* segue sem guardar */ } if (v) window.setTimeout(() => document.getElementById('dalet-tela-dividida')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50); }}
            className={`${compacto ? 'min-h-[40px] px-3 text-xs' : 'ml-auto min-h-[44px] px-4 text-sm'} rounded-full border border-[var(--dalet-border)] bg-[var(--dalet-surface)] font-semibold cursor-pointer touch-manipulation`}>
            {telaDividida ? 'Fechar divisão' : 'Dividir'}
          </button>
          )}
        </div>
    ) : null
  );
  const readerColumn = (bibliaNoPainel: boolean) => (
      <div
        className={`${telaLimpa ? 'mt-1' : 'mt-3'} w-full space-y-3 ${
          displayPrefs.textWide
            ? 'mx-auto max-w-none px-1.5 sm:px-3 lg:px-4'
            : // Tela dividida (português × original/outra tradução)
              // usa a MESMA largura do texto em duas colunas
              // (1080px), mesmo com duas colunas desligadas no Aa:
              // sem isto ela caía na coluna de 800px e os dois
              // textos ficavam estreitos, com sobra dos lados
              // (print de Genildo, 30 dez 2026).
              telaDividida || displayPrefs.twoColumns
              ? 'mx-auto max-w-[1080px] px-4 sm:px-6 lg:px-4'
              : displayPrefs.textAlignment === 'justificado'
                ? 'mx-auto max-w-none px-2 sm:px-3 lg:px-4'
                : displayPrefs.textAlignment === 'direita'
                  ? 'ml-auto mr-0 max-w-[800px] px-4 sm:px-6 lg:px-0'
                  : // Esquerda e centralizado: coluna centrada com
                    // margens iguais; muda só o alinhamento das
                    // linhas dentro dela (26 dez 2026).
                    'mx-auto max-w-[800px] px-4 sm:px-6 lg:px-0'
        }`}
        style={
          {
            '--dalet-reader-sticky-height': `${stickyHeaderHeight}px`,
          } as CSSProperties
        }
      >
      {/* Cartões do capítulo fora do bloco fixo: rolam com o texto (14 dez 2026); somem só nas anotações. */}
      {!telaLimpa &&
        recursos.cartoesTecnicos &&
        !annotationMode &&
        !loadingChapter &&
        verses.length > 0 && (
          <Suspense fallback={null}>
            <ReaderChapterCards
              currentBook={currentBook}
              onOpenAtlas={() => onNavigateModule('atlas-biblico')}
              onOpenTool={setStudyToolRequest}
            />
          </Suspense>
        )}

      {storageNotice && (
        <div
          role="status"
          className="rounded-md bg-[#FCF6F3] dark:bg-[#2E1B18] border border-[#DFC7BE] dark:border-[#6A3B31] px-3.5 py-2 text-xs text-[#844332] dark:text-[#F4BFB4]"
        >
          {storageNotice}
        </div>
      )}

      {shareNotice && (
        <div
          role="status"
          className="rounded-md bg-[#F1F5EE] dark:bg-[#1A2A25] border border-[#B9C9AE] dark:border-[#3D5A45] px-3.5 py-2 text-xs text-[var(--dalet-olive-900)] dark:text-[#CFE3C8]"
        >
          {shareNotice}
        </div>
      )}

      {!telaLimpa &&
        recursos.ferramentasAvancadas &&
        !readerHeaderCollapsed &&
        !annotationMode &&
        !loadingChapter &&
        verses.length > 0 && (
          <Suspense fallback={null}>
          <ReaderToolsRail
            annotationMode={annotationMode}
            currentBook={currentBook}
            enterAnnotationMode={enterAnnotationMode}
            activeToolId={studyToolRequest?.id ?? null}
            livingVerseAvailable={livingVerseAvailable}
            verseScopeAvailable={verseScopeAvailable}
            onOpenTool={setStudyToolRequest}
            onOpenVerseScope={() => {
              if (!contextVerse) return;
              setSelectedVerseNumber(contextVerse.number);
              setFocusedVerseNumber(contextVerse.number);
              setStudyToolRequest(null);
              setVerseScopeOpen(true);
            }}
          />
          </Suspense>
        )}

      {recursos.ferramentasAvancadas && (
      <Suspense fallback={null}>
      <ReaderToolsMenu
        isOpen={toolsMenuOpen}
        onClose={() => setToolsMenuOpen(false)}
        currentBook={currentBook}
        currentChapter={currentChapter}
        contextVerseNumber={contextVerse?.number ?? null}
        activeToolId={studyToolRequest?.id ?? null}
        livingVerseAvailable={livingVerseAvailable}
        verseScopeAvailable={verseScopeAvailable}
        verseNumbers={verses.map((v) => v.number)}
        historyCount={readingHistory.length}
        onOpenTool={(request) => {
          setToolsMenuOpen(false);
          setStudyToolRequest(request);
        }}
        onOpenVerseScope={() => {
          if (!contextVerse) return;
          setToolsMenuOpen(false);
          setSelectedVerseNumber(contextVerse.number);
          setFocusedVerseNumber(contextVerse.number);
          setStudyToolRequest(null);
          setVerseScopeOpen(true);
        }}
        onOpenDiscover={() => {
          setToolsMenuOpen(false);
          abrirBuscaUniversal();
        }}
        onOpenSaved={() => {
          setToolsMenuOpen(false);
          openPanelTab('salvos');
        }}
        onOpenHistory={() => {
          setToolsMenuOpen(false);
          openPanelTab('historico');
        }}
        onJumpToVerse={(verseNumber) => {
          setToolsMenuOpen(false);
          setSelectedVerseNumber(null);
          setFocusedVerseNumber(verseNumber);
          commitLocationAndHistory(currentBook, currentChapter, verseNumber);
          document
            .getElementById(`dalet-verse-${verseNumber}`)
            ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }}
        onShareChapter={() => {
          setToolsMenuOpen(false);
          void handleShare();
        }}
      />
      </Suspense>
      )}


      {savedAudioPosition && !audioOpen && !annotationMode && !loadingChapter && verses.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 rounded-xl border border-[var(--dalet-border)] bg-[var(--dalet-surface)] px-3 py-2 shadow-sm">
          <button
            type="button"
            onClick={handleResumeSavedAudio}
            className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-full bg-[var(--dalet-olive-900)] px-4 text-sm font-semibold text-[var(--dalet-ivory)] hover:bg-[var(--dalet-olive-800)] cursor-pointer touch-manipulation"
          >
            <DaletIcon name="volume" size={16} />
            <span>
              Continuar áudio de{' '}
              {BIBLICAL_BOOKS.find(
                (b) => b.id === normalizarBookIdCanonico(savedAudioPosition.bookId),
              )?.name ?? savedAudioPosition.bookId}{' '}
              {savedAudioPosition.chapter}:{savedAudioPosition.verse}
            </span>
          </button>
          <button
            type="button"
            onClick={handleClearSavedAudio}
            aria-label="Apagar posição salva do áudio"
            title="Apagar posição salva"
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full text-[var(--dalet-ink-muted)] hover:bg-[var(--dalet-ivory)] cursor-pointer touch-manipulation"
          >
            <DaletIcon name="close" size={17} />
          </button>
        </div>
      )}

      {!bibliaNoPainel && controlesBibliaLeitura(telaLimpa)}
      {bibliaEfetiva !== 'portugues' ? elementoOriginal(true) : (
      <div id="dalet-tela-dividida" className={telaDividida ? `flex min-w-0 scroll-mt-2 flex-col gap-2 lg:grid lg:h-auto lg:min-h-0 lg:grid-cols-2 lg:gap-4 ${telaLimpa ? 'h-[calc(100dvh-190px)] min-h-[420px]' : 'h-[68dvh] min-h-[420px]'}` : undefined}>
      <div className={telaDividida ? 'min-h-0 min-w-0 overflow-y-auto overscroll-contain rounded-xl border border-[var(--dalet-border)] bg-[var(--dalet-surface)] px-3 lg:overflow-visible lg:rounded-none lg:border-0 lg:bg-transparent lg:px-0' : 'min-w-0'} style={telaDividida ? { flex: `0 0 ${alturaPortugues}%` } : undefined}>
      <ReaderVerseList
        annotationMode={annotationMode}
        annotationTool={ferramentaEfetiva}
        marcasMeta={marcasMeta}
        faixaInicio={faixaInicio}
        applyVerseAnnotation={applyVerseAnnotation}
        applyWordAnnotation={applyWordAnnotation}
        audioOpen={audioOpen}
        audioStatus={audioStatus}
        audioVerseNumber={audioVerseNumber}
        chapterError={chapterError}
        chapterHeadings={chapterHeadings}
        copiedKey={copiedKey}
        handleCopyVerse={handleCopyVerse}
        currentBook={currentBook}
        currentChapter={currentChapter}
        currentEdition={currentEdition}
        favoritesByKey={favoritesByKey}
        focusedVerseNumber={focusedVerseNumber}
        fontSizePx={fontSizePx}
        handleCaptureVerseSelection={handleCaptureVerseSelection}
        handleChangeHighlight={handleChangeHighlight}
        handleNextChapter={handleNextChapter}
        handlePreviousChapter={handlePreviousChapter}
        handleSelectVerse={handleSelectVerse}
        handleShare={handleShare}
        handleToggleFavorite={handleToggleFavorite}
        handleVerseNumberClick={handleVerseNumberClick}
        highlightsByKey={highlightsByKey}
        isAtBeginning={isAtBeginning}
        isAtEnd={isAtEnd}
        linkedWordKeys={linkedWordKeys}
        loadingChapter={loadingChapter}
        makeWordKey={makeWordKey}
        notesByKey={notesByKey}
        openPanelTab={openPanelTab}
        openVerseNote={abrirAnotacaoVersiculo}
        handleStartAudioFromVerse={handleStartAudioFromVerse}
        openWordStudy={openWordStudy}
        selectedVerseNumber={selectedVerseNumber}
        setReloadToken={setReloadToken}
        showInlineMarkers={recursos.marcadoresConteudoExtra && displayPrefs.verseMarkers}
        extraContentVerses={extraContentVerses}
        fontFamily={displayPrefs.fontFamily}
        headingFontFamily={displayPrefs.headingFontFamily}
        headingFontSizePercent={displayPrefs.headingFontSizePercent}
        textAlignment={displayPrefs.textAlignment}
        textWide={displayPrefs.textWide}
        verseGapPx={verseGapPx}
        headingSpacingPercent={displayPrefs.headingSpacingPercent}
        cleanReading={displayPrefs.cleanReading}
        lineHeight={displayPrefs.lineSpacingValue}
        // Na tela dividida o português é UMA coluna ao lado do
        // original; duas colunas do Aa voltam ao fechar a divisão
        // (a escolha salva não muda).
        twoColumns={displayPrefs.twoColumns && !telaDividida}
        strongAboveWord={strongAboveEfetivo}
        strongAboveWordSizePercent={displayPrefs.strongAboveWordSizePercent}
        strongAboveCodes={strongAboveCodes}
        jesusTrechosByVerse={jesusTrechosByVerse}
        interlinearEnabled={recursos.interlinear && displayPrefs.interlinear}
        interlinearStatus={
          !recursos.interlinear || !displayPrefs.interlinear
            ? 'idle'
            : interlinearData
              ? interlinearData.status
              : 'loading'
        }
        interlinearTokensByVerse={
          interlinearData?.tokensByVerse ?? EMPTY_TOKENS_BY_VERSE
        }
        interlinearMeaningByCode={
          interlinearData?.meaningByCode ?? EMPTY_MEANING_BY_CODE
        }
        interlinearNotice={interlinearData?.notice ?? ''}
        interlinearShow={interlinearShowFromPrefs(displayPrefs)}
        onChangeInterlinearShow={updateDisplayPrefs}
        onRetryInterlinear={() =>
          setInterlinearRetryToken((n) => n + 1)
        }
        studyMode={
          studyModeEfetivo &&
          workspaceConfig.paintLinkedWords &&
          !displayPrefs.cleanReading
        }
        modoSimples={modoSimples}
        verseDensityClasses={verseDensityClasses}
        verses={verses}
        wordHighlightsByKey={wordHighlightsByKey}
      />
      </div>
      {telaDividida && (
        <label className="flex min-h-[36px] shrink-0 items-center gap-3 px-1 text-xs font-semibold lg:hidden">
          <span>Ajustar divisão</span>
          <input type="range" min={30} max={70} step={5} value={alturaPortugues} aria-label="Altura do texto em português"
            onChange={(e) => { const v = Number(e.target.value); setAlturaPortugues(v); try { localStorage.setItem('dalet-tela-dividida-altura-v1', String(v)); } catch { /* segue sem guardar */ } }}
            className="min-w-0 flex-1 accent-[var(--dalet-olive-900)]" />
          <span>{alturaPortugues}%</span>
        </label>
      )}
      {telaDividida && (
        <div className="min-h-0 min-w-0 flex-1 overflow-y-auto overscroll-contain lg:flex-none lg:overflow-visible">
        {elementoOriginal(false)}
        </div>
      )}
      </div>
      )}

      {/* Fim do capítulo (ordem de Genildo, 30 dez 2026): sem a
          faixa do Caderno no fim do texto — anotar continua no
          versículo clicado. No português, anterior/próximo já
          fecham a lista de versículos; no original como leitura
          principal, o mesmo rodapé fecha aqui. A seta de retorno
          ao topo é a do padrão das outras páginas (área central). */}
      {bibliaEfetiva !== 'portugues' && !annotationMode &&
        !loadingChapter && verses.length > 0 && (
        <footer className="flex items-center justify-between gap-2 border-t border-[var(--dalet-border)] pt-4">
          <DaletButton
            variant="secondary"
            size="sm"
            disabled={isAtBeginning}
            leadingIcon={<DaletIcon name="chevron-left" size={15} />}
            onClick={handlePreviousChapter}
          >
            <span className="sm:hidden">Anterior</span>
            <span className="hidden sm:inline">Capítulo anterior</span>
          </DaletButton>
          <DaletButton
            variant="primary"
            size="sm"
            disabled={isAtEnd}
            trailingIcon={<DaletIcon name="chevron-right" size={15} />}
            onClick={handleNextChapter}
          >
            <span className="sm:hidden">Próximo</span>
            <span className="hidden sm:inline">Próximo capítulo</span>
          </DaletButton>
        </footer>
      )}

      </div>
  );

  const readerColumnOrWorkspace = (
    <WorkspaceArea
      studyMode={studyModeEfetivo}
      config={workspaceConfig}
      onConfigChange={setWorkspaceConfig}
      context={panelContext}
      primary={readerColumn}
      primaryHeaderExtra={controlesBibliaLeitura(true)}
      currentBook={currentBook}
      currentChapter={currentChapter}
      contextVerse={contextVerse}
      chapterVerseCount={verses.length}
      chapterHeadings={chapterHeadings}
      handleSelectLocation={handleSelectLocation}
      openWordStudy={openWordStudy}
      onNavigateModule={onNavigateModule}
      carregarLugaresAtlas={carregarLugaresAtlas}
      wordStudyRequest={wordPanelRequest}
    />
  );

  return (
    <div className={`-mx-4 -mt-6 sm:mx-0 sm:-mt-8 lg:mx-0 lg:mt-0 lg:flex lg:h-full lg:min-h-0`}>
      {!telaLimpa && (
      <Suspense fallback={<aside aria-hidden="true" className={`relative hidden shrink-0 border-r border-[#0E240B] lg:flex ${displayPrefs.webSidebarCollapsed ? 'w-[64px]' : 'w-[224px]'}`} />}>
      <ReaderWebSidebar
        collapsed={displayPrefs.webSidebarCollapsed}
        onToggleCollapsed={() =>
          updateDisplayPrefs({
            webSidebarCollapsed: !displayPrefs.webSidebarCollapsed,
          })
        }
        currentBook={currentBook}
        currentChapter={currentChapter}
        goToQuery={goToQuery}
        handleSelectLocation={handleSelectLocation}
        homeTheme={homeTheme}
        onNavigateModule={onNavigateModule}
        setGoToQuery={setGoToQuery}
        setSidebarExpandedBookId={setSidebarExpandedBookId}
        setSidebarTestament={setSidebarTestament}
        setWebSearchQuery={setWebSearchQuery}
        setWebSidebarNotice={setWebSidebarNotice}
        sidebarBooks={sidebarBooks}
        sidebarExpandedBookId={sidebarExpandedBookId}
        sidebarTestament={sidebarTestament}
        submitGoTo={submitGoTo}
        submitWebSearch={submitWebSearch}
        toggleHomeTheme={toggleHomeTheme}
        webSearchInputRef={webSearchInputRef}
        webSearchQuery={webSearchQuery}
        webSidebarNotice={webSidebarNotice}
        modoSimples={modoSimples}
      />
      </Suspense>
      )}

      {cadernoVersiculoAlvo && (
        <Suspense fallback={avisoCarregando('Carregando o Caderno…')}>
          <ReaderCadernoVersiculo
            alvo={cadernoVersiculoAlvo}
            onFechar={() => setCadernoVersiculoAlvo(null)}
            onSalvarTexto={(texto, referencia) => {
              const alvo = cadernoVersiculoAlvo;
              const key = makeVerseKey(alvo.bookId, alvo.chapter, alvo.verse);
              const anterior = notesByKey[key]?.text ?? '';
              if (texto !== anterior) {
                registrarNotaParaDesfazer(
                  key, referencia, anterior, texto, alvo,
                );
              }
              gravarNotaVersiculo(key, referencia, texto, alvo, alvo.verseText);
            }}
            carregarLugares={carregarLugaresAtlas}
            onAbrirLugar={(id) =>
              onNavigateModule('atlas-biblico', abrirPorId('lugar', id))}
            onAbrirCaderno={() => {
              setCadernoVersiculoAlvo(null);
              onNavigateModule('notas-estudo');
            }}
          />
        </Suspense>
      )}

      {/* Respiro superior dentro do bloco fixo, para o texto não vazar por cima do cabeçalho. */}
      <div
        className={`relative min-w-0 flex-1 lg:pt-0 ${
          studyModeEfetivo
            ? // Ambiente de Estudo: respiro esquerdo pequeno; em xl,
              // reserva a faixa da fileira fixa de ferramentas.
              'lg:flex lg:min-h-0 lg:flex-col lg:overflow-hidden lg:px-3 lg:pb-4 xl:pl-4 xl:pr-16'
            : 'lg:overflow-y-auto lg:px-10 lg:pb-7 xl:px-14'
        }`}
      >
      {/* Cabeçalho fixo; cartões e texto rolam por baixo. Na web a faixa alarga até 1120px e olha a largura real dela; abaixo de 1024px nada muda. */}
      {/* Casca única (20 dez 2026 às 16:18): fundo em paisagem da inicial (dalet-casca-topo); altura, largura, controles e funções intactos. */}
      <div
        ref={stickyHeaderRef}
        id="dalet-reader-fixed-header"
        className={`dalet-topbar sticky top-0 z-40 dalet-casca-topo mx-auto w-full shrink-0 max-w-[800px] px-4 sm:px-6 lg:px-0 lg:@container ${
          // Ambiente de Estudo: cabeçalho na largura da área de
          // trabalho (15 dez 2026); leitura normal até 1120px.
          studyModeEfetivo ? 'lg:max-w-none' : 'lg:max-w-[1120px]'
        } ${
          annotationMode && barraCompacta
            ? // Anotações no compacto (celular/Workspace estreito):
              // só a faixa compacta no bloco fixo, sem o cabeçalho
              // do capítulo — o texto bíblico é o que importa para
              // marcar (print de Genildo, 17 dez 2026). Voltar
              // devolve o cabeçalho como estava.
              'border-b border-[var(--dalet-border)] pb-1 pt-1'
            : readerHeaderCollapsed && !annotationMode
            ? // Recolhido: faixa fina na barra oliva e
              // livro/capítulo fixos, SEM a linha divisória cortando
              // o texto (print de Genildo, 13 dez 2026) — só uma
              // sombra suave separa a faixa do texto que rola.
              'shadow-sm'
            : readerHeaderCollapsed
              ? // Recolhido + anotações: faixa do livro/capítulo e a
                // barra escura logo abaixo, fundo opaco e linha.
                'border-b border-[var(--dalet-border)] pb-1.5 pt-1'
              : // Expandido: barra oliva opaca em toda a largura e
                // altura do bloco (respiro superior apertado dentro
                // do fundo, título encostado no topo), para o texto
                // passar por baixo sem vazar por cima.
                'border-b border-[var(--dalet-border)] pb-1 pt-1 lg:pb-2 lg:pt-2'
        }`}
      >
        {!telaLimpa && readerHeaderCollapsed && !(annotationMode && barraCompacta) && (
          // Faixa recolhida na mesma grade: voltar, título,
          // nota/fones e a seta de expandir no fim da fileira,
          // dentro da barra e no mesmo centro (17 dez 2026,
          // verificação visual: antes a seta flutuava absoluta,
          // estourando por cima e pela direita no computador).
          <div className="flex min-h-[44px] items-center gap-2 lg:mx-auto lg:max-w-[800px]">
            {onGoBack && <DaletBackArrow onGoBack={onGoBack} dark />}
            <button
              type="button"
              onClick={openBookSelector}
              aria-label={`Selecionar livro e capítulo — atual: ${currentBook.name} ${currentChapter}`}
              aria-haspopup="dialog"
              className="flex min-h-[44px] min-w-0 flex-1 items-center gap-1.5 rounded-md pr-1 text-left cursor-pointer touch-manipulation hover:opacity-85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
            >
              <span className="truncate font-dalet-display text-lg font-semibold leading-none text-[var(--dalet-olive-950)]">
                {currentBook.name}
              </span>
              <span className="font-dalet-display text-lg font-semibold leading-none text-[var(--dalet-gold-600)]">
                {currentChapter}
              </span>
              <DaletIcon
                name="chevron-down"
                size={16}
                className="shrink-0 text-[var(--dalet-gold-700)]"
              />
            </button>
            {/* Recolhido: nota e/ou fones entre o título (que trunca)
                e a seta de expandir, só com sessão ativa. */}
            <MusicStatusButton iconSize={20} className="h-[44px] w-[44px] shrink-0" />
            <NarrationStatusButton
              active={audioOpen}
              status={audioStatus}
              barVisible={audioBarVisible}
              onPress={handleToggleAudioFromHeader}
              iconSize={20}
              className="h-[44px] w-[44px] shrink-0"
            />
            <button
              type="button"
              onClick={alternarTelaLimpa}
              aria-pressed={telaLimpa}
              aria-label="Tela limpa — esconder os menus e ler só o texto"
              title="Tela limpa"
              className="inline-flex h-[44px] w-[44px] shrink-0 items-center justify-center rounded-full text-[var(--dalet-ink-muted)] hover:bg-[var(--dalet-ivory-soft)] hover:text-[var(--dalet-olive-950)] transition-colors cursor-pointer touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
            >
              <DaletIcon name="fullscreen" size={20} />
            </button>
            <button
              type="button"
              onClick={toggleReaderHeaderCollapsed}
              aria-expanded="false"
              aria-controls="dalet-reader-fixed-header"
              aria-label="Mostrar cabeçalho do capítulo"
              title="Mostrar cabeçalho"
              className="inline-flex h-[44px] w-[44px] shrink-0 items-center justify-center rounded-full text-[var(--dalet-ink-muted)] hover:bg-[var(--dalet-ivory-soft)] hover:text-[var(--dalet-olive-950)] transition-colors cursor-pointer touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
            >
              <DaletIcon name="chevron-down" size={20} />
            </button>
          </div>
        )}

        {(telaLimpa || !readerHeaderCollapsed) && !(annotationMode && barraCompacta) && (
          <div>
      <ReaderChapterHeader
        annotationMode={annotationMode}
        audioOpen={audioOpen}
        audioBarVisible={audioBarVisible}
        audioStatus={audioStatus}
        palavraNaBibliaOpen={modoSimples ? buscaUniversalOpen : palavra.open}
        commitLocationAndHistory={commitLocationAndHistory}
        copiedKey={copiedKey}
        currentBook={currentBook}
        currentChapter={currentChapter}
        currentEdition={currentEdition}
        enterAnnotationMode={enterAnnotationMode}
        focusedVerseNumber={focusedVerseNumber}
        fontSizePx={fontSizePx}
        handleNextChapter={handleNextChapter}
        handleOpenStudyTool={handleOpenStudyTool}
        handlePreviousChapter={handlePreviousChapter}
        handleShare={handleShare}
        handleToggleAudioFromHeader={handleToggleAudioFromHeader}
        homeTheme={homeTheme}
        isAtBeginning={isAtBeginning}
        isAtEnd={isAtEnd}
        displayPrefs={displayPrefs}
        onChangeDisplayPrefs={updateDisplayPrefs}
        loadingChapter={loadingChapter}
        onGoBack={onGoBack}
        onOpenToolsMenu={() => setToolsMenuOpen(true)}
        onCollapseHeader={toggleReaderHeaderCollapsed}
        onOpenPalavraNaBiblia={() => abrirBuscaDoLeitor()}
        toolsMenuHasExtra={livingVerseAvailable || verseScopeAvailable}
        interlinearOn={recursos.interlinear && displayPrefs.interlinear}
        onToggleInterlinear={() =>
          updateDisplayPrefs({ interlinear: !displayPrefs.interlinear })
        }
        openBookSelector={openBookSelector}
        selectedEditionId={selectedEditionId}
        selectedVerseNumber={selectedVerseNumber}
        setBookSelectorOpen={setBookSelectorOpen}
        setFocusedVerseNumber={setFocusedVerseNumber}
        setSelectedEditionId={setSelectedEditionId}
        setSelectedVerseNumber={setSelectedVerseNumber}
        setSettingsOpen={setSettingsOpen}
        setStudyMode={setStudyMode}
        menuWorkspace={
          <Suspense fallback={null}>
            <WorkspaceLayoutMenu
              config={workspaceConfig}
              onConfigChange={setWorkspaceConfig}
              primaryReference={{
                bookId: currentBook.id,
                chapter: currentChapter,
                verse: selectedVerseNumber ?? focusedVerseNumber,
                translationId: selectedEditionId,
              }}
              onJumpPrimary={(reference) => {
                const book = BIBLICAL_BOOKS.find(
                  (entry) => entry.id === reference.bookId,
                );
                if (book) {
                  commitLocationAndHistory(
                    book,
                    reference.chapter,
                    reference.verse,
                    reference.translationId === 'CVC' ? 'CVC' : 'ARC',
                  );
                }
              }}
            />
          </Suspense>
        }
        setStudyPanelOpen={setStudyPanelOpen}
        setTypographyOpen={setTypographyOpen}
        setVerseScopeOpen={setVerseScopeOpen}
        setHomeTheme={setHomeTheme}
        studyMode={studyModeEfetivo}
        telaLimpa={telaLimpa}
        onToggleTelaLimpa={alternarTelaLimpa}
        modoSimples={modoSimples}
        toolbarPopoversRef={toolbarPopoversRef}
        typographyOpen={typographyOpen}
        updateFontSize={updateFontSize}
        verses={verses}
      />
          </div>
        )}

        {annotationMode && (
          <div className={`${barraCompacta ? 'mt-0' : 'mt-2'} lg:mx-auto lg:max-w-[800px]`}>
      <Suspense fallback={null}>
      <ReaderAnnotationBar
        annotationHelpOpen={annotationHelpOpen}
        annotationMode={annotationMode}
        annotationTone={annotationTone}
        annotationTool={annotationTool}
        canRedoAnnotation={annotationRedoStack.length > 0}
        canUndoAnnotation={annotationUndoStack.length > 0}
        compacta={barraCompacta}
        faixaInicio={faixaInicio}
        itensDoLivro={itensAnotacaoDoLivro}
        livroNome={currentBook.name}
        capituloAtual={currentChapter}
        projetos={projetosCaderno}
        projetoId={annotationProjetoId}
        referenciaCruzada={annotationRefCruzada}
        strong={annotationStrong}
        estilo={annotationEstilo}
        categoria={annotationCategoria}
        exitAnnotationMode={exitAnnotationMode}
        onJumpItem={irParaItemAnotacao}
        openPanelTab={openPanelTab}
        redoAnnotation={redoAnnotation}
        setAnnotationHelpOpen={setAnnotationHelpOpen}
        setAnnotationTone={setAnnotationTone}
        setAnnotationTool={setAnnotationTool}
        setCategoria={setAnnotationCategoria}
        setEstilo={setAnnotationEstilo}
        setProjetoId={setAnnotationProjetoId}
        setReferenciaCruzada={setAnnotationRefCruzada}
        setStrong={setAnnotationStrong}
        undoAnnotation={undoAnnotation}
      />
      </Suspense>
          </div>
        )}
      </div>

      {readerColumnOrWorkspace}

      {/* Player inferior compacto de áudio do capítulo (Fase 3A) */}
      {audioBarJaAberta && (
      <Suspense fallback={null}>
      <ChapterAudioBar
        isVisible={audioOpen && audioBarVisible}
        status={audioStatus}
        bookName={currentBook.name}
        bookAbbr={currentBook.abbr}
        chapter={currentChapter}
        translationShortLabel={currentEdition.shortLabel}
        currentVerseNumber={audioVerseNumber}
        totalVerses={verses.length}
        speed={audioPrefs.rate}
        voices={audioVoices}
        selectedVoiceURI={audioPrefs.voiceURI}
        errorMessage={audioError}
        finishedMessage={audioFinishedMessage}
        continueNextChapter={audioPrefs.continueNextChapter}
        onToggleContinueNextChapter={handleToggleContinueNextChapter}
        onTogglePlayPause={handleToggleAudioPlayPause}
        onHideBar={() => setAudioBarVisible(false)}
        onStopAndClose={() => stopChapterAudio(true)}
        onPreviousVerse={handleAudioPreviousVerse}
        onNextVerse={handleAudioNextVerse}
        onRestartChapter={() => speakVerseAtIndex(0)}
        onCycleSpeed={handleCycleAudioSpeed}
        onSelectVoice={handleSelectAudioVoice}
      />
      </Suspense>
      )}

      {/* Painel de estudo só monta com ferramenta pedida (25 dez
          2026): montado fechado no Estudo, ele baixava e processava
          na abertura do Leitor o painel inteiro e suas bases
          (comentários clássicos, Mackintosh de Gênesis, introduções)
          sem nada na tela — medido no build: 38 arquivos,
          1.111.802 bytes (404.083 gzip) além do Leitor. Fechado, o
          painel já devolvia null; agora nem monta. No Workspace o
          pedido é consumido pelo ambiente, então a folha nem pisca.
          Só o acionado carrega. */}
      {recursos.ferramentasAvancadas && studyToolRequest && !studyModeEfetivo && (
      <Suspense fallback={avisoCarregando('Carregando estudo…')}>
      <ReaderStudyPanel
        request={studyToolRequest}
        currentBook={currentBook}
        currentChapter={currentChapter}
        contextVerse={contextVerse}
        chapterVerseCount={verses.length}
        chapterHeadings={chapterHeadings}
        onClose={() => setStudyToolRequest(null)}
        onSelectChapter={(chapter) =>
          handleSelectLocation(currentBook, chapter)
        }
        onOpenWord={(code, verse) => {
          setStudyToolRequest(null);
          openWordStudy(code, verse.number, verse.text, code);
        }}
        onJumpToReference={(bookId, chapterNum, verseNum) => {
          const targetBook = BIBLICAL_BOOKS.find((b) => b.id === normalizarBookIdCanonico(bookId));
          if (targetBook) {
            setStudyToolRequest(null);
            handleSelectLocation(targetBook, chapterNum, verseNum);
          }
        }}
        onOpenAtlas={() => {
          setStudyToolRequest(null);
          onNavigateModule('atlas-biblico');
        }}
        onOpenJosefo={() => {
          setStudyToolRequest(null);
          onNavigateModule('biblioteca-biblica', abrirLeitura('textos-antigos'));
        }}
        onOpenLab={() => {
          setStudyToolRequest(null);
          handleOpenStudyTool('laboratorio-exegese');
        }}
        onOpenCentro={(departamento, palavra) => {
          setStudyToolRequest(null);
          onNavigateModule('centro-estudos', abrirCentroPalavra({
            departamento,
            code: palavra?.code,
            original: palavra?.original,
            transliteration: palavra?.transliteration,
            meaning: palavra?.meaning,
            bookId: currentBook.id,
            bookName: currentBook.name,
            chapter: currentChapter,
            verse: palavra?.verse ?? contextVerse?.number,
          }));
        }}
      />
      </Suspense>
      )}

      {buscaUniversalOpen && (
        <Suspense
          fallback={avisoCarregando('Carregando busca…')}
        >
          <BuscaUniversalSheet
            isOpen={buscaUniversalOpen}
            onClose={() => setBuscaUniversalOpen(false)}
            consultaInicial={buscaConsultaInicial}
            onNavigateModule={onNavigateModule}
            onDestinoLocal={abrirDestinoBusca}
            renderRespostaPergunta={(pergunta, responderAgora, aoResponder) => (
              <Suspense
                fallback={
                  <p className="text-sm text-[var(--dalet-ink-muted)]" role="status">
                    Preparando a resposta…
                  </p>
                }
              >
                <RespostaPerguntaBusca
                  pergunta={pergunta}
                  responderAgora={responderAgora}
                  aoResponder={aoResponder}
                  onAbrirVersiculo={(bookId, chapter, verse) => {
                    const book = BIBLICAL_BOOKS.find((b) => b.id === bookId);
                    if (!book) return;
                    setBuscaUniversalOpen(false);
                    handleSelectLocation(
                      book,
                      Math.min(chapter, book.chapters),
                      verse,
                    );
                  }}
                  onAbrirStrong={(code) => {
                    setBuscaUniversalOpen(false);
                    onNavigateModule('dicionario-strong', abrirStrong(code));
                  }}
                  onContinuarNoAssistente={(consulta) => {
                    try {
                      window.localStorage.setItem(ASSISTANT_PREFILL_KEY, consulta);
                    } catch {
                      // sem localStorage, abre o Assistente mesmo assim
                    }
                    setBuscaUniversalOpen(false);
                    onNavigateModule('assistente-investigacao');
                  }}
                />
              </Suspense>
            )}
          />
        </Suspense>
      )}

      {!modoSimples && palavra.montada && (
        <Suspense
          fallback={avisoCarregando('Carregando concordância…')}
        >
          <PalavraNaBibliaHost
            estado={palavra}
            currentBook={currentBook}
            currentChapter={currentChapter}
            verses={verses}
            onIrParaOcorrencia={(destino, fecharFolha, termo) => {
              const book = BIBLICAL_BOOKS.find((b) => b.id === normalizarBookIdCanonico(destino.bookId));
              if (!book) return;
              handleSelectLocation(
                book,
                Math.min(destino.chapter, book.chapters),
                destino.verse,
                destino.traducao,
              );
              if (fecharFolha) palavra.guardarVoltar(termo);
            }}
            onAbrirFichaStrong={(code) => {
              palavra.fechar();
              onNavigateModule('dicionario-strong', abrirStrong(code));
            }}
            onOpenUniversalSearch={abrirBuscaUniversal}
            onOpenPesquisaAvancada={(consulta) =>
              handleOpenStudyTool('pesquisa-avancada', consulta)
            }
            renderSentidos={(props) => (
              <Suspense
                fallback={
                  <p role="status" className="text-sm text-[var(--dalet-ink-muted)]">
                    Carregando os sentidos…
                  </p>
                }
              >
                <SentidosPanel {...props} />
              </Suspense>
            )}
          />
        </Suspense>
      )}

      {folhasJaAbertas && (
      <Suspense fallback={avisoCarregando('Carregando…')}>
      <ReaderSheets
        annotationsList={annotationsList}
        bookSelectorOpen={bookSelectorOpen}
        copiedKey={copiedKey}
        currentBook={currentBook}
        currentChapter={currentChapter}
        currentEdition={currentEdition}
        favoriteList={favoriteList}
        favoritesByKey={favoritesByKey}
        fontSizePx={fontSizePx}
        handleChangeHighlight={handleChangeHighlight}
        handleClearHistory={handleClearHistory}
        handleCopyVerse={handleCopyVerse}
        handleOpenStudyTool={handleOpenStudyTool}
        handleSaveNote={handleSaveNote}
        handleSelectLocation={handleSelectLocation}
        handleShare={handleShare}
        handleToggleFavorite={handleToggleFavorite}
        highlightsByKey={highlightsByKey}
        notesByKey={notesByKey}
        onNavigateModule={onNavigateModule}
        openBookSelector={openBookSelector}
        openWordStudy={openWordStudy}
        panelTabRequest={panelTabRequest}
        readingHistory={readingHistory}
        reportWriteResult={reportWriteResult}
        selectedEditionId={selectedEditionId}
        selectedTerm={selectedTerm}
        selectedVerse={selectedVerse}
        selectedVerseKey={selectedVerseKey}
        selectedVerseNumber={selectedVerseNumber}
        setBookSelectorOpen={setBookSelectorOpen}
        setFocusedVerseNumber={setFocusedVerseNumber}
        setSelectedTerm={setSelectedTerm}
        setSelectedVerseNumber={setSelectedVerseNumber}
        setStudyPanelOpen={setStudyPanelOpen}
        setVerseScopeOpen={setVerseScopeOpen}
        setWordStudy={setWordStudy}
        studyPanelOpen={studyPanelOpen}
        verseOccurrences={verseOccurrences}
        verseOccurrencesLoading={verseOccurrencesLoading}
        verseScopeOpen={verseScopeOpen}
        verses={verses}
        wordStudy={studyModeEfetivo ? null : wordStudy}
        modoSimples={modoSimples}
        onOpenCadernoEditor={() => {
          if (selectedVerse) abrirAnotacaoVersiculo(selectedVerse.number);
        }}
      />
      </Suspense>
      )}

      {modoSimples && significadoSimples && (
        <Suspense
          fallback={avisoCarregando('Carregando significado…')}
        >
          <SignificadoSimplesSheet
            context={significadoSimples}
            onClose={() => setSignificadoSimples(null)}
            onAbrirEstudo={(context) => {
              setSignificadoSimples(null);
              setModoApp('estudo');
              setWordStudy({ ...context, initialStrongCode: null });
            }}
            onJumpToReference={(bookId, chapterNum, verseNum) => {
              const targetBook = BIBLICAL_BOOKS.find((b) => b.id === normalizarBookIdCanonico(bookId));
              if (targetBook) {
                setSignificadoSimples(null);
                handleSelectLocation(targetBook, chapterNum, verseNum);
              }
            }}
          />
        </Suspense>
      )}

      {retornoNomeVerbete && !nomeVerbeteAbertoId && (
        <div className={`fixed right-4 z-[130] flex items-center gap-1 rounded-full border border-[#C69B3A] bg-[#14100A] p-1 shadow-xl print:hidden ${classeAcimaDaRadio(radioTocando)}`}>
          <button
            type="button"
            onClick={voltarAoPontoDoNome}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-full px-4 text-sm font-bold text-[#F5EBD0] hover:bg-white/10"
          >
            ↩ Voltar a {retornoNomeVerbete.bookName}{' '}
            {retornoNomeVerbete.chapter}
            {retornoNomeVerbete.verse
              ? `:${retornoNomeVerbete.verse}`
              : ''}
          </button>
          <button
            type="button"
            aria-label="Descartar retorno ao ponto de leitura"
            title="Descartar retorno"
            onClick={() => setRetornoNomeVerbete(null)}
            className="flex h-[44px] w-[44px] items-center justify-center rounded-full text-[#C9B98F] hover:bg-white/10"
          >
            ×
          </button>
        </div>
      )}

      {!studyModeEfetivo && nomeVerbeteAbertoId && (
        <Suspense
          fallback={avisoCarregando('Carregando verbete…')}
        >
          <NomeVerbeteSheet
            nomeId={nomeVerbeteAbertoId}
            hostBridge={nomeVerbeteHostBridge}
            onFechar={() => setNomeVerbeteAbertoId(null)}
          />
        </Suspense>
      )}
      </div>
    </div>
  );
}
