import { falarPronuncia } from '../components/pronuncia';
import {
  BIBLIOGRAFIA_ESCRITA,
  ETAPAS_ESCRITA,
  LETRAS_PICTOGRAFICAS,
  ROTULO_EVIDENCIA,
} from '../data/historiaEscrita';

/**
 * Enciclopédia de Idiomas — Lote 1: história da escrita e pictográfico.
 * Liga com os cartões de alfabeto e com o Dicionário Strong sem
 * duplicar o conteúdo deles. Só Modo Estudo (o módulo inteiro é).
 */
export function HistoriaEscritaSection({
  onAbrirStrong,
}: {
  onAbrirStrong: () => void;
}) {
  return (
    <div className="min-w-0 max-w-full space-y-8 overflow-x-clip">
      <section
        id="laboratorio-escrita-historia"
        className="scroll-mt-24 space-y-4"
        aria-labelledby="escrita-historia-heading"
      >
        <div className="pb-2 border-b border-[var(--dalet-border)]">
          <h3
            id="escrita-historia-heading"
            className="font-dalet-display text-2xl font-semibold text-[var(--dalet-olive-950)]"
          >
            História da escrita: do desenho ao alfabeto
          </h3>
          <p className="text-sm text-[var(--dalet-ink-muted)] max-w-3xl">
            O alfabeto hebraico e o grego nasceram do mesmo tronco: sinais
            desenhados que passaram a valer pelo som inicial do nome do
            objeto. Cada etapa abaixo traz selo de evidência — fato
            estabelecido ou hipótese declarada — e as datas antigas são
            estimativas, não certezas.
          </p>
        </div>
        <div className="space-y-4">
          {ETAPAS_ESCRITA.map((etapa) => (
            <article
              key={etapa.id}
              className="rounded-lg bg-[var(--dalet-surface)] border border-[var(--dalet-border)] p-4 sm:p-5 space-y-2"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h4 className="font-dalet-display text-lg font-semibold text-[var(--dalet-olive-950)]">
                  {etapa.titulo}
                </h4>
                <span className="font-dalet-mono text-xs text-[var(--dalet-gold-700)]">
                  {etapa.periodo}
                </span>
              </div>
              <p className="text-sm leading-relaxed text-[var(--dalet-ink)] text-justify">
                {etapa.texto}
              </p>
              <p className="text-xs text-[var(--dalet-ink-subtle)]">
                Selo: {ROTULO_EVIDENCIA[etapa.evidencia]}
              </p>
            </article>
          ))}
        </div>
      </section>

      <section
        id="laboratorio-escrita-pictografico"
        className="scroll-mt-24 space-y-4"
        aria-labelledby="escrita-pictografico-heading"
      >
        <div className="pb-2 border-b border-[var(--dalet-border)]">
          <h3
            id="escrita-pictografico-heading"
            className="font-dalet-display text-2xl font-semibold text-[var(--dalet-olive-950)]"
          >
            Pictográfico: as 22 letras e seus desenhos
          </h3>
          <p className="text-sm text-[var(--dalet-ink-muted)] max-w-3xl">
            Para cada letra: o desenho original, o significado do nome, a
            forma fenícia e a herdeira grega. Onde o desenho é debatido, o
            selo declara hipótese. Os cartões completos de cada letra, com
            valor numérico e notas, ficam nas áreas Hebraico e Grego deste
            Laboratório — aqui não se duplicam. Toque no alto-falante para
            ouvir o nome da letra na voz do aparelho; a voz varia por
            aparelho e sistema.
          </p>
        </div>
        <div className="rounded-lg bg-[var(--dalet-surface)] border border-[var(--dalet-border)] max-w-full overflow-x-auto overscroll-x-contain">
          <table className="w-full text-left border-collapse text-sm [overflow-wrap:anywhere] sm:min-w-[720px]">
            <thead>
              <tr className="border-b border-[var(--dalet-border)] text-xs text-[var(--dalet-ink-muted)]">
                <th className="p-3 font-semibold">Letra</th>
                <th className="p-3 font-semibold">Desenho original</th>
                <th className="p-3 font-semibold">Nome significa</th>
                <th className="p-3 font-semibold">Fenício</th>
                <th className="p-3 font-semibold">Herdeira grega</th>
                <th className="p-3 font-semibold">Selo</th>
                <th className="p-3 font-semibold">Ouvir</th>
              </tr>
            </thead>
            <tbody>
              {LETRAS_PICTOGRAFICAS.map((letra) => (
                <tr
                  key={letra.nome}
                  className="border-b border-[var(--dalet-border)] align-top"
                >
                  <td className="p-3 break-words">
                    <span dir="rtl" lang="he" className="text-xl font-semibold text-[var(--dalet-olive-950)]">
                      {letra.hebraico}
                    </span>{' '}
                    <span className="font-semibold">{letra.nome}</span>
                  </td>
                  <td className="p-3">
                    {letra.desenho}
                    <span className="block text-xs text-[var(--dalet-ink-muted)] mt-1">
                      {letra.nota}
                    </span>
                  </td>
                  <td className="p-3">{letra.significadoNome}</td>
                  <td className="p-3 text-xl">{letra.fenicio}</td>
                  <td className="p-3 break-words">{letra.grego}</td>
                  <td className="p-3 text-xs break-words">
                    {ROTULO_EVIDENCIA[letra.evidencia]}
                  </td>
                  <td className="p-3">
                    <button
                      type="button"
                      aria-label={`Ouvir o nome da letra ${letra.nome}`}
                      onClick={() => falarPronuncia(letra.nome, 'pt-BR')}
                      className="rounded-md border border-[var(--dalet-border)] px-2 py-1 text-xs cursor-pointer hover:border-[var(--dalet-olive-700)]"
                    >
                      🔊
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-sm text-[var(--dalet-ink-muted)]">
          Para o significado e as ocorrências de palavras formadas com
          estas letras, consulte o{' '}
          <button
            type="button"
            onClick={onAbrirStrong}
            className="underline font-semibold cursor-pointer text-[var(--dalet-olive-900)]"
          >
            Dicionário Strong
          </button>
          .
        </p>
      </section>

      <section
        id="laboratorio-escrita-bibliografia"
        className="scroll-mt-24 space-y-3"
        aria-labelledby="escrita-bibliografia-heading"
      >
        <h3
          id="escrita-bibliografia-heading"
          className="font-dalet-display text-2xl font-semibold text-[var(--dalet-olive-950)]"
        >
          Fontes e método
        </h3>
        <p className="text-sm text-[var(--dalet-ink-muted)] max-w-3xl">
          Texto editorial próprio a partir de fatos estabelecidos e de
          obras em domínio público. Nenhum conteúdo copiado de obras
          protegidas. Fato, hipótese e tradição são distinguidos pelo
          selo em cada etapa e letra.
        </p>
        <ul className="list-disc pl-5 space-y-1 text-sm text-[var(--dalet-ink)]">
          {BIBLIOGRAFIA_ESCRITA.map((fonte) => (
            <li key={fonte}>{fonte}</li>
          ))}
        </ul>
      </section>
    </div>
  );
}
