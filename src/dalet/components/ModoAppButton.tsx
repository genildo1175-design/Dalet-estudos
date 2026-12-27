import { useModoApp } from '../core/modoApp';
import { DaletIcon } from '../ui/DaletIcons';

/**
 * Botão de troca Simples × Modo Estudo (lote 2 do Modo Simples,
 * 16 dez 2026). Um componente só para inicial e menu, lendo o
 * contrato do core: na inicial, o banner de troca tem o mesmo
 * destaque verde nos dois modos (26 dez 2026) — muda só o ícone
 * e o texto do modo; no menu, a troca segue compacta. A troca
 * vale na hora, fica salva neste aparelho e não recarrega a página.
 */
export function ModoAppButton({
  variante = 'menu',
  compacto = false,
  onDepoisTrocar,
  sobreVerde = false,
}: {
  /** `destaque` na inicial, nos dois modos; `menu` no menu; `discreto` legado. */
  variante?: 'destaque' | 'menu' | 'discreto';
  /** Só o ícone, para o menu recolhido do desktop. */
  compacto?: boolean;
  onDepoisTrocar?: () => void;
  /** Lateral verde da casca única: texto claro e ícone dourado. */
  sobreVerde?: boolean;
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
        className={`w-full min-h-[44px] flex items-center justify-center px-2 py-2 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8C476] ${
          sobreVerde
            ? 'rounded-full text-[#E8C476] hover:bg-white/12 hover:text-white'
            : 'rounded-md text-[var(--dalet-gold-700)] hover:bg-[var(--dalet-ivory)]'
        }`}
      >
        <DaletIcon name={paraEstudo ? 'compass' : 'book'} size={sobreVerde ? 20 : 17} />
      </button>
    );
  }

  if (variante === 'destaque') {
    return (
      <button
        type="button"
        onClick={trocar}
        className="w-full rounded-[2rem] border border-[#699A30]/60 bg-gradient-to-r from-[#173011] via-[#2E5A1B] to-[#58862A] p-5 sm:p-6 text-left text-white shadow-[0_14px_34px_rgba(20,60,25,0.28)] transition-transform cursor-pointer hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8C476]"
      >
        <span className="flex items-center gap-4">
          <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#E8C476] text-[#173F1B]">
            <DaletIcon name={paraEstudo ? 'compass' : 'book'} size={22} />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block font-dalet-display text-[1.55rem] font-semibold leading-tight text-white">
              {rotulo}
            </span>
            <span className="block text-sm text-white/88">
              {descricao}. {paraEstudo ? 'Toque para abrir tudo que é avançado.' : 'Toque para voltar à leitura limpa.'}
            </span>
          </span>
          <DaletIcon
            name="arrow-right"
            size={20}
            className="shrink-0 text-[#E8C476]"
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
      className={`w-full flex items-center gap-3 text-left transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8C476] ${
        variante === 'discreto'
          ? 'min-h-[52px] rounded-2xl px-2 py-2 text-[var(--home-ink,#141A16)] hover:bg-black/[0.04]'
          : sobreVerde
            ? 'min-h-[48px] rounded-2xl px-3.5 py-2 text-white hover:bg-white/10'
            : `min-h-[44px] rounded-md px-3 py-2 ${
                variante === 'menu' && paraEstudo
                  ? 'bg-[var(--dalet-olive-900)] text-[var(--dalet-ivory)] hover:opacity-95'
                  : 'text-[var(--dalet-ink)] hover:bg-[var(--dalet-ivory)]'
              }`
      }`}
    >
      <DaletIcon
        name={paraEstudo ? 'compass' : 'book'}
        size={variante === 'discreto' ? 30 : sobreVerde ? 19 : 17}
        className={
          sobreVerde || variante === 'discreto'
            ? 'text-[#D9A441]'
            : variante === 'menu' && paraEstudo
              ? 'text-[var(--dalet-gold-300)]'
              : 'text-[var(--dalet-gold-700)]'
        }
      />
      <span className="min-w-0 flex-1">
        <span className={`block font-semibold ${variante === 'discreto' ? 'font-dalet-display text-[1.45rem] sm:text-[1.9rem] leading-tight' : `truncate whitespace-nowrap ${sobreVerde ? 'text-[15px]' : 'text-sm'}`}`}>
          {rotulo}
        </span>
        {variante === 'menu' && (
          <span
            className={`block truncate text-xs ${
              sobreVerde ? 'text-white/72' : paraEstudo ? 'text-[var(--dalet-ivory)]/80' : 'text-[var(--dalet-ink-muted)]'
            }`}
          >
            {descricao}
          </span>
        )}
      </span>
    </button>
  );
}
