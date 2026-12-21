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
        Letra hebraica Dalet (ד) em vetor de curvas, na forma exata
        da referência de Genildo (correção de 21 dez 2026 às 13:27:
        a forma anterior tinha um segundo traço descendo à esquerda,
        que é a perna solta do Hê ה, não Dalet). Um contorno só:
        barra de cima grossa e arredondada, ponta esquerda curvada
        para cima, canto direito arredondado descendo em haste
        única com leve curva e pé arredondado afilando. Sem perna
        esquerda, nada quadrado e sem fonte do aparelho: o desenho
        é o mesmo em todo aparelho, igual ao ícone instalável.
      */}
      <g fill={palette.stroke} transform="translate(9.5 3.5) scale(0.33)">
        <path d="M7 0.5 C4.2 3.5 1.4 7.5 0.7 12.5 C0 18.5 3 23.5 9.5 24.6 L41 24.9 C46.5 24.9 49.5 26.2 47.8 30.5 C45.8 34 41.5 37 40.3 45 C39.2 56 39.6 74 40.3 88 C40.7 94 40 98.2 39 100 C43 99.8 48.6 96.5 50.4 89.5 C52 76 51.6 56 50.8 43 C50.2 33 53.5 28 57.8 23.5 C61.8 19 63.4 12 59 8.2 C51 4.8 37 6.2 23.5 7.8 C15.5 8.7 10.6 8.2 8.6 4.6 C7.9 3.1 7.4 1.6 7 0.5 Z" />
      </g>
    </svg>
  );
}
