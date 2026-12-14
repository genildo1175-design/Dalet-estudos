import {
  DALET_FONT_SCALE_DEFAULT,
  DALET_FONT_SCALE_MAX,
  DALET_FONT_SCALE_MIN,
  DALET_FONT_SCALE_STEP,
  DALET_FONT_STYLE_LABELS,
  useDaletAppearance,
  type DaletFontStyle,
} from '../services/appAppearance';
import { DaletBottomSheet } from '../ui/DaletBottomSheet';

interface AppearanceSheetProps {
  isOpen: boolean;
  onClose: () => void;
}

const FONT_STYLE_OPTIONS: DaletFontStyle[] = ['padrao', 'confortavel'];

/**
 * Folha do controle Aa do cabeçalho (14 dez 2026): tamanho e estilo
 * da letra do aplicativo inteiro, fora do Leitor bíblico. No celular
 * sobe de baixo para cima; na web é janela, como o resto do app.
 * O ajuste vale na hora e fica salvo neste aparelho.
 */
export function AppearanceSheet({ isOpen, onClose }: AppearanceSheetProps) {
  const { appearance, setFontScalePercent, setFontStyle } =
    useDaletAppearance();
  const { fontScalePercent, fontStyle } = appearance;

  return (
    <DaletBottomSheet
      isOpen={isOpen}
      onClose={onClose}
      size="sm"
      title="Tamanho da letra"
      subtitle="Vale para o aplicativo inteiro, menos o texto bíblico"
      ariaLabel="Ajustar tamanho e estilo da letra do aplicativo"
    >
      <div className="space-y-1 px-1 pb-2">
        {/* Tamanho: A− porcentagem A+, padrão 115% */}
        <div className="flex items-center justify-between gap-3 py-2.5">
          <div className="min-w-0">
            <p className="text-sm font-semibold text-[var(--dalet-ink)]">
              Tamanho da letra
            </p>
            <p className="text-[13px] leading-snug text-[var(--dalet-ink-muted)]">
              {fontScalePercent === DALET_FONT_SCALE_DEFAULT
                ? `Padrão de ${DALET_FONT_SCALE_DEFAULT}%`
                : `Padrão é ${DALET_FONT_SCALE_DEFAULT}%`}
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={() =>
                setFontScalePercent(fontScalePercent - DALET_FONT_SCALE_STEP)
              }
              disabled={fontScalePercent <= DALET_FONT_SCALE_MIN}
              aria-label="Diminuir tamanho da letra do aplicativo"
              title="Diminuir letra"
              className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-[var(--dalet-border-strong)] text-sm font-medium text-[var(--dalet-ink)] hover:border-[var(--dalet-gold-600)] disabled:opacity-40 cursor-pointer touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
            >
              A−
            </button>
            <span
              aria-live="polite"
              className="w-14 text-center font-dalet-mono text-sm text-[var(--dalet-ink)]"
            >
              {fontScalePercent}%
            </span>
            <button
              type="button"
              onClick={() =>
                setFontScalePercent(fontScalePercent + DALET_FONT_SCALE_STEP)
              }
              disabled={fontScalePercent >= DALET_FONT_SCALE_MAX}
              aria-label="Aumentar tamanho da letra do aplicativo"
              title="Aumentar letra"
              className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-[var(--dalet-border-strong)] text-base font-medium text-[var(--dalet-ink)] hover:border-[var(--dalet-gold-600)] disabled:opacity-40 cursor-pointer touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
            >
              A+
            </button>
          </div>
        </div>
        {fontScalePercent !== DALET_FONT_SCALE_DEFAULT && (
          <button
            type="button"
            onClick={() => setFontScalePercent(DALET_FONT_SCALE_DEFAULT)}
            className="-mt-1 mb-1 text-[13px] font-medium text-[var(--dalet-wine)] hover:underline cursor-pointer touch-manipulation"
          >
            Voltar ao padrão ({DALET_FONT_SCALE_DEFAULT}%)
          </button>
        )}

        {/* Exemplo ao vivo: cresce junto com o ajuste */}
        <div className="rounded-xl border border-[var(--dalet-border)] bg-[var(--dalet-surface-subtle)] px-4 py-3">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--dalet-gold-700)]">
            Exemplo
          </p>
          <p className="mt-1 text-sm leading-relaxed text-[var(--dalet-ink)]">
            Assim fica a letra dos menus, dos capítulos, das comparações e
            das explicações do aplicativo.
          </p>
          <p className="mt-1 text-[11px] leading-snug text-[var(--dalet-ink-muted)]">
            E assim ficam os textos miúdos, como este.
          </p>
        </div>

        {/* Estilo da letra das páginas */}
        <div className="border-t border-[var(--dalet-border)] py-3">
          <p className="text-sm font-semibold text-[var(--dalet-ink)]">
            Estilo da letra
          </p>
          <div
            role="radiogroup"
            aria-label="Estilo da letra do aplicativo"
            className="mt-2 grid grid-cols-2 gap-2"
          >
            {FONT_STYLE_OPTIONS.map((option) => {
              const active = fontStyle === option;
              return (
                <button
                  key={option}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => setFontStyle(option)}
                  className={`min-h-11 rounded-lg border px-3 py-2 text-left cursor-pointer touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)] ${
                    active
                      ? 'border-[var(--dalet-wine)] ring-1 ring-[var(--dalet-wine)]'
                      : 'border-[var(--dalet-border-strong)] hover:border-[var(--dalet-gold-600)]'
                  }`}
                >
                  <span
                    className="block text-base leading-tight text-[var(--dalet-ink)]"
                    style={{
                      fontFamily:
                        option === 'confortavel'
                          ? "'Lora', Georgia, 'Times New Roman', serif"
                          : "'Plus Jakarta Sans', system-ui, sans-serif",
                    }}
                  >
                    Dalet Estudos
                  </span>
                  <span className="mt-0.5 block text-[13px] text-[var(--dalet-ink-muted)]">
                    {DALET_FONT_STYLE_LABELS[option]}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <p className="border-t border-[var(--dalet-border)] pt-3 text-[13px] leading-relaxed text-[var(--dalet-ink-muted)]">
          O texto bíblico do Leitor não muda aqui: ele continua no tamanho
          e na letra do menu Aa do próprio Leitor. A escolha fica salva
          neste aparelho.
        </p>
      </div>
    </DaletBottomSheet>
  );
}
