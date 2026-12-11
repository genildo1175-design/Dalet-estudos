import { DaletSymbol, type DaletSymbolSize, type DaletSymbolTone } from './DaletSymbol';

interface DaletBrandMarkProps {
  compact?: boolean;
  size?: DaletSymbolSize;
  tone?: DaletSymbolTone;
  showSubtitle?: boolean;
  showBrandSuffix?: boolean;
  className?: string;
}

/**
 * Logotipo textual DALET ESTUDOS acompanhado do símbolo hebraico Dalet (ד).
 * Mantém leitura limpa em linha única nos cabeçalhos e versão expandida no painel lateral.
 */
export function DaletBrandMark({
  compact = false,
  size = 'md',
  tone = 'olive',
  showSubtitle = false,
  showBrandSuffix = true,
  className = '',
}: DaletBrandMarkProps) {
  const isLight = tone === 'ivory';

  return (
    <div className={`inline-flex items-center gap-3 min-w-0 ${className}`}>
      <DaletSymbol size={size} tone={tone} framed />

      {!compact && (
        <div className="min-w-0 leading-none">
          <div className="flex items-baseline gap-1.5 whitespace-nowrap">
            <span
              className={`font-dalet-display text-[1.28rem] font-semibold tracking-[0.06em] ${
                isLight ? 'text-[var(--dalet-on-dark)]' : 'text-[var(--dalet-olive-950)]'
              }`}
            >
              DALET
            </span>
            {showBrandSuffix && (
              <span
                className={`font-dalet-sans text-[0.72rem] font-semibold tracking-[0.18em] ${
                  isLight ? 'text-[var(--dalet-gold-on-dark)]' : 'text-[var(--dalet-gold-700)]'
                }`}
              >
                ESTUDOS
              </span>
            )}
          </div>

          {showSubtitle && (
            <p
              className={`mt-1 text-[11px] tracking-[0.02em] truncate ${
                isLight ? 'text-[var(--dalet-on-dark)]/80' : 'text-[var(--dalet-ink-subtle)]'
              }`}
            >
              Plataforma de Estudos Bíblicos
            </p>
          )}
        </div>
      )}
    </div>
  );
}
