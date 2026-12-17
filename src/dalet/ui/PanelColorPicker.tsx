/**
 * Seletor de cor do painel (pedido de Genildo, 16 dez 2026).
 *
 * Botão discreto no cabeçalho do painel; abre uma grade de cores da
 * paleta da aplicação, com nome em português e volta ao padrão do
 * tema. Carregado preguiçosamente pela casca: quem nunca abre um
 * painel não baixa este pedaço.
 */
import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { useBalaoAncora } from './anchoredPopover';
import { DaletIcon } from './DaletIcons';
import {
  PANEL_COLORS,
  setPanelColorId,
  usePanelColor,
} from './panelColors';

export function PanelColorPicker({ panelId }: { panelId: string }) {
  const [open, setOpen] = useState(false);
  // Balão em portal preso à tela: ancorado só à direita do botão,
  // ele estourava a esquerda no celular (print de 17 dez 2026).
  const balao = useBalaoAncora(open);
  const { contem } = balao;
  const current = usePanelColor(panelId);

  // Fecha ao tocar/clicar fora ou com Escape, sem fechar o painel.
  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!contem(event.target as Node)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        setOpen(false);
      }
    };
    document.addEventListener('pointerdown', onPointerDown, true);
    document.addEventListener('keydown', onKeyDown, true);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown, true);
      document.removeEventListener('keydown', onKeyDown, true);
    };
  }, [open, contem]);

  const choose = (colorId: string | null) => {
    setPanelColorId(panelId, colorId);
    setOpen(false);
  };

  return (
    <div ref={balao.anchorRef} className="shrink-0">
      <button
        type="button"
        onClick={() => setOpen((previous) => !previous)}
        aria-label="Cor do painel"
        aria-haspopup="true"
        aria-expanded={open}
        title="Cor do painel"
        className="inline-flex h-10 w-10 items-center justify-center rounded-md text-[var(--dalet-ink-muted)] hover:bg-[var(--dalet-ivory)] hover:text-[var(--dalet-olive-950)] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
      >
        <DaletIcon name="palette" size={17} />
      </button>

      {open &&
        createPortal(
          <div
            ref={balao.popoverRef}
            role="group"
            aria-label="Escolher a cor de fundo deste painel"
            style={balao.style}
            className="z-[110] w-[324px] max-w-[calc(100vw-16px)] rounded-2xl border border-[var(--dalet-border-strong)] bg-[var(--dalet-surface)] p-3 shadow-2xl"
          >
          <p className="text-[13px] font-semibold text-[var(--dalet-ink)]">
            Cor do painel
            {current && (
              <span className="font-normal text-[var(--dalet-ink-muted)]">
                {' '}· {current.nome}
              </span>
            )}
          </p>

          <div className="mt-2.5 grid grid-cols-3 gap-2">
            {PANEL_COLORS.map((color) => {
              const selected = current?.id === color.id;
              return (
                <button
                  key={color.id}
                  type="button"
                  onClick={() => choose(color.id)}
                  aria-label={color.nome}
                  aria-pressed={selected}
                  title={color.nome}
                  className={`flex min-h-11 min-w-0 flex-col items-center justify-center gap-1 rounded-xl border px-1 py-1.5 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)] ${
                    selected
                      ? 'border-[var(--dalet-gold-600)] ring-2 ring-[var(--dalet-gold-600)]'
                      : 'border-[var(--dalet-border-strong)]'
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[var(--dalet-border-strong)]"
                    style={{ backgroundColor: color.fundo }}
                  >
                    {selected && (
                      <DaletIcon
                        name="check"
                        size={14}
                        className={
                          color.modo === 'claro'
                            ? 'text-[#1C2119]'
                            : 'text-[#F0EDE4]'
                        }
                      />
                    )}
                  </span>
                  {/* Nome visível antes de escolher (achado da
                      verificação das cores, 16 dez 2026). */}
                  <span className="text-center text-[11px] leading-tight text-[var(--dalet-ink)]">
                    {color.nome}
                  </span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => choose(null)}
            aria-pressed={current === null}
            className={`mt-3 flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border px-3 text-sm font-semibold cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)] ${
              current === null
                ? 'border-[var(--dalet-gold-600)] text-[var(--dalet-olive-950)]'
                : 'border-[var(--dalet-border)] text-[var(--dalet-ink-muted)] hover:border-[var(--dalet-gold-500)]'
            }`}
          >
            {current === null && <DaletIcon name="check" size={15} />}
            Padrão do tema
          </button>
          </div>,
          document.body,
        )}
    </div>
  );
}
