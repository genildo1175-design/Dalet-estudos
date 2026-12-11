import type { ButtonHTMLAttributes, ReactNode } from 'react';

export type DaletButtonVariant = 'primary' | 'secondary' | 'subtle' | 'ghost' | 'gold';
export type DaletButtonSize = 'sm' | 'md' | 'lg';

interface DaletButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: DaletButtonVariant;
  size?: DaletButtonSize;
  leadingIcon?: ReactNode;
  trailingIcon?: ReactNode;
}

const VARIANT_CLASSES: Record<DaletButtonVariant, string> = {
  primary:
    'bg-[var(--dalet-olive-900)] text-[var(--dalet-surface)] border border-[var(--dalet-olive-900)] hover:bg-[var(--dalet-olive-800)] active:bg-[var(--dalet-olive-700)]',
  secondary:
    'bg-[var(--dalet-surface)] text-[var(--dalet-ink)] border border-[var(--dalet-border-strong)] hover:bg-[var(--dalet-ivory)] hover:border-[var(--dalet-olive-700)]',
  subtle:
    'bg-[var(--dalet-ivory)] text-[var(--dalet-olive-900)] border border-[var(--dalet-border)] hover:bg-[var(--dalet-olive-50)] hover:border-[var(--dalet-olive-700)]',
  ghost:
    'bg-transparent text-[var(--dalet-ink-muted)] border border-transparent hover:bg-[var(--dalet-ivory-soft)] hover:text-[var(--dalet-ink)]',
  gold:
    'bg-[var(--dalet-gold-100)] text-[var(--dalet-olive-950)] border border-[var(--dalet-gold-300)] hover:border-[var(--dalet-gold-600)]',
};

const SIZE_CLASSES: Record<DaletButtonSize, string> = {
  sm: 'min-h-[38px] px-3.5 py-1.5 text-[13px] gap-1.5',
  md: 'min-h-[40px] px-4 py-2 text-sm gap-2',
  lg: 'min-h-[44px] px-5 py-2.5 text-sm gap-2.5',
};

export function DaletButton({
  variant = 'secondary',
  size = 'md',
  leadingIcon,
  trailingIcon,
  children,
  className = '',
  type = 'button',
  disabled,
  ...props
}: DaletButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled}
      className={`inline-flex items-center justify-center rounded-md font-medium whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--dalet-ivory)] disabled:opacity-50 disabled:pointer-events-none cursor-pointer ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`}
      {...props}
    >
      {leadingIcon}
      <span>{children}</span>
      {trailingIcon}
    </button>
  );
}
