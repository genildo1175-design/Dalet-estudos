/**
 * Motor do Workspace multijanelas do Modo Estudo (Lote 0).
 *
 * Este arquivo é o único lugar que conhece a biblioteca de
 * divisórias (`react-resizable-panels`, versão fixada no
 * package.json). O restante do Dalet fala só com os contratos de
 * `workspaceTipos.ts` e com as props abaixo — trocar o motor depois
 * não toca no Leitor nem nos módulos.
 *
 * Carregamento: o Leitor importa este componente com `React.lazy`,
 * então biblioteca e motor só baixam quando o Modo Estudo é ligado.
 * Com o Modo Estudo desligado, nada disto existe na tela nem na rede
 * e o Leitor é exatamente o tradicional.
 *
 * Escopo do Lote 0: tela única, divisão dupla vertical e divisão
 * dupla horizontal, com divisória redimensionável (mouse, toque e
 * teclado pela biblioteca), limites mínimos e duplo clique na
 * divisória para voltar às proporções equilibradas. Layouts 3/4/5,
 * flutuantes, docking avançado, ambientes salvos e sincronização
 * completa são lotes futuros.
 */
import { useRef, type ReactNode } from 'react';
import {
  Group,
  Panel,
  Separator,
  type GroupImperativeHandle,
} from 'react-resizable-panels';
import type {
  PanelContext,
  WorkspaceConfig,
  WorkspaceLayoutId,
} from './workspaceTipos';

const LAYOUTS: { id: WorkspaceLayoutId; label: string; desenho: string }[] = [
  { id: 'tela-unica', label: 'Tela única', desenho: '▭' },
  { id: 'dupla-vertical', label: 'Divisão dupla vertical', desenho: '◫' },
  { id: 'dupla-horizontal', label: 'Divisão dupla horizontal', desenho: '⊟' },
];

export interface DaletWorkspaceProps {
  config: WorkspaceConfig;
  onConfigChange: (config: WorkspaceConfig) => void;
  /** Contexto bíblico principal, para o painel secundário acompanhar. */
  context: PanelContext;
  /** Rótulo da referência atual (ex.: "Gênesis 1:1"). */
  contextLabel: string;
  /** Painel principal: a leitura atual, sem cópia. */
  primary: ReactNode;
  /** Painel secundário: ferramenta do Leitor já existente. */
  secondary: ReactNode;
}

export function DaletWorkspace({
  config,
  onConfigChange,
  contextLabel,
  primary,
  secondary,
}: DaletWorkspaceProps) {
  const groupRef = useRef<GroupImperativeHandle | null>(null);
  const setLayout = (layout: WorkspaceLayoutId) =>
    onConfigChange({ ...config, layout });

  const toolbar = (
    <div className="flex shrink-0 flex-wrap items-center gap-2 px-1 pb-2 pt-3">
      <span className="text-xs font-semibold uppercase tracking-[0.08em] text-[var(--dalet-gold-700)]">
        Ambiente de estudo
      </span>
      <div
        role="group"
        aria-label="Modelo de layout do ambiente de estudo"
        className="flex items-center gap-1 rounded-full border border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-1"
      >
        {LAYOUTS.map((layout) => (
          <button
            key={layout.id}
            type="button"
            aria-pressed={config.layout === layout.id}
            aria-label={layout.label}
            title={layout.label}
            onClick={() => setLayout(layout.id)}
            className={`inline-flex h-8 min-w-9 items-center justify-center rounded-full px-2 text-base leading-none cursor-pointer touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)] ${
              config.layout === layout.id
                ? 'bg-[var(--dalet-olive-900)] text-[var(--dalet-ivory)]'
                : 'text-[var(--dalet-ink-muted)] hover:bg-[var(--dalet-ivory)]'
            }`}
          >
            <span aria-hidden="true">{layout.desenho}</span>
          </button>
        ))}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={config.paintLinkedWords}
        aria-label="Pintar palavras ligadas ao original"
        title="Pintar as palavras com ligação confirmada ao original (hebraico/grego)"
        onClick={() =>
          onConfigChange({
            ...config,
            paintLinkedWords: !config.paintLinkedWords,
          })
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

  if (config.layout === 'tela-unica') {
    return (
      <div className="flex min-h-0 flex-1 flex-col">
        {toolbar}
        <div className="min-h-0 flex-1 overflow-y-auto">{primary}</div>
      </div>
    );
  }

  const vertical = config.layout === 'dupla-vertical';
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      {toolbar}
      <Group
        // Remonta ao trocar a orientação para a biblioteca aplicar a
        // direção nova com as proporções guardadas na configuração.
        key={config.layout}
        groupRef={groupRef}
        orientation={vertical ? 'horizontal' : 'vertical'}
        defaultLayout={{
          principal: config.sizes[0],
          secundario: config.sizes[1],
        }}
        onLayoutChanged={(layout) => {
          const principal = layout.principal;
          const secundario = layout.secundario;
          if (
            typeof principal === 'number' &&
            typeof secundario === 'number' &&
            (Math.abs(principal - config.sizes[0]) > 0.5 ||
              Math.abs(secundario - config.sizes[1]) > 0.5)
          ) {
            onConfigChange({ ...config, sizes: [principal, secundario] });
          }
        }}
        className="min-h-0 flex-1"
      >
        <Panel id="principal" minSize="30%" className="min-h-0 min-w-0">
          <div className="h-full overflow-y-auto pr-1">{primary}</div>
        </Panel>
        <Separator
          aria-label="Divisória entre os painéis — arraste para redimensionar, duplo clique equilibra"
          onDoubleClick={() => {
            groupRef.current?.setLayout({ principal: 50, secundario: 50 });
            onConfigChange({ ...config, sizes: [50, 50] });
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
        <Panel id="secundario" minSize="22%" className="min-h-0 min-w-0">
          <div className="flex h-full min-h-0 flex-col overflow-hidden rounded-2xl border border-[var(--dalet-border)] bg-[var(--dalet-surface)] shadow-sm">
            {secondary}
          </div>
        </Panel>
      </Group>
    </div>
  );
}
