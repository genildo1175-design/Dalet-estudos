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

      {/*
        Letra hebraica Dalet (ד) em vetor de curvas, retraçada do contorno da referência de Genildo
        (19 dez 2026 às 23:30, conferida ampliada lado a lado):
        traços grossos e arredondados, ponta esquerda de cima
        curvada para cima, haste direita com leve curva e pé
        arredondado afilando, e a ponta esquerda descendo em
        traço curvo separado. Nada quadrado/grosseiro nem fonte
        fina do aparelho: o desenho é o mesmo em todo aparelho.
      */}
      <g fill={palette.stroke} transform="translate(0.7 1.5) scale(0.4)">
        <path d="M29 9 C23 12 19.5 18 19.5 25 C19.5 32 24 36 32 36.5 L62 36.5 C64 36.5 65.5 38 65.8 42 C66.5 56 67 72 68 83 C68.6 89 71 92 73.5 90 C76 88 76.8 78 76.8 64 C76.8 50 76.5 36 73.5 28 C70.5 20 62 17.5 52 17.5 L37 18 C33.5 18 31 15.5 30 12 C29.7 10.8 29.3 9.8 29 9 Z" />
        <path d="M34 47 C27 54 23.5 68 24 88 C29 88.5 34 84 35.5 73 C36.5 62 36 53 34 47 Z" />
      </g>
    </svg>
  );
}
