/**
 * Abas de bancada do Centro de Estudos (1 jan 2027, ordem de
 * Genildo): assunto que era página separada vira camada da bancada
 * dona, com a mesma barra de abas em todas — uma entrada por
 * função, sem cabeçalho repetido.
 */
export interface AbaBancada<T extends string> {
  id: T;
  rotulo: string;
}

export function AbasBancada<T extends string>({
  rotulo,
  abas,
  ativa,
  onTrocar,
}: {
  rotulo: string;
  abas: AbaBancada<T>[];
  ativa: T;
  onTrocar: (id: T) => void;
}) {
  return (
    <div
      className="flex flex-wrap items-center gap-2"
      role="tablist"
      aria-label={rotulo}
    >
      {abas.map((aba) => (
        <button
          key={aba.id}
          type="button"
          role="tab"
          aria-selected={ativa === aba.id}
          onClick={() => onTrocar(aba.id)}
          className={`min-h-10 cursor-pointer rounded-full border px-4 py-2 text-sm font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)] ${
            ativa === aba.id
              ? 'border-[var(--dalet-olive-900)] bg-[var(--dalet-olive-900)] text-[var(--dalet-ivory)]'
              : 'border-[var(--dalet-border)] bg-[var(--dalet-surface)] text-[var(--dalet-olive-950)]'
          }`}
        >
          {aba.rotulo}
        </button>
      ))}
    </div>
  );
}
