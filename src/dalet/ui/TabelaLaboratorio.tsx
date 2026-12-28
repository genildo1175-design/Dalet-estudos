import type { ReactNode } from 'react';

/**
 * Tabela do Laboratório de Idiomas que nunca espreme a escrita
 * no celular:
 *
 * - 4+ colunas (ou conteúdo largo, ou `cartoesNoCelular`): no
 *   celular cada linha vira um cartão empilhado, com
 *   "rótulo: valor" por coluna, leitura horizontal normal.
 * - 2–3 colunas curtas: tabela normal, que cabe sem espremer.
 * - Tela larga (sm+): tabela normal com largura mínima, rolando
 *   só dentro da própria caixa se precisar — a página não balança.
 *
 * Nunca quebra letra por letra: nada de break-all nem
 * overflow-wrap:anywhere nas células.
 */
export type LinhaTabelaLaboratorio = {
  chave: string;
  celulas: ReactNode[];
  onClick?: () => void;
};

function textoDaCelula(celula: ReactNode): string {
  return typeof celula === 'string' || typeof celula === 'number'
    ? String(celula)
    : '';
}

export function TabelaLaboratorio({
  cabecalho,
  linhas,
  larguraMinima = 560,
  cartoesNoCelular,
  primeiraColunaDestaque = true,
  densidade = 'normal',
  cabecalhoFundo = false,
}: {
  cabecalho: string[];
  linhas: LinhaTabelaLaboratorio[];
  /** Largura mínima da tabela em tela larga (sm+). */
  larguraMinima?: 560 | 640 | 720;
  /** Força cartões no celular mesmo com poucas colunas. */
  cartoesNoCelular?: boolean;
  primeiraColunaDestaque?: boolean;
  densidade?: 'normal' | 'confortavel';
  cabecalhoFundo?: boolean;
}) {
  const conteudoLargo = linhas.some((linha) => {
    const textos = linha.celulas.map(textoDaCelula);
    return (
      textos.some((texto) => texto.length > 90) ||
      textos.join(' ').length > 190
    );
  });
  const usarCartoes =
    cartoesNoCelular ?? (cabecalho.length >= 4 || conteudoLargo);

  const padCelula = densidade === 'confortavel' ? 'py-3 px-4' : 'p-2';
  const classeLarguraMinima =
    larguraMinima === 720
      ? 'sm:min-w-[720px]'
      : larguraMinima === 640
        ? 'sm:min-w-[640px]'
        : 'sm:min-w-[560px]';

  const tabela = (
    <div
      className={`max-w-full overflow-x-auto overscroll-x-contain ${
        usarCartoes ? 'hidden sm:block' : ''
      }`}
    >
      <table
        className={`w-full text-left border-collapse text-sm ${classeLarguraMinima}`}
      >
        <thead>
          <tr
            className={`border-b border-[var(--dalet-border)] text-xs text-[var(--dalet-ink-muted)] ${
              cabecalhoFundo ? 'bg-[var(--dalet-ivory)]/60' : ''
            }`}
          >
            {cabecalho.map((coluna, indice) => (
              <th
                key={`${coluna}-${indice}`}
                className={`${padCelula} font-semibold [overflow-wrap:normal] [word-break:normal]`}
              >
                {coluna}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {linhas.map((linha) => (
            <tr
              key={linha.chave}
              onClick={linha.onClick}
              className={`border-b border-[var(--dalet-border)] align-top ${
                linha.onClick
                  ? 'cursor-pointer hover:bg-[var(--dalet-ivory)]/65 transition-colors'
                  : ''
              }`}
            >
              {linha.celulas.map((celula, indice) => (
                <td
                  key={indice}
                  className={`${padCelula} [overflow-wrap:normal] [word-break:normal] ${
                    indice === 0 && primeiraColunaDestaque
                      ? 'font-semibold'
                      : ''
                  }`}
                >
                  {celula}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );

  if (!usarCartoes) {
    return tabela;
  }

  return (
    <>
      {/* Celular: cartões empilhados, leitura horizontal */}
      <div className="space-y-3 sm:hidden">
        {linhas.map((linha) => (
          <article
            key={linha.chave}
            onClick={linha.onClick}
            onKeyDown={
              linha.onClick
                ? (evento) => {
                    if (evento.key === 'Enter' || evento.key === ' ') {
                      evento.preventDefault();
                      linha.onClick?.();
                    }
                  }
                : undefined
            }
            role={linha.onClick ? 'button' : undefined}
            tabIndex={linha.onClick ? 0 : undefined}
            className={`min-w-0 max-w-full rounded-lg border border-[var(--dalet-border)] bg-[var(--dalet-ivory)]/40 p-3 ${
              linha.onClick ? 'cursor-pointer' : ''
            }`}
          >
            <dl className="space-y-2">
              {linha.celulas.map((celula, indice) => {
                const rotulo = cabecalho[indice]?.trim() || 'Item';
                return (
                  <div
                    key={indice}
                    className="grid grid-cols-[7rem_minmax(0,1fr)] items-baseline gap-x-3"
                  >
                    <dt className="text-xs font-semibold text-[var(--dalet-ink-muted)] [overflow-wrap:normal] [word-break:normal]">
                      {rotulo}
                    </dt>
                    <dd
                      className={`min-w-0 text-sm leading-relaxed text-[var(--dalet-ink)] [overflow-wrap:normal] [word-break:normal] ${
                        indice === 0 && primeiraColunaDestaque
                          ? 'font-semibold'
                          : ''
                      }`}
                    >
                      {celula}
                    </dd>
                  </div>
                );
              })}
            </dl>
          </article>
        ))}
      </div>
      {tabela}
    </>
  );
}
