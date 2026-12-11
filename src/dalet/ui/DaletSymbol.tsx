import type { SVGProps } from 'react';

export type DaletSymbolSize = 'sm' | 'md' | 'lg' | 'xl';
export type DaletSymbolTone = 'olive' | 'ivory' | 'gold' | 'ink';

interface DaletSymbolProps extends Omit<SVGProps<SVGSVGElement>, 'ref'> {
  size?: DaletSymbolSize;
  tone?: DaletSymbolTone;
  framed?: boolean;
}

const SIZE_MAP: Record<DaletSymbolSize, number> = {
  sm: 20,
  md: 28,
  lg: 40,
  xl: 56,
};

const TONE_MAP: Record<DaletSymbolTone, { stroke: string; accent: string; bg: string }> = {
  olive: {
    stroke: 'var(--dalet-olive-900)',
    accent: 'var(--dalet-gold-600)',
    bg: 'var(--dalet-surface)',
  },
  ivory: {
    stroke: 'var(--dalet-on-dark)',
    accent: 'var(--dalet-gold-on-dark)',
    bg: 'var(--dalet-teal-showcase)',
  },
  gold: {
    stroke: 'var(--dalet-gold-600)',
    accent: 'var(--dalet-olive-900)',
    bg: 'var(--dalet-surface)',
  },
  ink: {
    stroke: 'var(--dalet-ink)',
    accent: 'var(--dalet-gold-600)',
    bg: 'var(--dalet-surface)',
  },
};

/**
 * Símbolo hebraico Dalet (ד) desenhado com geometria acadêmica e traço caligráfico contido.
 * Representa a porta de entrada para a pesquisa e leitura das Escrituras.
 */
export function DaletSymbol({
  size = 'md',
  tone = 'olive',
  framed = true,
  className = '',
  ...props
}: DaletSymbolProps) {
  const px = SIZE_MAP[size];
  const palette = TONE_MAP[tone];

  return (
    <svg
      width={px}
      height={px}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Símbolo hebraico Dalet (ד)"
      role="img"
      className={`shrink-0 ${className}`}
      {...props}
    >
      {framed && (
        <>
          <rect
            x="1.5"
            y="1.5"
            width="37"
            height="37"
            rx="6"
            fill={palette.bg}
            stroke="var(--dalet-border-strong)"
            strokeWidth="1"
          />
          <rect
            x="4.5"
            y="4.5"
            width="31"
            height="31"
            rx="4"
            stroke={palette.accent}
            strokeOpacity="0.45"
            strokeWidth="0.75"
          />
        </>
      )}

      {/* Letra hebraica Dalet (ד) — barra superior com serifa discreta e haste vertical direita */}
      <path
        d="M11.5 13.25H26.75C27.55 13.25 28.25 13.25 29.25 12.6"
        stroke={palette.stroke}
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M25.25 13.5V28.25"
        stroke={palette.stroke}
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      {/* Detalhe dourado discreto no remate caligráfico superior */}
      <circle cx="11.5" cy="13.25" r="1.35" fill={palette.accent} />
    </svg>
  );
}
