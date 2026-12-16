import { useModoApp } from '../core/modoApp';
import { DaletIcon } from '../ui/DaletIcons';

/**
 * Botão de troca Simples × Modo Estudo (lote 2 do Modo Simples,
 * 16 dez 2026). Um componente só para inicial e menu, lendo o
 * contrato do core: no simples convida para o Estudo bem visível;
 * no estudo oferece a volta ao simples sem esconder. A troca vale
 * na hora, fica salva neste aparelho e não recarrega a página.
 */
export function ModoAppButton({
  variante = 'menu',
  compacto = false,
  onDepoisTrocar,
}: {
  /** `destaque` na inicial simples; `menu` no menu; `discreto` no estudo. */
  variante?: 'destaque' | 'menu' | 'discreto';
  /** Só o ícone, para o menu recolhido do desktop. */
  compacto?: boolean;
  onDepoisTrocar?: () => void;
}) {
  const { modo, setModo } = useModoApp();
  const paraEstudo = modo === 'simples';
  const rotulo = paraEstudo ? 'Modo Estudo' : 'Voltar ao modo simples';
  const descricao = paraEstudo
    ? 'Interlinear, Strong, comentários e todas as ferramentas'
    : 'Leitura limpa, ouvir, biblioteca e anotações';

  const trocar = () => {
    setModo(paraEstudo ? 'estudo' : 'simples');
    onDepoisTrocar?.();
  };

  if (compacto) {
    return (
      <button
        type="button"
        onClick={trocar}
        aria-label={rotulo}
        title={rotulo}
        className="w-full min-h-[40px] flex items-center justify-center rounded-md px-2 py-2 text-[var(--dalet-gold-700)] transition-colors cursor-pointer hover:bg-[var(--dalet-ivory)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
      >
        <DaletIcon name={paraEstudo ? 'compass' : 'book'} size={17} />
      </button>
    );
  }

  if (variante === 'destaque') {
    return (
      <button
        type="button"
        onClick={trocar}
        className="w-full rounded-3xl border border-[var(--dalet-gold-300,#E4C77B)] bg-[var(--dalet-surface)] p-5 sm:p-6 text-left shadow-sm transition-colors cursor-pointer hover:bg-[var(--dalet-ivory)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]"
      >
        <span className="flex items-center gap-4">
          <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[var(--dalet-olive-900)] text-[var(--dalet-gold-300)]">
            <DaletIcon name="compass" size={22} />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-lg font-semibold text-[var(--dalet-ink)]">
              Modo Estudo
            </span>
            <span className="block text-sm text-[var(--dalet-ink-muted)]">
              {descricao}. Toque para abrir tudo que é avançado.
            </span>
          </span>
          <DaletIcon
            name="arrow-right"
            size={20}
            className="shrink-0 text-[var(--dalet-gold-700)]"
          />
        </span>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={trocar}
      aria-label={rotulo}
      className={`w-full min-h-[44px] flex items-center gap-3 rounded-md px-3 py-2 text-left transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)] ${
        variante === 'menu' && paraEstudo
          ? 'bg-[var(--dalet-olive-900)] text-[var(--dalet-ivory)] hover:opacity-95'
          : 'text-[var(--dalet-ink)] hover:bg-[var(--dalet-ivory)]'
      }`}
    >
      <DaletIcon
        name={paraEstudo ? 'compass' : 'book'}
        size={17}
        className={
          variante === 'menu' && paraEstudo
            ? 'text-[var(--dalet-gold-300)]'
            : 'text-[var(--dalet-gold-700)]'
        }
      />
      <span className="min-w-0 flex-1">
        <span className="block truncate whitespace-nowrap text-sm font-semibold">
          {rotulo}
        </span>
        {variante === 'menu' && (
          <span
            className={`block truncate text-xs ${
              paraEstudo ? 'text-[var(--dalet-ivory)]/80' : 'text-[var(--dalet-ink-muted)]'
            }`}
          >
            {descricao}
          </span>
        )}
      </span>
    </button>
  );
}
