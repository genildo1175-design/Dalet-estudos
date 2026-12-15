/**
 * Motor do Workspace multijanelas do Modo Estudo (Lotes 0 e 1).
 *
 * Este arquivo é o único lugar que conhece a biblioteca de
 * divisórias (`react-resizable-panels`, versão fixada no
 * package.json). O restante do Dalet fala só com os contratos de
 * `workspaceTipos.ts`, as árvores de `workspaceLayouts.ts` e com as
 * props abaixo — trocar o motor depois não toca no Leitor nem nos
 * módulos.
 *
 * Carregamento: o Leitor importa este componente com `React.lazy`,
 * então biblioteca e motor só baixam quando o Modo Estudo é ligado.
 * Com o Modo Estudo desligado, nada disto existe na tela nem na rede
 * e o Leitor é exatamente o tradicional.
 *
 * Escopo do Lote 1: os cinco modelos de organização (tela única,
 * dupla vertical/horizontal, três painéis com inversão, grade de
 * quatro e avançado nas três composições) como árvores sobre os
 * mesmos cinco lugares de painel, com divisórias redimensionáveis
 * (mouse, toque e teclado pela biblioteca), limites mínimos, duplo
 * clique na divisória para equilibrar o grupo e proporções guardadas
 * na sessão. Flutuantes, docking avançado, ambientes salvos e
 * sincronização completa são lotes futuros.
 */
import { Fragment, useRef, type ReactNode } from 'react';
import {
  Group,
  Panel,
  Separator,
  type GroupImperativeHandle,
} from 'react-resizable-panels';
import {
  WORKSPACE_LAYOUT_MODELS,
  WORKSPACE_LAYOUT_TREES,
  type WorkspaceNode,
} from './workspaceLayouts';
import type {
  PanelContext,
  WorkspaceConfig,
  WorkspaceLayoutId,
} from './workspaceTipos';

export interface DaletWorkspaceProps {
  config: WorkspaceConfig;
  onConfigChange: (config: WorkspaceConfig) => void;
  /** Contexto bíblico principal, para os painéis acompanharem. */
  context: PanelContext;
  /** Rótulo da referência atual (ex.: "Gênesis 1:1"). */
  contextLabel: string;
  /**
   * Conteúdo dos cinco lugares de painel, na ordem dos lugares. Só os
   * lugares visíveis no modelo atual são montados; os demais ficam
   * como elementos não renderizados, sem custo de tela nem de rede.
   */
  panels: ReactNode[];
}

function Miniatura({ celulas }: { celulas: [number, number, number, number][] }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 36 24"
      className="h-5 w-8 shrink-0"
      fill="currentColor"
    >
      {celulas.map(([x, y, largura, altura], index) => (
        <rect
          key={index}
          x={x}
          y={y}
          width={largura}
          height={altura}
          rx={1.5}
          opacity={index === 0 ? 0.95 : 0.55}
        />
      ))}
    </svg>
  );
}

export function DaletWorkspace({
  config,
  onConfigChange,
  contextLabel,
  panels,
}: DaletWorkspaceProps) {
  const groupRefs = useRef(new Map<string, GroupImperativeHandle>());
  // Configuração mais recente para os callbacks dos grupos, que podem
  // disparar em sequência ao montar vários grupos aninhados.
  const configRef = useRef(config);
  configRef.current = config;

  const updateConfig = (patch: Partial<WorkspaceConfig>) =>
    onConfigChange({ ...configRef.current, ...patch });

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
      groupSizes: { ...configRef.current.groupSizes, [groupId]: sizes },
    });
  };

  const renderNode = (no: WorkspaceNode): ReactNode => {
    if (no.kind === 'painel') {
      return <div className="flex h-full min-h-0 min-w-0 flex-col">{panels[no.slot]}</div>;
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

  const toolbar = (
    <div className="flex shrink-0 flex-wrap items-center gap-2 px-1 pb-2 pt-3">
      <span className="text-xs font-semibold uppercase tracking-[0.08em] text-[var(--dalet-gold-700)]">
        Ambiente de estudo
      </span>
      <div
        role="group"
        aria-label="Modelo de layout do ambiente de estudo"
        className="flex flex-wrap items-center gap-1 rounded-2xl border border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-1"
      >
        {WORKSPACE_LAYOUT_MODELS.map((modelo, modeloIndex) => (
          <Fragment key={modelo.modelo}>
            {modeloIndex > 0 && (
              <span
                aria-hidden="true"
                className="mx-0.5 h-6 w-px bg-[var(--dalet-border)]"
              />
            )}
            <span
              role="group"
              aria-label={`Modelo ${modelo.modelo}: ${modelo.label}`}
              className="flex items-center gap-1"
            >
              {modelo.variantes.map((variante) => (
                <button
                  key={variante.id}
                  type="button"
                  aria-pressed={config.layout === variante.id}
                  aria-label={variante.label}
                  title={variante.label}
                  onClick={() =>
                    updateConfig({ layout: variante.id as WorkspaceLayoutId })
                  }
                  className={`inline-flex h-9 min-w-10 items-center justify-center rounded-xl px-1.5 cursor-pointer touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)] ${
                    config.layout === variante.id
                      ? 'bg-[var(--dalet-olive-900)] text-[var(--dalet-ivory)]'
                      : 'text-[var(--dalet-ink-muted)] hover:bg-[var(--dalet-ivory)]'
                  }`}
                >
                  <Miniatura celulas={variante.celulas} />
                </button>
              ))}
            </span>
          </Fragment>
        ))}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={config.paintLinkedWords}
        aria-label="Pintar palavras ligadas ao original"
        title="Pintar as palavras com ligação confirmada ao original (hebraico/grego)"
        onClick={() =>
          updateConfig({ paintLinkedWords: !config.paintLinkedWords })
        }
        className="flex items-center gap-2 rounded-full border border-[var(--dalet-border)] bg-[var(--dalet-surface)] py-1.5 pl-1.5 pr-3 cursor-pointer touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
      >
        <span
          aria-hidden="true"
          className={`relative h-5 w-9 rounded-full transition-colors ${
            config.paintLinkedWords
              ? 'bg-[var(--dalet-olive-900)]'
              : 'bg-[var(--dalet-border-strong)]'
          }`}
        >
          <span
            className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-all ${
              config.paintLinkedWords ? 'left-[18px]' : 'left-0.5'
            }`}
          />
        </span>
        <span className="text-sm font-medium text-[var(--dalet-olive-950)]">
          Palavras ligadas
        </span>
      </button>
      <span className="ml-auto hidden text-sm text-[var(--dalet-ink-muted)] xl:inline">
        {contextLabel}
      </span>
    </div>
  );

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      {toolbar}
      <div className="flex min-h-0 min-w-0 flex-1">
        {renderNode(WORKSPACE_LAYOUT_TREES[config.layout])}
      </div>
    </div>
  );
}
