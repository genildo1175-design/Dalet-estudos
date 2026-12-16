import {
  BIBLIOTECA_COLECOES,
  type BibliotecaColecaoId,
} from './bibliotecaTipos';

/**
 * Banner hero da Biblioteca (16 dez 2026, pedido de Genildo a partir
 * de print como referência de arranjo apenas): estante desenhada no
 * próprio Dalet, sem imagem externa nem binário. Cada prateleira
 * real vira um livro de lombada colorida com o nome escrito na
 * lombada, clicável para o mesmo destino de antes (abrir a coleção).
 */

/** Lombada de cada prateleira: cor, altura relativa e filete. */
const LOMBADAS: Array<{ fundo: string; titulo: string; detalhe: string; altura: string }> = [
  { fundo: 'linear-gradient(90deg, #6e1f24, #9c2b31 45%, #7a2229)', titulo: '#f7e8d5', detalhe: '#d8b26a', altura: '100%' },
  { fundo: 'linear-gradient(90deg, #7a5a17, #b08a2e 45%, #8a671d)', titulo: '#fdf3d8', detalhe: '#f0d48a', altura: '92%' },
  { fundo: 'linear-gradient(90deg, #8a6d1f, #c2a14a 45%, #9c7d2c)', titulo: '#fff8e2', detalhe: '#7a5a17', altura: '95%' },
  { fundo: 'linear-gradient(90deg, #463257, #65497e 45%, #503a63)', titulo: '#f2e9fa', detalhe: '#cdb3e6', altura: '90%' },
  { fundo: 'linear-gradient(90deg, #1f4a44, #2e6b62 45%, #26564f)', titulo: '#e6f4ef', detalhe: '#d8b26a', altura: '96%' },
  { fundo: 'linear-gradient(90deg, #5d2a2e, #84383e 45%, #6b3036)', titulo: '#f9ead9', detalhe: '#e0c078', altura: '93%' },
];

interface BibliotecaHeroProps {
  /** Quantidade real de leituras por coleção. */
  contagens: Partial<Record<BibliotecaColecaoId, number>>;
  onAbrirColecao: (colecaoId: BibliotecaColecaoId) => void;
}

export function BibliotecaHero({ contagens, onAbrirColecao }: BibliotecaHeroProps) {
  const total = BIBLIOTECA_COLECOES.reduce(
    (soma, colecao) => soma + (contagens[colecao.id] ?? 0),
    0,
  );
  return (
    <section
      aria-label="Prateleiras da Biblioteca"
      className="relative overflow-hidden rounded-2xl shadow-md ring-1 ring-black/25"
      style={{
        background:
          'radial-gradient(120% 90% at 50% 0%, #2c3a26 0%, #1a2417 55%, #121a10 100%)',
      }}
    >
      <div className="relative space-y-5 p-4 pt-6 sm:p-6 sm:pt-8">
        <div className="max-w-xl space-y-1.5 text-white">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#E4C77B]">
            Sua estante · {total} {total === 1 ? 'leitura' : 'leituras'}
          </p>
          <h3 className="font-dalet-display text-3xl font-semibold leading-tight sm:text-4xl">
            Escolha um livro e comece a ler
          </h3>
          <p className="text-[15px] leading-relaxed text-white/85">
            Toque numa lombada para abrir a prateleira.
          </p>
        </div>

        <div>
          <div className="flex h-56 items-end gap-1.5 px-0.5 sm:h-72 sm:gap-2.5 sm:px-2">
            {BIBLIOTECA_COLECOES.map((colecao, indice) => {
              const lombada = LOMBADAS[indice % LOMBADAS.length];
              const leituras = contagens[colecao.id] ?? 0;
              return (
                <button
                  key={colecao.id}
                  type="button"
                  onClick={() => onAbrirColecao(colecao.id)}
                  aria-label={`Abrir a prateleira ${colecao.titulo}, ${leituras} ${leituras === 1 ? 'leitura' : 'leituras'}`}
                  className="group relative block min-w-0 flex-1 cursor-pointer rounded-t-[4px] shadow-[inset_0_0_0_1px_rgba(0,0,0,0.35),0_8px_14px_rgba(0,0,0,0.4)] transition-transform duration-150 motion-safe:hover:-translate-y-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E4C77B]"
                  style={{ background: lombada.fundo, height: lombada.altura }}
                >
                  {/* Brilho e sombra das bordas da lombada */}
                  <span
                    aria-hidden="true"
                    className="absolute inset-y-0 left-0 w-[18%]"
                    style={{
                      background:
                        'linear-gradient(90deg, rgba(255,255,255,0.22), rgba(255,255,255,0))',
                    }}
                  />
                  <span
                    aria-hidden="true"
                    className="absolute inset-y-0 right-0 w-[22%]"
                    style={{
                      background:
                        'linear-gradient(270deg, rgba(0,0,0,0.38), rgba(0,0,0,0))',
                    }}
                  />
                  {/* Filetes dourados no topo e no pé */}
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-2 top-3 space-y-1"
                  >
                    <span className="block border-t" style={{ borderColor: lombada.detalhe }} />
                    <span className="block border-t" style={{ borderColor: lombada.detalhe }} />
                  </span>
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-2 bottom-3 space-y-1"
                  >
                    <span className="block border-t" style={{ borderColor: lombada.detalhe }} />
                    <span className="block border-t" style={{ borderColor: lombada.detalhe }} />
                  </span>
                  {/* Nome da prateleira escrito na lombada, de baixo para cima */}
                  <span className="absolute inset-0 flex items-center justify-center px-0.5 py-9">
                    <span
                      className="font-dalet-display block max-h-full overflow-hidden text-center text-[13px] font-semibold uppercase leading-none tracking-[0.08em] [writing-mode:vertical-rl] [transform:rotate(180deg)] sm:text-[15px]"
                      style={{ color: lombada.titulo }}
                    >
                      {colecao.titulo}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
          {/* Tábua da estante sob os livros */}
          <div
            aria-hidden="true"
            className="h-3 rounded-sm shadow-[0_8px_12px_rgba(0,0,0,0.55)]"
            style={{
              background:
                'linear-gradient(180deg, #8a683c 0%, #5f4525 45%, #3c2a15 100%)',
            }}
          />
          <p className="pt-3 text-center text-[12px] leading-relaxed text-white/70">
            {BIBLIOTECA_COLECOES.map(
              (colecao) =>
                `${colecao.titulo}: ${contagens[colecao.id] ?? 0}`,
            ).join(' · ')}
          </p>
        </div>
      </div>
    </section>
  );
}
