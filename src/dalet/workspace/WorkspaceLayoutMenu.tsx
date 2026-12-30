/**
 * Ícone do Ambiente de Estudo na top bar do Leitor (ajuste de
 * 15 dez 2026, a pedido de Genildo com print do computador).
 *
 * Antes, o seletor de layouts e o interruptor "Palavras ligadas"
 * ocupavam uma faixa fixa acima dos painéis, roubando altura da área
 * de trabalho. Agora eles moram neste ícone, ao lado do interruptor
 * Modo Estudo e visível só com ele ligado: clicar abre a escolha
 * em barra horizontal compacta (miniaturas dos cinco modelos e
 * variantes em fileira, modelo atual indicado e "Palavras ligadas"
 * ao lado), escolher um modelo recolhe na hora, e fechar
 * sem escolher (clicar fora, Esc ou no próprio ícone) também recolhe.
 * Recolhido, não ocupa nada da área de trabalho.
 *
 * Este arquivo é leve e não importa a biblioteca de divisórias: só
 * os metadados dos modelos. O motor continua baixando sob demanda,
 * só quando o Modo Estudo é ligado.
 */
import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useBalaoAncora } from '../ui/anchoredPopover';
import { WORKSPACE_LAYOUT_MODELS } from './workspaceLayouts';
import type {
  WorkspaceConfig,
  WorkspaceSyncReference,
} from './workspaceTipos';

// Gerenciador de ambientes (Lote 5) sob demanda: só baixa ao abrir.
const WorkspaceAmbientesMenu = lazy(() =>
  import('./WorkspaceAmbientesMenu').then((m) => ({
    default: m.WorkspaceAmbientesMenu,
  })),
);

export interface WorkspaceLayoutMenuProps {
  config: WorkspaceConfig;
  onConfigChange: (config: WorkspaceConfig) => void;
  /** Referência atual da Bíblia principal, para salvar no ambiente. */
  primaryReference: WorkspaceSyncReference;
  /** Abrir ambiente leva a Bíblia principal à referência salva. */
  onJumpPrimary: (reference: WorkspaceSyncReference) => void;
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

export function WorkspaceLayoutMenu({
  config,
  onConfigChange,
  primaryReference,
  onJumpPrimary,
}: WorkspaceLayoutMenuProps) {
  const [open, setOpen] = useState(false);
  const [ambientesOpen, setAmbientesOpen] = useState(false);
  // Balões em portal presos à tela (mesma causa do seletor de cor
  // estourando no celular, 17 dez 2026).
  const balao = useBalaoAncora(open, 8);
  const balaoAmbientes = useBalaoAncora(open && ambientesOpen, 64);
  const { contem } = balao;
  const { contem: contemAmbientes } = balaoAmbientes;
  const buttonRef = useRef<HTMLButtonElement>(null);

  const atual = WORKSPACE_LAYOUT_MODELS.flatMap((m) => m.variantes).find(
    (variante) => variante.id === config.layout,
  );

  // Fechar sem escolher: clicar fora ou Esc recolhe; Esc devolve o
  // foco ao ícone para o teclado não se perder.
  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!contem(event.target as Node) && !contemAmbientes(event.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open, contem, contemAmbientes]);

  return (
    <div
      ref={(elemento) => {
        balao.anchorRef.current = elemento;
        balaoAmbientes.anchorRef.current = elemento;
      }}
    >
      <button
        ref={buttonRef}
        type="button"
        aria-haspopup="true"
        aria-expanded={open}
        aria-label={`Ambiente de estudo — modelo atual: ${atual?.label ?? 'painéis'}. Escolher modelo de painéis`}
        title="Ambiente de estudo — escolher modelo de painéis"
        onClick={() => setOpen((prev) => !prev)}
        className={`inline-flex h-10 min-w-11 items-center justify-center rounded-full border px-2 cursor-pointer touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)] ${
          open
            ? 'border-[var(--dalet-olive-900)] bg-[var(--dalet-olive-900)] text-[var(--dalet-ivory)]'
            : 'border-[var(--dalet-border)] bg-[var(--dalet-surface)] text-[var(--dalet-olive-950)] hover:bg-[var(--dalet-ivory)]'
        }`}
      >
        {atual && <Miniatura celulas={atual.celulas} />}
      </button>

      {open &&
        createPortal(
          // Barra horizontal compacta, no espírito da faixa anterior:
        // miniaturas em fileira + "Palavras ligadas" ao lado, sem
        // card vertical grande (print de Genildo, 15 dez 2026).
        // Ancorada à direita do ícone, cresce para a esquerda e não
        // invade a barra de ferramentas da direita.
          <div
            ref={balao.popoverRef}
            role="group"
            aria-label="Ambiente de estudo — modelos de painéis e palavras ligadas"
            style={balao.style}
            className="z-[110] flex w-max max-w-[min(calc(100vw-16px),820px)] flex-wrap items-center justify-end gap-x-2 gap-y-1.5 rounded-2xl border border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-2 shadow-xl"
          >
          <span className="hidden px-1 text-xs font-semibold uppercase tracking-[0.08em] text-[var(--dalet-gold-700)] xl:block">
            Ambiente de estudo
          </span>
          {WORKSPACE_LAYOUT_MODELS.map((modelo, modeloIndex) => (
            <span
              key={modelo.modelo}
              role="group"
              aria-label={`Modelo ${modelo.modelo}: ${modelo.label}`}
              className={`flex items-center gap-1 ${
                modeloIndex > 0
                  ? 'border-l border-[var(--dalet-border)] pl-2'
                  : ''
              }`}
            >
              {modelo.variantes.map((variante) => (
                <button
                  key={variante.id}
                  type="button"
                  aria-pressed={config.layout === variante.id}
                  aria-label={variante.label}
                  title={variante.label}
                  onClick={() => {
                    // Novo modelo volta à árvore dele; janelas
                    // flutuantes, fechados e sincronização ficam.
                    onConfigChange({
                      ...config,
                      layout: variante.id,
                      dockTree: null,
                      // Correção 30 dez 2026: escolher modelo
                      // reabre os lugares dele. Antes, lugares
                      // fechados de antes continuavam fechados e
                      // dupla/tripla/até cinco pareciam não funcionar.
                      closedSlots: [],
                    });
                    // Escolheu, recolhe: a área de trabalho volta
                    // a ser só dos painéis.
                    setOpen(false);
                    buttonRef.current?.focus();
                  }}
                  className={`inline-flex h-11 min-w-12 items-center justify-center rounded-xl px-2 cursor-pointer touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)] ${
                    config.layout === variante.id
                      ? 'bg-[var(--dalet-olive-900)] text-[var(--dalet-ivory)]'
                      : 'text-[var(--dalet-ink-muted)] hover:bg-[var(--dalet-ivory)]'
                  }`}
                >
                  <Miniatura celulas={variante.celulas} />
                </button>
              ))}
            </span>
          ))}
          <span className="border-l border-[var(--dalet-border)] pl-2">
            <button
              type="button"
              aria-expanded={ambientesOpen}
              aria-label="Ambientes personalizados de estudo — salvar, abrir e gerenciar"
              title="Ambientes salvos neste aparelho"
              onClick={() => setAmbientesOpen((prev) => !prev)}
              className={`min-h-11 rounded-full border px-3 text-sm font-medium cursor-pointer touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)] ${
                ambientesOpen
                  ? 'border-[var(--dalet-olive-900)] bg-[var(--dalet-olive-900)] text-[var(--dalet-ivory)]'
                  : 'border-[var(--dalet-border)] bg-[var(--dalet-surface)] text-[var(--dalet-olive-950)] hover:bg-[var(--dalet-ivory)]'
              }`}
            >
              Ambientes
            </button>
          </span>
          <span className="border-l border-[var(--dalet-border)] pl-2">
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
              className="flex min-h-11 items-center gap-2.5 rounded-full border border-[var(--dalet-border)] bg-[var(--dalet-surface)] py-1.5 pl-1.5 pr-4 cursor-pointer touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
            >
              <span
                aria-hidden="true"
                className={`relative h-6 w-11 rounded-full transition-colors ${
                  config.paintLinkedWords
                    ? 'bg-[var(--dalet-olive-900)]'
                    : 'bg-[var(--dalet-border-strong)]'
                }`}
              >
                <span
                  className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${
                    config.paintLinkedWords ? 'left-[22px]' : 'left-0.5'
                  }`}
                />
              </span>
              <span className="text-sm font-medium text-[var(--dalet-olive-950)]">
                Palavras ligadas
              </span>
            </button>
          </span>
          </div>,
          document.body,
        )}
      {open &&
        ambientesOpen &&
        createPortal(
          <div
            ref={balaoAmbientes.popoverRef}
            style={balaoAmbientes.style}
            className="z-[111] max-w-[calc(100vw-16px)] rounded-2xl border border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-3 shadow-xl"
          >
          <Suspense
            fallback={
              <p role="status" className="text-sm text-[var(--dalet-ink-muted)]">
                Carregando ambientes…
              </p>
            }
          >
            <WorkspaceAmbientesMenu
              config={config}
              onConfigChange={onConfigChange}
              primaryReference={primaryReference}
              onJumpPrimary={onJumpPrimary}
              onClose={() => setAmbientesOpen(false)}
            />
          </Suspense>
          </div>,
          document.body,
        )}
    </div>
  );
}
