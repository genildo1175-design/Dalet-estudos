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
  WORKSPACE_LAYOUT_TREES,
  type WorkspaceNode,
} from './workspaceLayouts';
import type { PanelContext, WorkspaceConfig } from './workspaceTipos';

export interface DaletWorkspaceProps {
  config: WorkspaceConfig;
  onConfigChange: (config: WorkspaceConfig) => void;
  /** Contexto bíblico principal, para os painéis acompanharem. */
  context: PanelContext;
  /**
   * Conteúdo dos cinco lugares de painel, na ordem dos lugares. Só os
   * lugares visíveis no modelo atual são montados; os demais ficam
   * como elementos não renderizados, sem custo de tela nem de rede.
   */
  panels: ReactNode[];
}

export function DaletWorkspace({
  config,
  onConfigChange,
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

  // Sem faixa fixa acima dos painéis: o seletor de modelos e
  // "Palavras ligadas" moram no ícone da top bar do Leitor
  // (WorkspaceLayoutMenu), a pedido de Genildo em 15 dez 2026.
  return (
    <div className="flex min-h-0 flex-1 flex-col pt-3">
      <div className="flex min-h-0 min-w-0 flex-1">
        {renderNode(WORKSPACE_LAYOUT_TREES[config.layout])}
      </div>
    </div>
  );
}
