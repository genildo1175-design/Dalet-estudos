import type { InputHTMLAttributes } from 'react';
import { DaletIcon } from './DaletIcons';

interface DaletSearchInputProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, 'value' | 'onChange'> {
  value: string;
  onChange: (value: string) => void;
  onClear?: () => void;
  containerClassName?: string;
}

/**
 * Campo de pesquisa acadêmico com superfície branca, foco em dourado discreto e botão de limpeza.
 */
export function DaletSearchInput({
  value,
  onChange,
  onClear,
  placeholder = 'Pesquisar ferramenta ou módulo...',
  containerClassName = '',
  'aria-label': ariaLabel = 'Pesquisar na plataforma DALET ESTUDOS',
  ...props
}: DaletSearchInputProps) {
  const handleClear = () => {
    onChange('');
    onClear?.();
  };

  return (
    <div className={`relative flex min-w-0 items-center w-full ${containerClassName}`}>
      <span className="pointer-events-none absolute left-3.5 text-[var(--dalet-ink-subtle)] flex items-center">
        <DaletIcon name="search" size={16} />
      </span>

      <input
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === 'Escape' && value) {
            event.preventDefault();
            handleClear();
          }
        }}
        placeholder={placeholder}
        aria-label={ariaLabel}
        className="w-full min-h-[42px] rounded-md bg-[var(--dalet-surface)] border border-[var(--dalet-border-strong)] pl-10 pr-10 py-2 text-sm text-[var(--dalet-ink)] placeholder:text-[var(--dalet-ink-subtle)] transition-colors duration-150 focus:outline-none focus:border-[var(--dalet-olive-700)] focus:ring-2 focus:ring-[var(--dalet-gold-500)]/30 [&::-webkit-search-cancel-button]:appearance-none"
        {...props}
      />

      {value.length > 0 && (
        <button
          type="button"
          onClick={handleClear}
          aria-label="Limpar pesquisa"
          className="absolute right-2 inline-flex items-center justify-center w-7 h-7 rounded text-[var(--dalet-ink-subtle)] hover:text-[var(--dalet-ink)] hover:bg-[var(--dalet-ivory)] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
        >
          <DaletIcon name="close" size={15} />
        </button>
      )}
    </div>
  );
}
