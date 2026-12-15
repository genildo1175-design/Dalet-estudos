/**
 * Motor do Workspace multijanelas do Modo Estudo (Lotes 0, 1 e 4).
 *
 * Único lugar que conhece `react-resizable-panels` (versão fixada).
 * Lote 4 — janelas flutuantes e docking: o conteúdo de cada lugar
 * de painel é montado uma única vez numa camada estável sobre a
 * grade; encaixado, ele ocupa o retângulo medido do seu lugar na
 * árvore; flutuante, ocupa o retângulo da janela. Trocar de estado
 * só muda posição/tamanho — o componente não desmonta, então
 * ferramenta, rolagem, contexto e sincronização se preservam.
 *
 * Arrastar pela barra superior da janela; soltar sobre um painel
 * encaixado mostra o indicador de região (esquerda, direita,
 * superior, inferior ou substituir no centro) e só encaixa ao
 * soltar. Redimensionar pelas bordas e cantos. Minimizar guarda
 * na bandeja inferior; fechar remove da composição e volta pela
 * bandeja ou pelo catálogo (semântica em `workspaceFloating.ts`).
 *
 * Carregamento preguiçoso pelo Leitor: Modo Estudo desligado não
 * baixa motor nem biblioteca, e o Leitor tradicional não muda.
 */
import {
  Fragment,
  useCallback,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from 'react';
import {
  Group,
  Panel,
  Separator,
  type GroupImperativeHandle,
} from 'react-resizable-panels';
import { DaletIcon } from '../ui/DaletIcons';
import {
  clampFloatingRect,
  closePanel,
  dockPanel,
  dockTreeSlots,
  effectiveDockTree,
  floatingOf,
  isClosed,
  moveFloating,
  reopenPanel,
  setFloatingMaximized,
  setFloatingMinimized,
  bringFloatingToFront,
} from './workspaceFloating';
import type { WorkspaceNode } from './workspaceLayouts';
import {
  WORKSPACE_PANEL_SLOTS,
  type PanelContext,
  type WorkspaceConfig,
  type WorkspaceDockRegion,
} from './workspaceTipos';

export interface DaletWorkspaceProps {
  config: WorkspaceConfig;
  onConfigChange: (config: WorkspaceConfig) => void;
  context: PanelContext;
  /** Conteúdo dos cinco lugares de painel, na ordem dos lugares. */
  panels: ReactNode[];
  /** Nome da ferramenta de cada lugar, para janela e bandeja. */
  panelTitles: string[];
}

interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

interface DragState {
  slot: number;
  mode: 'mover' | 'redimensionar';
  edge: string;
  startX: number;
  startY: number;
  origin: Rect;
  current: Rect;
  dockTarget: { slot: number; region: WorkspaceDockRegion } | null;
}

const RESIZE_EDGES = [
  { id: 'n', className: 'left-3 right-3 top-0 h-2 cursor-ns-resize' },
  { id: 's', className: 'left-3 right-3 bottom-0 h-2 cursor-ns-resize' },
  { id: 'w', className: 'top-3 bottom-3 left-0 w-2 cursor-ew-resize' },
  { id: 'e', className: 'top-3 bottom-3 right-0 w-2 cursor-ew-resize' },
  { id: 'nw', className: 'left-0 top-0 h-3 w-3 cursor-nwse-resize' },
  { id: 'ne', className: 'right-0 top-0 h-3 w-3 cursor-nesw-resize' },
  { id: 'sw', className: 'bottom-0 left-0 h-3 w-3 cursor-nesw-resize' },
  { id: 'se', className: 'bottom-0 right-0 h-3 w-3 cursor-nwse-resize' },
] as const;

export function DaletWorkspace({
  config,
  onConfigChange,
  panels,
  panelTitles,
}: DaletWorkspaceProps) {
  const groupRefs = useRef(new Map<string, GroupImperativeHandle>());
  const configRef = useRef(config);
  configRef.current = config;
  const areaRef = useRef<HTMLDivElement>(null);
  const placeholderRefs = useRef(new Map<number, HTMLDivElement>());
  const [dockedRects, setDockedRects] = useState<Record<number, Rect>>({});
  const [drag, setDrag] = useState<DragState | null>(null);
  const dragRef = useRef<DragState | null>(null);
  dragRef.current = drag;

  const tree = effectiveDockTree(config);
  const dockedSlots = dockTreeSlots(tree);

  const updateConfig = useCallback(
    (next: WorkspaceConfig) => onConfigChange(next),
    [onConfigChange],
  );

  const measure = useCallback(() => {
    const area = areaRef.current;
    if (!area) return;
    const areaRect = area.getBoundingClientRect();
    const next: Record<number, Rect> = {};
    placeholderRefs.current.forEach((el, slot) => {
      const r = el.getBoundingClientRect();
      next[slot] = {
        x: r.left - areaRect.left,
        y: r.top - areaRect.top,
        width: r.width,
        height: r.height,
      };
    });
    setDockedRects((prev) => {
      const same =
        Object.keys(next).length === Object.keys(prev).length &&
        Object.entries(next).every(([slot, r]) => {
          const p = prev[Number(slot)];
          return (
            p &&
            Math.abs(p.x - r.x) < 0.5 &&
            Math.abs(p.y - r.y) < 0.5 &&
            Math.abs(p.width - r.width) < 0.5 &&
            Math.abs(p.height - r.height) < 0.5
          );
        });
      return same ? prev : next;
    });
  }, []);

  useLayoutEffect(() => {
    measure();
    const area = areaRef.current;
    if (!area || typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(() => measure());
    observer.observe(area);
    placeholderRefs.current.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  });

  const saveGroupSizes = (
    groupId: string,
    sizes: Record<string, number>,
  ) => {
    const atual = configRef.current.groupSizes[groupId] ?? {};
    const mudou = Object.entries(sizes).some(
      ([id, valor]) => Math.abs((atual[id] ?? -1) - valor) > 0.5,
    );
    if (!mudou) return;
    updateConfig({
      ...configRef.current,
      groupSizes: { ...configRef.current.groupSizes, [groupId]: sizes },
    });
    requestAnimationFrame(measure);
  };

  const renderNode = (no: WorkspaceNode): ReactNode => {
    if (no.kind === 'painel') {
      return (
        <div
          ref={(el) => {
            if (el) placeholderRefs.current.set(no.slot, el);
            else placeholderRefs.current.delete(no.slot);
          }}
          aria-hidden="true"
          className="flex h-full min-h-0 w-full min-w-0 flex-1 flex-col"
        />
      );
    }
    const guardado = config.groupSizes[no.id] ?? {};
    const defaultLayout = Object.fromEntries(
      no.filhos.map((filho) => [filho.id, guardado[filho.id] ?? filho.padrao]),
    );
    const vertical = no.orientacao === 'horizontal';
    return (
      <Group
        key={`${config.layout}:${no.id}`}
        groupRef={(handle) => {
          if (handle) groupRefs.current.set(no.id, handle);
          else groupRefs.current.delete(no.id);
        }}
        orientation={no.orientacao}
        defaultLayout={defaultLayout}
        onLayoutChanged={(layout) => {
          const sizes: Record<string, number> = {};
          for (const filho of no.filhos) {
            const valor = layout[filho.id];
            if (typeof valor !== 'number') return;
            sizes[filho.id] = valor;
          }
          saveGroupSizes(no.id, sizes);
        }}
        className="min-h-0 min-w-0 flex-1"
      >
        {no.filhos.map((filho, index) => (
          <Fragment key={filho.id}>
            {index > 0 && (
              <Separator
                aria-label="Divisória entre os painéis — arraste para redimensionar, duplo clique equilibra"
                onDoubleClick={() => {
                  const igual = 100 / no.filhos.length;
                  const sizes = Object.fromEntries(
                    no.filhos.map((f) => [f.id, igual]),
                  );
                  groupRefs.current.get(no.id)?.setLayout(sizes);
                  saveGroupSizes(no.id, sizes);
                }}
                className={`group relative shrink-0 touch-none bg-transparent focus-visible:outline-none ${
                  vertical ? 'w-3 cursor-col-resize' : 'h-3 cursor-row-resize'
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`absolute rounded-full bg-[var(--dalet-border-strong)] transition-colors group-hover:bg-[var(--dalet-gold-500)] group-focus-visible:bg-[var(--dalet-gold-500)] ${
                    vertical
                      ? 'inset-y-2 left-1/2 w-1 -translate-x-1/2'
                      : 'inset-x-2 top-1/2 h-1 -translate-y-1/2'
                  }`}
                />
              </Separator>
            )}
            <Panel
              id={filho.id}
              minSize={`${filho.minimo}%`}
              className="min-h-0 min-w-0"
            >
              {renderNode(filho.no)}
            </Panel>
          </Fragment>
        ))}
      </Group>
    );
  };

  const areaSize = () => ({
    width: areaRef.current?.clientWidth ?? 1200,
    height: areaRef.current?.clientHeight ?? 700,
  });

  const dockTargetAt = (
    point: { x: number; y: number },
    excludeSlot: number,
  ): DragState['dockTarget'] => {
    for (const slot of dockedSlots) {
      if (slot === excludeSlot) continue;
      const r = dockedRects[slot];
      if (!r) continue;
      if (
        point.x < r.x ||
        point.x > r.x + r.width ||
        point.y < r.y ||
        point.y > r.y + r.height
      ) {
        continue;
      }
      const relX = (point.x - r.x) / Math.max(1, r.width);
      const relY = (point.y - r.y) / Math.max(1, r.height);
      let region: WorkspaceDockRegion = 'substituir';
      if (relX < 0.25) region = 'esquerda';
      else if (relX > 0.75) region = 'direita';
      else if (relY < 0.25) region = 'superior';
      else if (relY > 0.75) region = 'inferior';
      return { slot, region };
    }
    return null;
  };

  const startDrag = (
    event: ReactPointerEvent,
    slot: number,
    mode: DragState['mode'],
    edge: string,
    origin: Rect,
  ) => {
    if (event.button !== 0) return;
    event.preventDefault();
    (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
    updateConfig(bringFloatingToFront(configRef.current, slot));
    setDrag({
      slot,
      mode,
      edge,
      startX: event.clientX,
      startY: event.clientY,
      origin,
      current: origin,
      dockTarget: null,
    });
  };

  const moveDrag = (event: ReactPointerEvent) => {
    const current = dragRef.current;
    if (!current) return;
    const dx = event.clientX - current.startX;
    const dy = event.clientY - current.startY;
    let rect: Rect = { ...current.origin };
    if (current.mode === 'mover') {
      rect = { ...rect, x: rect.x + dx, y: rect.y + dy };
    } else {
      if (current.edge.includes('e')) rect.width += dx;
      if (current.edge.includes('s')) rect.height += dy;
      if (current.edge.includes('w')) {
        rect.x += dx;
        rect.width -= dx;
      }
      if (current.edge.includes('n')) {
        rect.y += dy;
        rect.height -= dy;
      }
    }
    rect = clampFloatingRect(rect, areaSize());
    let dockTarget: DragState['dockTarget'] = null;
    if (current.mode === 'mover' && areaRef.current) {
      const areaRect = areaRef.current.getBoundingClientRect();
      dockTarget = dockTargetAt(
        { x: event.clientX - areaRect.left, y: event.clientY - areaRect.top },
        current.slot,
      );
    }
    setDrag({ ...current, current: rect, dockTarget });
  };

  const endDrag = () => {
    const current = dragRef.current;
    if (!current) return;
    setDrag(null);
    if (current.mode === 'mover' && current.dockTarget) {
      updateConfig(
        dockPanel(
          configRef.current,
          current.slot,
          current.dockTarget.region,
          current.dockTarget.slot,
        ),
      );
      return;
    }
    updateConfig(
      moveFloating(configRef.current, current.slot, current.current, areaSize()),
    );
  };

  const windowButton =
    'inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[var(--dalet-ink-muted)] cursor-pointer hover:bg-[var(--dalet-ivory)] hover:text-[var(--dalet-ink)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]';

  const renderSlot = (slot: number) => {
    if (isClosed(config, slot)) return null;
    const win = floatingOf(config, slot);
    const isDocked = dockedSlots.includes(slot);
    if (!win && !isDocked) return null;
    const area = areaSize();
    let rect: Rect | null = null;
    if (win?.maximized) {
      rect = { x: 0, y: 0, width: area.width, height: area.height };
    } else if (win) {
      rect =
        drag?.slot === slot
          ? drag.current
          : clampFloatingRect(win, area);
    } else {
      rect = dockedRects[slot] ?? null;
    }
    const title = panelTitles[slot] ?? `Painel ${slot + 1}`;
    return (
      <div
        key={slot}
        role={win ? 'dialog' : undefined}
        aria-label={win ? `Janela flutuante: ${title}` : undefined}
        onPointerDownCapture={() => {
          if (win) updateConfig(bringFloatingToFront(configRef.current, slot));
        }}
        className={
          win
            ? 'absolute flex min-h-0 min-w-0 flex-col overflow-hidden rounded-2xl border border-[var(--dalet-border-strong)] bg-[var(--dalet-surface)] shadow-2xl'
            : 'absolute flex min-h-0 min-w-0 flex-col'
        }
        style={{
          left: rect?.x ?? 0,
          top: rect?.y ?? 0,
          width: rect?.width ?? 0,
          height: rect?.height ?? 0,
          zIndex: win ? 20 + win.z : 1,
          visibility: !rect || win?.minimized ? 'hidden' : 'visible',
        }}
      >
        {win && (
          <div
            role="toolbar"
            aria-label={`Janela ${title} — arraste para mover; solte sobre um painel para encaixar`}
            tabIndex={0}
            onPointerDown={(event) => {
              if ((event.target as HTMLElement).closest('button')) return;
              if (!win.maximized && rect) {
                startDrag(event, slot, 'mover', '', rect);
              }
            }}
            onPointerMove={moveDrag}
            onPointerUp={endDrag}
            onPointerCancel={() => setDrag(null)}
            onDoubleClick={() =>
              updateConfig(
                setFloatingMaximized(configRef.current, slot, !win.maximized),
              )
            }
            onKeyDown={(event) => {
              if (win.maximized || !rect) return;
              const step = event.shiftKey ? 40 : 12;
              const moves: Record<string, Rect> = {
                ArrowLeft: { ...rect, x: rect.x - step },
                ArrowRight: { ...rect, x: rect.x + step },
                ArrowUp: { ...rect, y: rect.y - step },
                ArrowDown: { ...rect, y: rect.y + step },
              };
              const next = moves[event.key];
              if (!next) return;
              event.preventDefault();
              updateConfig(
                moveFloating(configRef.current, slot, next, areaSize()),
              );
            }}
            className="flex shrink-0 touch-none select-none items-center gap-1 border-b border-[var(--dalet-border)] bg-[var(--dalet-ivory)] px-2 py-1 cursor-move focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--dalet-gold-600)]"
          >
            <DaletIcon name="window-popup" className="h-4 w-4 shrink-0 text-[var(--dalet-gold-700)]" />
            <span className="min-w-0 flex-1 truncate text-xs font-semibold text-[var(--dalet-ink)]">
              {title}
            </span>
            <button
              type="button"
              aria-label={`Reencaixar ${title} na grade`}
              title="Reencaixar na grade"
              className={windowButton}
              onClick={() =>
                updateConfig(dockPanel(configRef.current, slot, 'direita'))
              }
            >
              <DaletIcon name="panel-close" className="h-4 w-4" />
            </button>
            <button
              type="button"
              aria-label={`Minimizar ${title}`}
              title="Minimizar"
              className={windowButton}
              onClick={() =>
                updateConfig(setFloatingMinimized(configRef.current, slot, true))
              }
            >
              <DaletIcon name="minus" className="h-4 w-4" />
            </button>
            <button
              type="button"
              aria-label={
                win.maximized ? `Restaurar ${title}` : `Maximizar ${title}`
              }
              title={win.maximized ? 'Restaurar' : 'Maximizar'}
              className={windowButton}
              onClick={() =>
                updateConfig(
                  setFloatingMaximized(configRef.current, slot, !win.maximized),
                )
              }
            >
              <DaletIcon
                name={win.maximized ? 'restore-window' : 'fullscreen'}
                className="h-4 w-4"
              />
            </button>
            <button
              type="button"
              aria-label={`Fechar ${title} (volta pela bandeja de painéis fechados)`}
              title="Fechar painel"
              className={windowButton}
              onClick={() => updateConfig(closePanel(configRef.current, slot))}
            >
              <DaletIcon name="close" className="h-4 w-4" />
            </button>
          </div>
        )}
        <div className="flex min-h-0 min-w-0 flex-1 flex-col">
          {panels[slot]}
        </div>
        {win &&
          !win.maximized &&
          RESIZE_EDGES.map((edge) => (
            <div
              key={edge.id}
              aria-hidden="true"
              onPointerDown={(event) =>
                rect && startDrag(event, slot, 'redimensionar', edge.id, rect)
              }
              onPointerMove={moveDrag}
              onPointerUp={endDrag}
              onPointerCancel={() => setDrag(null)}
              className={`absolute z-10 touch-none ${edge.className}`}
            />
          ))}
      </div>
    );
  };

  const minimized = Array.from({ length: WORKSPACE_PANEL_SLOTS }, (_, slot) =>
    floatingOf(config, slot)?.minimized ? slot : null,
  ).filter((slot): slot is number => slot !== null);
  const closed = config.closedSlots ?? [];
  const indicator = drag?.dockTarget
    ? { ...drag.dockTarget, rect: dockedRects[drag.dockTarget.slot] }
    : null;

  const indicatorStyle = (): CSSProperties => {
    if (!indicator?.rect) return { display: 'none' };
    const r = indicator.rect;
    const base = { left: r.x, top: r.y, width: r.width, height: r.height };
    switch (indicator.region) {
      case 'esquerda':
        return { ...base, width: r.width / 2 };
      case 'direita':
        return { ...base, left: r.x + r.width / 2, width: r.width / 2 };
      case 'superior':
        return { ...base, height: r.height / 2 };
      case 'inferior':
        return { ...base, top: r.y + r.height / 2, height: r.height / 2 };
      default:
        return base;
    }
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col pt-3">
      <div ref={areaRef} className="relative flex min-h-0 min-w-0 flex-1">
        {tree ? (
          renderNode(tree)
        ) : (
          <div className="flex flex-1 items-center justify-center rounded-2xl border border-dashed border-[var(--dalet-border)] p-6 text-center text-sm text-[var(--dalet-ink-muted)]">
            Todos os painéis estão flutuando ou fechados. Reencaixe uma
            janela ou reabra um painel pela bandeja abaixo.
          </div>
        )}
        {Array.from({ length: WORKSPACE_PANEL_SLOTS }, (_, slot) =>
          renderSlot(slot),
        )}
        {indicator?.rect && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute z-40 rounded-2xl border-2 border-[var(--dalet-gold-600)] bg-[var(--dalet-gold-500)]/20"
            style={indicatorStyle()}
          >
            <span className="absolute left-1/2 top-2 -translate-x-1/2 rounded-full bg-[var(--dalet-olive-900)] px-2 py-0.5 text-xs font-semibold text-[var(--dalet-ivory)]">
              {indicator.region === 'substituir'
                ? 'Substituir painel'
                : `Encaixar à ${indicator.region === 'superior' || indicator.region === 'inferior' ? 'parte ' : ''}${indicator.region}`}
            </span>
          </div>
        )}
        {(minimized.length > 0 || closed.length > 0) && (
          <div
            role="group"
            aria-label="Janelas minimizadas e painéis fechados"
            className="absolute bottom-2 left-2 z-50 flex max-w-full flex-wrap items-center gap-1.5"
          >
            {minimized.map((slot) => (
              <button
                key={`min-${slot}`}
                type="button"
                aria-label={`Restaurar janela ${panelTitles[slot]}`}
                title="Restaurar janela minimizada"
                onClick={() =>
                  updateConfig(
                    setFloatingMinimized(configRef.current, slot, false),
                  )
                }
                className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-[var(--dalet-border-strong)] bg-[var(--dalet-surface)] px-3 text-xs font-semibold text-[var(--dalet-ink)] shadow-lg cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
              >
                <DaletIcon name="window-popup" className="h-3.5 w-3.5" />
                {panelTitles[slot]}
              </button>
            ))}
            {closed.map((slot) => (
              <button
                key={`closed-${slot}`}
                type="button"
                aria-label={`Reabrir painel fechado ${panelTitles[slot]}`}
                title="Painel fechado — clique para reabrir encaixado"
                onClick={() =>
                  updateConfig(reopenPanel(configRef.current, slot))
                }
                className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-dashed border-[var(--dalet-border-strong)] bg-[var(--dalet-surface)] px-3 text-xs font-semibold text-[var(--dalet-ink-muted)] shadow-lg cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
              >
                <DaletIcon name="plus" className="h-3.5 w-3.5" />
                {panelTitles[slot]}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
