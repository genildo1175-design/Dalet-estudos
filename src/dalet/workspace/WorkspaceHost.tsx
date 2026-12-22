/**
 * Hospedeiro do Workspace dentro do Leitor (Lotes 0, 1, 2 e 3).
 *
 * Liga o motor (`DaletWorkspace`) ao conteúdo real: cada lugar de
 * painel mostra a Bíblia (a coluna de leitura que o Leitor passa
 * pronta, sem cópia), uma ferramenta do Leitor já existente
 * (`ReaderStudyPanelContent`) ou uma ferramenta do catálogo do
 * Lote 2 por adaptador preguiçoso (`WorkspaceCatalogPanel`),
 * escolhida pelo registro de módulos. Cada painel tem seu seletor
 * organizado por categorias; escolher um módulo que já está em
 * outro lugar troca os dois de lugar, para nunca duplicar a leitura
 * nem uma ferramenta. Pedido de abertura vindo de uma ferramenta
 * (ex.: Strong a partir do Interlinear) reaproveita o lugar onde a
 * ferramenta já está ou ocupa outro lugar visível, com a semente do
 * pedido.
 *
 * Lote 3 — sincronização: cada painel acompanha a Bíblia
 * principal, fica independente ou pertence a um grupo com
 * referência própria (`workspaceSync.ts` é o distribuidor
 * central). Só o painel principal atualiza a posição global de
 * leitura; navegação dentro de painel independente ou de grupo
 * muda só o contexto dele/do grupo. Este arquivo só é importado
 * com `React.lazy` pelo Leitor, junto do motor e da biblioteca de
 * divisórias.
 */
import {
  Suspense,
  lazy,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import {
  BIBLICAL_BOOKS,
  type BiblicalBook,
  type ReaderVerse,
} from '../data/biblicalBooks';
// Ferramentas do Leitor sob demanda (21 dez 2026, velocidade
// medida): o hospedeiro não baixa mais o painel de ferramentas
// nem os comentários clássicos (352 kB) só para abrir o
// ambiente — quem usa só painéis do catálogo não paga esse
// peso, e quem usa ferramenta do Leitor vê o ambiente montar
// enquanto ela chega, em paralelo.
const ReaderStudyPanelContent = lazy(() =>
  import('../components/reader/ReaderStudyPanel').then((m) => ({
    default: m.ReaderStudyPanelContent,
  })),
);
import {
  getBiblicalTextService,
  type BibleTranslationId,
} from '../services/biblicalTextService';
import {
  headingsForChapter,
  loadSectionHeadings,
} from '../services/sectionHeadingsService';
import { DaletWorkspace } from './DaletWorkspace';
import { WorkspaceCatalogPanel } from './WorkspaceCatalogPanel';
import { WorkspaceSyncControl } from './WorkspaceSyncControl';
import { DaletIcon } from '../ui/DaletIcons';
import { PanelColorPicker } from '../ui/PanelColorPicker';
import {
  panelColorModoAttr,
  panelColorStyle,
  usePanelColor,
} from '../ui/panelColors';
import {
  bringFloatingToFront,
  closePanel,
  dockTreeSlots,
  effectiveDockTree,
  floatPanel,
  floatingOf,
  isClosed,
  reopenPanel,
  setFloatingMinimized,
  workspaceActiveSlots,
} from './workspaceFloating';
import {
  WORKSPACE_ALL_MODULES,
  WORKSPACE_MODULE_CATEGORIES,
  WORKSPACE_PRIMARY_MODULE,
  workspaceModuleEntry,
  workspaceToolModule,
} from './workspaceRegistro';
import {
  applyPanelNavigation,
  createSyncGroup,
  deleteSyncGroup,
  panelSyncOf,
  renameSyncGroup,
  resolvePanelSyncContext,
  setPanelSyncMode,
  syncGroupOf,
  syncReferenceRevision,
  workspaceSyncColorHex,
} from './workspaceSync';
import {
  WORKSPACE_PANEL_SLOTS,
  type PanelContext,
  type WorkspaceConfig,
  type WorkspacePanelSeed,
  type WorkspaceSyncReference,
  type WorkspaceWordStudyRequest,
} from './workspaceTipos';

export interface WorkspaceHostProps {
  config: WorkspaceConfig;
  onConfigChange: (config: WorkspaceConfig) => void;
  context: PanelContext;
  contextLabel: string;
  /** Coluna de leitura atual, sem duplicar. */
  primary: ReactNode;
  currentBook: BiblicalBook;
  currentChapter: number;
  contextVerse: ReaderVerse | null;
  chapterVerseCount: number;
  chapterHeadings: Map<number, string>;
  onSelectChapter: (chapter: number) => void;
  onOpenWord: (code: string, verse: ReaderVerse) => void;
  onJumpToReference: (bookId: string, chapter: number, verse: number) => void;
  onOpenAtlas: (lugarId?: string) => void;
  /** Módulo do aplicativo fora do catálogo (Personagens, Genealogias). */
  onOpenAppModule?: (
    moduleId: import('../core/navigation').DaletModuleId,
    destino?: import('../core/destinos').DaletDestino,
  ) => void;
  carregarLugaresAtlas?: () => Promise<
    import('../core/cadernoBase').CadernoLugarOpcao[]
  >;
  /** Palavra clicada no texto: ficha abre num painel do Ambiente. */
  wordStudyRequest?: WorkspaceWordStudyRequest | null;
}

interface PanelChapterData {
  verses: ReaderVerse[];
  headings: Map<number, string>;
}

function referenceLabelOf(reference: WorkspaceSyncReference): string {
  const book =
    BIBLICAL_BOOKS.find((entry) => entry.id === reference.bookId) ??
    BIBLICAL_BOOKS[0];
  return reference.verse
    ? `${book.name} ${reference.chapter}:${reference.verse}`
    : `${book.name} ${reference.chapter}`;
}

function chapterKey(reference: WorkspaceSyncReference): string {
  return `${reference.translationId}:${reference.bookId}:${reference.chapter}`;
}

/**
 * Identidade de cor do painel do Workspace: ferramenta do Leitor
 * compartilha a cor com o mesmo painel fora do Workspace
 * (`estudo-comentarios` etc.); catálogo e Bíblia têm identidade
 * própria. A cor segue a ferramenta, não o lugar.
 */
function workspacePanelColorId(moduleId: string): string {
  if (moduleId.startsWith('ferramenta:')) {
    return `estudo-${moduleId.slice('ferramenta:'.length)}`;
  }
  return `workspace-${moduleId.replace(/[^a-z0-9]+/gi, '-')}`;
}

/** Aplica as variáveis da cor escolhida ao contêiner do painel. */
function PanelColorScope({
  panelId,
  className,
  children,
}: {
  panelId: string;
  className: string;
  children: ReactNode;
}) {
  const color = usePanelColor(panelId);
  return (
    <div
      className={className}
      style={color ? panelColorStyle(color) : undefined}
      {...(color ? panelColorModoAttr(color) : {})}
    >
      {children}
    </div>
  );
}

export function WorkspaceHost(props: WorkspaceHostProps) {
  const { config, onConfigChange, context, contextLabel, primary } = props;
  const [seeds, setSeeds] = useState<
    Record<number, WorkspacePanelSeed>
  >({});
  const seedNonceRef = useRef(0);
  // Capítulos de contextos independentes/de grupo, por referência.
  // Só lugares visíveis buscam; lugar fora do modelo não recebe
  // evento nem faz requisição.
  const [chapterData, setChapterData] = useState<
    Record<string, PanelChapterData>
  >({});
  const [chapterErrors, setChapterErrors] = useState<
    Record<string, boolean>
  >({});
  const [retryToken, setRetryToken] = useState(0);

  // Lote 4: visível é encaixado ou flutuante não minimizado;
  // minimizado/fechado não busca capítulo nem recebe evento novo.
  const visibleSlots = useMemo(
    () => workspaceActiveSlots(config),
    [config],
  );

  // Pré-carga ociosa da Ficha da Palavra e do Strong (21 dez
  // 2026): clicar numa palavra abre um dos dois; com o pedaço já
  // no aparelho, a abertura não espera a rede. Nunca com
  // economia de dados ligada.
  useEffect(() => {
    const conexao = (navigator as Navigator & {
      connection?: { saveData?: boolean };
    }).connection;
    if (conexao?.saveData) return;
    const janela = window as Window & {
      requestIdleCallback?: (
        callback: () => void,
        opcoes?: { timeout: number },
      ) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    const baixar = () => {
      void import('./panels/FichaPalavraPanel').catch(() => undefined);
      void import('./panels/StrongPanel').catch(() => undefined);
    };
    if (janela.requestIdleCallback) {
      const id = janela.requestIdleCallback(baixar, { timeout: 4000 });
      return () => janela.cancelIdleCallback?.(id);
    }
    const id = window.setTimeout(baixar, 2000);
    return () => window.clearTimeout(id);
  }, []);

  const effective = useMemo(
    () =>
      Array.from({ length: WORKSPACE_PANEL_SLOTS }, (_, slot) =>
        resolvePanelSyncContext(config, slot, context),
      ),
    [config, context],
  );

  const neededChapters = useMemo(() => {
    const needed = new Map<string, WorkspaceSyncReference>();
    for (const slot of visibleSlots) {
      const entry = workspaceModuleEntry(
        config.panelModuleIds[slot] ?? WORKSPACE_PRIMARY_MODULE.id,
      );
      if (entry.kind !== 'ferramenta-leitor') continue;
      const { reference, followsPrimary } = effective[slot];
      if (!followsPrimary) needed.set(chapterKey(reference), reference);
    }
    return needed;
  }, [visibleSlots, config.panelModuleIds, effective]);

  useEffect(() => {
    let active = true;
    for (const [key, reference] of neededChapters) {
      if (chapterData[key]) continue;
      const translationId = (
        reference.translationId === 'CVC' ? 'CVC' : 'ARC'
      ) as BibleTranslationId;
      Promise.all([
        getBiblicalTextService().getChapterVerses(
          reference.bookId,
          reference.chapter,
          translationId,
        ),
        loadSectionHeadings(reference.bookId),
      ])
        .then(([result, headings]) => {
          if (!active) return;
          setChapterData((prev) => ({
            ...prev,
            [key]: {
              verses: result.verses.map((verse) => ({
                number: verse.verseNumber,
                text: verse.text,
                translationCode: verse.translationId,
                crossRefHints: [],
              })),
              headings: headingsForChapter(headings, reference.chapter),
            },
          }));
          setChapterErrors((prev) => ({ ...prev, [key]: false }));
        })
        .catch(() => {
          if (active) {
            setChapterErrors((prev) => ({ ...prev, [key]: true }));
          }
        });
    }
    return () => {
      active = false;
    };
    // chapterData fora das dependências: só busca o que falta.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [neededChapters, retryToken]);

  const selectModule = (slot: number, moduleId: string) => {
    const panelModuleIds = [...config.panelModuleIds];
    const outro = panelModuleIds.indexOf(moduleId);
    // A Ficha da Palavra guardada acompanha a ferramenta ao trocar
    // de lugar; sair da ficha sem troca descarta a palavra guardada.
    const panelWordStudies = { ...config.panelWordStudies };
    if (outro >= 0 && outro !== slot) {
      // Troca de lugar em vez de duplicar leitura ou ferramenta.
      // A sincronização é do lugar de painel e fica onde está.
      panelModuleIds[outro] = panelModuleIds[slot];
      const aqui = panelWordStudies[slot];
      const la = panelWordStudies[outro];
      if (la) panelWordStudies[slot] = la;
      else delete panelWordStudies[slot];
      if (aqui) panelWordStudies[outro] = aqui;
      else delete panelWordStudies[outro];
    } else if (moduleId !== 'catalogo:ficha-palavra') {
      delete panelWordStudies[slot];
    }
    panelModuleIds[slot] = moduleId;
    onConfigChange({ ...config, panelModuleIds, panelWordStudies });
  };

  /**
   * Abertura pedida por uma ferramenta: reaproveita o lugar onde ela
   * já está; senão ocupa outro lugar visível que não seja o da
   * Bíblia nem o de quem pediu; em tela única, abre a divisão dupla.
   */
  const openModule = useCallback(
    (
      fromSlot: number,
      moduleId: string,
      seed?: Omit<WorkspacePanelSeed, 'nonce'>,
    ) => {
      seedNonceRef.current += 1;
      const nonce = seedNonceRef.current;
      const panelModuleIds = [...config.panelModuleIds];
      let next = config;
      let target = panelModuleIds.indexOf(moduleId);
      if (target >= 0 && floatingOf(config, target)) {
        // Já está em janela flutuante: restaura e traz para frente.
        next = bringFloatingToFront(
          setFloatingMinimized(config, target, false),
          target,
        );
      } else if (target >= 0 && isClosed(config, target)) {
        next = reopenPanel(config, target);
      } else {
        const docked = dockTreeSlots(effectiveDockTree(config));
        if (target < 0 || !docked.includes(target)) {
          target =
            docked.find(
              (slot) =>
                slot !== fromSlot &&
                panelModuleIds[slot] !== WORKSPACE_PRIMARY_MODULE.id,
            ) ??
            docked.find((slot) => slot !== fromSlot) ??
            fromSlot;
          const atual = panelModuleIds.indexOf(moduleId);
          const panelWordStudies = { ...config.panelWordStudies };
          if (atual >= 0 && atual !== target) {
            panelModuleIds[atual] = panelModuleIds[target];
            const aqui = panelWordStudies[target];
            const la = panelWordStudies[atual];
            if (la) panelWordStudies[target] = la;
            else delete panelWordStudies[target];
            if (aqui) panelWordStudies[atual] = aqui;
            else delete panelWordStudies[atual];
          } else if (moduleId !== 'catalogo:ficha-palavra') {
            delete panelWordStudies[target];
          }
          panelModuleIds[target] = moduleId;
          next = { ...config, panelModuleIds, panelWordStudies };
        }
      }
      // Ficha da Palavra aberta entra no contrato do ambiente:
      // palavra, referência e código ficam na configuração, para
      // salvar/restaurar/exportar reabrir a mesma ficha.
      if (moduleId === 'catalogo:ficha-palavra' && seed?.wordContext) {
        next = {
          ...next,
          panelWordStudies: {
            [target]: {
              wordContext: seed.wordContext,
              ...(seed.strongCode
                ? { strongCode: seed.strongCode }
                : {}),
            },
          },
        };
      }
      setSeeds((prev) => ({
        ...prev,
        [target]: { ...seed, nonce },
      }));
      onConfigChange(next);
    },
    [config, onConfigChange],
  );

  /**
   * Navegação pedida dentro de um painel, pela política do Lote 3:
   * sincronizado move a Bíblia principal; independente e grupo
   * mudam só o próprio contexto, sem tocar a posição global.
   */
  const navigatePanel = useCallback(
    (slot: number, bookId: string, chapter: number, verse: number) => {
      const reference: WorkspaceSyncReference = {
        bookId,
        chapter,
        verse,
        translationId: effective[slot].reference.translationId,
      };
      const result = applyPanelNavigation(config, slot, reference);
      if (result.target === 'principal') {
        props.onJumpToReference(bookId, chapter, verse);
      } else if (result.config !== config) {
        onConfigChange(result.config);
      }
    },
    [config, effective, onConfigChange, props],
  );

  // Semente de abertura é pedido de uma vez (21 dez 2026): quando
  // o texto principal muda de versículo/palavra, a semente antiga
  // expira e o contexto novo manda — sem isto, um Strong semeado
  // uma vez ficava preso naquele verbete para sempre. A Ficha da
  // Palavra é exceção: a semente dela é o próprio conteúdo.
  // Declarado antes do efeito da ficha para a semente nova do
  // clique não ser apagada junto com as antigas.
  const contextRevision = context.revision;
  const primeiraRevisaoRef = useRef(true);
  useEffect(() => {
    if (primeiraRevisaoRef.current) {
      primeiraRevisaoRef.current = false;
      return;
    }
    setSeeds((prev) => {
      const entries = Object.entries(prev).filter(([slot]) =>
        config.panelModuleIds[Number(slot)] ===
        'catalogo:ficha-palavra',
      );
      return entries.length === Object.keys(prev).length
        ? prev
        : Object.fromEntries(entries);
    });
    // Só a revisão do contexto dispara; config atual basta.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [contextRevision]);

  // Ficha da palavra clicada no texto principal (15 dez 2026):
  // reaproveita o painel da ficha; havendo Dicionário Strong aberto
  // e código conhecido, semeia ele; senão abre a ficha num painel
  // visível sem duplicar — em tela única, abre a divisão dupla.
  const wordRequestNonceRef = useRef(0);
  const wordStudyRequest = props.wordStudyRequest;
  useEffect(() => {
    if (!wordStudyRequest) return;
    if (wordRequestNonceRef.current === wordStudyRequest.nonce) return;
    wordRequestNonceRef.current = wordStudyRequest.nonce;
    const primarySlot = Math.max(
      0,
      config.panelModuleIds.indexOf(WORKSPACE_PRIMARY_MODULE.id),
    );
    const code = wordStudyRequest.initialStrongCode ?? undefined;
    const hasFicha = config.panelModuleIds.includes(
      'catalogo:ficha-palavra',
    );
    const hasStrong = config.panelModuleIds.includes('catalogo:strong');
    if (!hasFicha && hasStrong && code) {
      openModule(primarySlot, 'catalogo:strong', { strongCode: code });
      return;
    }
    if (!hasFicha && config.layout === 'tela-unica') {
      const panelModuleIds = [...config.panelModuleIds];
      panelModuleIds[1] = 'catalogo:ficha-palavra';
      seedNonceRef.current += 1;
      setSeeds((prev) => ({
        ...prev,
        [1]: {
          wordContext: wordStudyRequest.context,
          strongCode: code,
          nonce: seedNonceRef.current,
        },
      }));
      onConfigChange({
        ...config,
        layout: 'dupla-vertical',
        panelModuleIds,
        panelWordStudies: {
          1: {
            wordContext: wordStudyRequest.context,
            ...(code ? { strongCode: code } : {}),
          },
        },
      });
      return;
    }
    openModule(primarySlot, 'catalogo:ficha-palavra', {
      wordContext: wordStudyRequest.context,
      strongCode: code,
    });
    // Só o nonce do pedido dispara; config/openModule atuais bastam.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [wordStudyRequest]);

  const panelHeader = (slot: number, moduleId: string) => {
    const isPrimary =
      workspaceModuleEntry(moduleId).kind === 'leitor';
    const { reference } = effective[slot];
    return (
      <div className="flex shrink-0 items-center gap-2 border-b border-[var(--dalet-border)] px-3 py-1.5">
        <label
          htmlFor={`dalet-workspace-module-${slot}`}
          className="shrink-0 text-xs font-semibold uppercase tracking-[0.08em] text-[var(--dalet-gold-700)]"
        >
          Painel {slot + 1}
        </label>
        <select
          id={`dalet-workspace-module-${slot}`}
          aria-label={`Ferramenta do painel ${slot + 1}`}
          value={moduleId}
          onChange={(event) => selectModule(slot, event.target.value)}
          className="min-h-[40px] min-w-0 flex-1 rounded-lg border border-[var(--dalet-border)] bg-[var(--dalet-surface)] px-2 text-sm text-[var(--dalet-ink)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
        >
          {WORKSPACE_MODULE_CATEGORIES.map((category) => {
            const entries = WORKSPACE_ALL_MODULES.filter(
              (entry) => entry.category === category,
            );
            if (entries.length === 0) return null;
            return (
              <optgroup key={category} label={category}>
                {entries.map((entry) => (
                  <option key={entry.id} value={entry.id}>
                    {entry.label}
                  </option>
                ))}
              </optgroup>
            );
          })}
        </select>
        <PanelColorPicker panelId={workspacePanelColorId(moduleId)} />
        {!isPrimary && (
          <WorkspaceSyncControl
            slot={slot}
            sync={panelSyncOf(config, slot)}
            groups={config.syncGroups ?? []}
            referenceLabel={referenceLabelOf(reference)}
            onSetMode={(next) =>
              onConfigChange(
                setPanelSyncMode(config, slot, next, reference),
              )
            }
            onCreateGroup={() =>
              onConfigChange(createSyncGroup(config, slot, reference))
            }
            onRenameGroup={(groupId, name) =>
              onConfigChange(renameSyncGroup(config, groupId, name))
            }
            onDeleteGroup={(groupId) =>
              onConfigChange(deleteSyncGroup(config, groupId))
            }
            onGoToReference={(input) => {
              const resolved =
                getBiblicalTextService().resolveReference(input);
              if (!resolved) return false;
              navigatePanel(
                slot,
                resolved.book.id,
                resolved.chapter,
                resolved.verse,
              );
              return true;
            }}
          />
        )}
        {!floatingOf(config, slot) && (
          <>
            <button
              type="button"
              aria-label={`Flutuar painel ${slot + 1} como janela`}
              title="Flutuar como janela"
              onClick={() => onConfigChange(floatPanel(config, slot))}
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-[var(--dalet-ink-muted)] cursor-pointer hover:bg-[var(--dalet-ivory)] hover:text-[var(--dalet-ink)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
            >
              <DaletIcon name="window-popup" className="h-4 w-4" />
            </button>
            <button
              type="button"
              aria-label={`Fechar painel ${slot + 1} (volta pela bandeja de painéis fechados)`}
              title="Fechar painel"
              onClick={() => onConfigChange(closePanel(config, slot))}
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-[var(--dalet-ink-muted)] cursor-pointer hover:bg-[var(--dalet-ivory)] hover:text-[var(--dalet-ink)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
            >
              <DaletIcon name="close" className="h-4 w-4" />
            </button>
          </>
        )}
      </div>
    );
  };

  const panels = Array.from({ length: WORKSPACE_PANEL_SLOTS }, (_, slot) => {
    const moduleId = config.panelModuleIds[slot] ?? WORKSPACE_PRIMARY_MODULE.id;
    const entry = workspaceModuleEntry(moduleId);
    if (entry.kind === 'leitor') {
      return (
        <PanelColorScope
          panelId={workspacePanelColorId(entry.id)}
          className="flex min-h-0 min-w-0 flex-1 flex-col bg-[var(--dalet-surface)]"
        >
          {panelHeader(slot, entry.id)}
          <div className="min-h-0 flex-1 overflow-y-auto pr-1">{primary}</div>
        </PanelColorScope>
      );
    }
    const { reference, followsPrimary } = effective[slot];
    const sync = panelSyncOf(config, slot);
    const group =
      sync.mode === 'grupo' ? syncGroupOf(config, sync.groupId) : null;
    const label = followsPrimary
      ? contextLabel
      : referenceLabelOf(reference);
    const panelContext: PanelContext = {
      ...reference,
      // Palavra/Strong clicados no texto principal só vão para
      // painel sincronizado; independente e grupo mantêm a
      // referência própria, sem palavra emprestada.
      word: followsPrimary ? context.word : undefined,
      strongCode: followsPrimary ? context.strongCode : undefined,
      panelId: `painel-${slot + 1}`,
      referenceLabel: label,
      origin: followsPrimary
        ? 'principal'
        : group
          ? `grupo:${group.id}`
          : `painel-${slot + 1}`,
      revision: followsPrimary
        ? context.revision
        : syncReferenceRevision(reference),
    };
    const statusLabel = followsPrimary
      ? `Acompanha ${label}`
      : group
        ? `Grupo ${group.name} · ${label}`
        : `Independente · ${label}`;

    const readerTool = () => {
      if (followsPrimary) {
        return (
          <Suspense
            fallback={
              <p role="status" className="p-4 text-sm text-[var(--dalet-ink-muted)]">
                Carregando ferramenta…
              </p>
            }
          >
          <ReaderStudyPanelContent
            key={entry.id}
            request={{
              id: workspaceToolModule(entry.id).toolId,
              scope: workspaceToolModule(entry.id).scope,
            }}
            currentBook={props.currentBook}
            currentChapter={props.currentChapter}
            contextVerse={props.contextVerse}
            chapterVerseCount={props.chapterVerseCount}
            chapterHeadings={props.chapterHeadings}
            onClose={() => undefined}
            onSelectChapter={props.onSelectChapter}
            onOpenWord={props.onOpenWord}
            onJumpToReference={(bookId, chapter, verse) =>
              navigatePanel(slot, bookId, chapter, verse)
            }
            onOpenAtlas={props.onOpenAtlas}
            onOpenLab={() =>
              openModule(slot, 'catalogo:laboratorio-exegese')
            }
          />
          </Suspense>
        );
      }
      const key = chapterKey(reference);
      const data = chapterData[key];
      if (!data) {
        return chapterErrors[key] ? (
          <div className="space-y-2">
            <p role="alert" className="text-sm text-[var(--dalet-ink)]">
              Não consegui carregar {label}.
            </p>
            <button
              type="button"
              onClick={() => setRetryToken((value) => value + 1)}
              className="min-h-[40px] rounded-lg border border-[var(--dalet-border)] px-3 text-sm font-semibold text-[var(--dalet-ink)] cursor-pointer"
            >
              Tentar novamente
            </button>
          </div>
        ) : (
          <p role="status" className="text-sm text-[var(--dalet-ink-muted)]">
            Carregando {label}…
          </p>
        );
      }
      const book =
        BIBLICAL_BOOKS.find((entryBook) => entryBook.id === reference.bookId) ??
        BIBLICAL_BOOKS[0];
      const verse =
        data.verses.find((item) => item.number === reference.verse) ??
        data.verses[0] ??
        null;
      return (
        <Suspense
          fallback={
            <p role="status" className="p-4 text-sm text-[var(--dalet-ink-muted)]">
              Carregando ferramenta…
            </p>
          }
        >
        <ReaderStudyPanelContent
          key={entry.id}
          request={{
            id: workspaceToolModule(entry.id).toolId,
            scope: workspaceToolModule(entry.id).scope,
          }}
          currentBook={book}
          currentChapter={reference.chapter}
          contextVerse={verse}
          chapterVerseCount={data.verses.length}
          chapterHeadings={data.headings}
          onClose={() => undefined}
          onSelectChapter={(chapter) =>
            navigatePanel(slot, reference.bookId, chapter, 1)
          }
          onOpenWord={(code) =>
            openModule(slot, 'catalogo:strong', { strongCode: code })
          }
          onJumpToReference={(bookId, chapter, verseNumber) =>
            navigatePanel(slot, bookId, chapter, verseNumber)
          }
          onOpenAtlas={props.onOpenAtlas}
          onOpenLab={() =>
            openModule(slot, 'catalogo:laboratorio-exegese')
          }
        />
        </Suspense>
      );
    };

    return (
      <PanelColorScope
        panelId={workspacePanelColorId(entry.id)}
        className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden rounded-2xl border border-[var(--dalet-border)] bg-[var(--dalet-surface)] shadow-sm"
      >
        {panelHeader(slot, entry.id)}
        <p className="flex shrink-0 items-center gap-1.5 px-3 pt-2 text-xs text-[var(--dalet-ink-muted)]">
          {group && (
            <span
              aria-hidden="true"
              className="h-2 w-2 shrink-0 rounded-full"
              style={{
                backgroundColor: workspaceSyncColorHex(group.color),
              }}
            />
          )}
          {statusLabel}
        </p>
        <div className="min-h-0 min-w-0 flex-1 overflow-y-auto overflow-x-hidden p-3 pt-2">
          {entry.kind === 'catalogo' ? (
            <WorkspaceCatalogPanel
              moduleId={entry.id}
              label={entry.label}
              context={panelContext}
              contextLabel={label}
              seed={
                entry.id === 'catalogo:ficha-palavra' &&
                config.panelWordStudies?.[slot]
                  ? {
                      wordContext:
                        config.panelWordStudies[slot].wordContext,
                      strongCode:
                        config.panelWordStudies[slot].strongCode,
                      nonce: seeds[slot]?.nonce ?? 0,
                    }
                  : seeds[slot]
              }
              onJumpToReference={(bookId, chapter, verse) =>
                navigatePanel(slot, bookId, chapter, verse)
              }
              onOpenModule={(targetId, seed) =>
                openModule(slot, targetId, seed)
              }
              onOpenAtlas={props.onOpenAtlas}
              onOpenAppModule={props.onOpenAppModule}
              carregarLugaresAtlas={props.carregarLugaresAtlas}
            />
          ) : (
            readerTool()
          )}
        </div>
      </PanelColorScope>
    );
  });

  return (
    <DaletWorkspace
      config={config}
      onConfigChange={onConfigChange}
      context={context}
      panels={panels}
      panelTitles={Array.from({ length: WORKSPACE_PANEL_SLOTS }, (_, slot) =>
        workspaceModuleEntry(
          config.panelModuleIds[slot] ?? WORKSPACE_PRIMARY_MODULE.id,
        ).label,
      )}
    />
  );
}
