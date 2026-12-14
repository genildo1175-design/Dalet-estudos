import { ArrowLeft } from 'lucide-react';

/**
 * Seta de retorno à página anterior (pedido de Genildo, 13 dez 2026:
 * toda página, exceto a inicial, tem a mesma seta). Só o símbolo,
 * área de toque de 44px, cores do tema do app.
 */
export function DaletBackArrow({
  onGoBack,
  dark = false,
  className = '',
}: {
  onGoBack: () => void;
  /** Cabeçalho escuro (temas Escuro/Preto da inicial). */
  dark?: boolean;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onGoBack}
      aria-label="Voltar"
      title="Voltar à página anterior"
      className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border transition-colors cursor-pointer touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)] ${
        dark
          ? 'border-[#36403A] bg-[#242A27] text-[#F3F0E8] hover:border-[#D5AA4A]'
          : 'border-[var(--dalet-border)] bg-[var(--dalet-surface)] text-[var(--dalet-olive-950)] hover:border-[var(--dalet-gold-600)]'
      } ${className}`}
    >
      <ArrowLeft size={20} aria-hidden="true" />
    </button>
  );
}
