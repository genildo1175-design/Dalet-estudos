import {
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from 'react';
import { createPortal } from 'react-dom';
import { DaletIcon } from './DaletIcons';

export type DaletBottomSheetSize = 'sm' | 'md' | 'lg' | 'xl';

/**
 * Camada de empilhamento do sheet. 'sheet' é o padrão (z-50, acima do
 * conteúdo e dos painéis laterais do shell). 'top' (z-80) é para o
 * seletor de livros do Leitor: ele tem que ficar POR CIMA de qualquer
 * outro painel aberto (Estudo do Versículo, pesquisa, menu), nunca
 * escondido atrás de outra tela.
 * 'max' (z-100) é só para o seletor de livros: o estudo da palavra
 * também usa 'top' (z-80), e os dois disputavam a mesma camada — o
 * seletor ficava atrás da tela que subiu. Com 'max', o seletor fica
 * acima de qualquer painel aberto.
 */
export type DaletBottomSheetLayer = 'sheet' | 'top' | 'max';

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
  footer?: ReactNode;
  contentClassName?: string;
  bodyScroll?: boolean;
  layer?: DaletBottomSheetLayer;
  children: ReactNode;
}

const SIZE_CLASSES: Record<DaletBottomSheetSize, string> = {
  sm: 'sm:max-w-lg',
  md: 'sm:max-w-2xl',
  lg: 'sm:max-w-3xl',
  xl: 'sm:max-w-4xl',
};

/**
 * Componente global de janela inferior (Bottom Sheet) da plataforma DALET ESTUDOS.
 * Abre suavemente a partir da base da tela, mantém o contexto anterior visível ao fundo
 * com escurecimento e desfoque leve, e suporta gestos de arraste (expandir/fechar),
 * botão de fechar, tecla Escape e rolagem interna independente.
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
  footer,
  contentClassName = 'p-4 sm:p-5',
  bodyScroll = true,
  layer = 'sheet',
  children,
}: DaletBottomSheetProps) {
  const [expanded, setExpanded] = useState(defaultExpanded);
  const [dragOffsetY, setDragOffsetY] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  const dragStartRef = useRef<{ y: number; time: number } | null>(null);
  // Só fecha pelo fundo se o toque COMEÇOU no fundo. Sem isto, o toque
  // que abre o sheet no celular pode gerar um clique sintético logo em
  // seguida já com o fundo montado debaixo do dedo — o sheet abre e
  // fecha no mesmo gesto, parecendo que não abriu.
  const scrimPointerDownRef = useRef(false);

  useEffect(() => {
    if (isOpen) {
      setExpanded(defaultExpanded);
      setDragOffsetY(0);
      setIsDragging(false);
    }
  }, [isOpen, defaultExpanded]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handlePointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    const target = event.target as HTMLElement | null;
    if (target?.closest('button, a, input, select, textarea')) return;

    dragStartRef.current = {
      y: event.clientY,
      time: typeof performance !== 'undefined' ? performance.now() : Date.now(),
    };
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
    if (deltaY >= 0) {
      setDragOffsetY(deltaY);
    } else {
      // Resistência suave ao arrastar para cima antes de soltar para expandir
      setDragOffsetY(Math.max(-28, deltaY * 0.28));
    }
  };

  const finishDrag = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!dragStartRef.current) return;
    const deltaY = event.clientY - dragStartRef.current.y;
    const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
    const elapsed = Math.max(1, now - dragStartRef.current.time);
    const velocity = deltaY / elapsed;

    dragStartRef.current = null;
    setIsDragging(false);
    setDragOffsetY(0);

    try {
      if (event.currentTarget.hasPointerCapture(event.pointerId)) {
        event.currentTarget.releasePointerCapture(event.pointerId);
      }
    } catch {
      // Ignora erro se captura já foi liberada
    }

    if (deltaY <= -42 || (deltaY < -20 && velocity < -0.35)) {
      setExpanded(true);
      return;
    }

    if (deltaY >= 96 || (deltaY >= 36 && velocity >= 0.45)) {
      onClose();
      return;
    }

    if (expanded && deltaY >= 42) {
      setExpanded(false);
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
    layer === 'max' ? 'z-[100]' : layer === 'top' ? 'z-[80]' : 'z-50';

  return createPortal(
    <div
      data-dalet-bottom-sheet="true"
      className={`fixed inset-0 ${layerClass} flex items-end justify-center overflow-x-hidden sm:px-4`}
      role="dialog"
      aria-modal="true"
      aria-label={ariaLabel ?? title ?? 'Painel contextual'}
    >
      {/* Fundo escurecido e levemente desfocado mantendo a tela anterior visível */}
      <div
        className="dalet-bottom-sheet-scrim fixed inset-0 bg-[var(--dalet-scrim)] backdrop-blur-[2px]"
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
        className={`dalet-bottom-sheet-panel relative z-10 flex w-full min-w-0 ${SIZE_CLASSES[size]} ${heightClasses} flex-col rounded-t-2xl bg-[var(--dalet-surface)] border-t border-x border-[var(--dalet-border-strong)] shadow-2xl overflow-hidden ${
          isDragging
            ? 'transition-none'
            : 'transition-[transform,height,max-height] duration-200 ease-out'
        }`}
        style={
          dragOffsetY !== 0
            ? { transform: `translate3d(0, ${dragOffsetY}px, 0)` }
            : undefined
        }
      >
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

              <button
                type="button"
                onClick={() => setExpanded((prev) => !prev)}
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
          {children}
        </div>

        {footer && (
          <div className="shrink-0 border-t border-[var(--dalet-border)] bg-[var(--dalet-surface-subtle)] px-4 py-3 sm:px-5">
            {footer}
          </div>
        )}
      </div>
    </div>,
    document.body,
  );
}
