import { useState } from 'react';
import { falarPronuncia } from '../components/pronuncia';
import { TabelaLaboratorio } from '../ui/TabelaLaboratorio';
import { ROTULO_SELO } from '../data/hebraicoAcademico';
import type {
  ExercicioEnciclopedia,
  LeituraGuiada,
  SecaoEnciclopedia,
} from '../data/enciclopediaIdiomas';

/**
 * Renderizador comum das abas acadêmicas dos lotes 4 e 5 da
 * Enciclopédia de Idiomas. Mesmo padrão visual dos lotes 2 e 3,
 * sem duplicar a estrutura: muda o conteúdo, a direção do texto
 * e a voz de pronúncia declarada.
 */
export function EnciclopediaIdiomasSection({
  prefixo,
  titulo,
  introducao,
  secoes,
  leituraTitulo,
  leituraChamada,
  leitura,
  exercicios,
  bibliografia,
  idiomaVoz,
  langTexto,
  rtl,
  onAbrirStrong,
}: {
  prefixo: string;
  titulo: string;
  introducao: string;
  secoes: SecaoEnciclopedia[];
  leituraTitulo: string;
  leituraChamada: string;
  leitura: LeituraGuiada[];
  exercicios: ExercicioEnciclopedia[];
  bibliografia: string[];
  idiomaVoz: 'he-IL' | 'it-IT';
  langTexto: string;
  rtl?: boolean;
  onAbrirStrong: () => void;
}) {
  const [respostas, setRespostas] = useState<Record<number, number>>({});

  return (
    <div className="min-w-0 max-w-full space-y-8 overflow-x-clip">
      <section className="space-y-3">
        <h3 className="font-dalet-display text-2xl font-semibold text-[var(--dalet-olive-950)]">
          {titulo}
        </h3>
        <p className="text-sm leading-relaxed text-[var(--dalet-ink)] text-justify max-w-3xl">
          {introducao}{' '}
          <button
            type="button"
            onClick={onAbrirStrong}
            className="underline font-semibold cursor-pointer text-[var(--dalet-olive-900)]"
          >
            Dicionário Strong
          </button>{' '}
          e no interlinear do Leitor — aqui não se duplicam.
        </p>
      </section>

      {secoes.map((secao) => (
        <section
          key={secao.id}
          id={secao.id}
          className="scroll-mt-24 space-y-4"
          aria-labelledby={`${secao.id}-heading`}
        >
          <div className="pb-2 border-b border-[var(--dalet-border)]">
            <h3
              id={`${secao.id}-heading`}
              className="font-dalet-display text-2xl font-semibold text-[var(--dalet-olive-950)]"
            >
              {secao.titulo}
            </h3>
            <p className="text-sm text-[var(--dalet-ink-muted)] max-w-3xl">
              {secao.chamada}
            </p>
          </div>
          <div className="space-y-4">
            {secao.blocos.map((bloco) => (
              <article
                key={bloco.titulo}
                className="min-w-0 max-w-full rounded-lg bg-[var(--dalet-surface)] border border-[var(--dalet-border)] p-4 sm:p-5 space-y-3"
              >
                <h4 className="font-dalet-display text-lg font-semibold text-[var(--dalet-olive-950)]">
                  {bloco.titulo}
                </h4>
                <p className="text-sm leading-relaxed text-[var(--dalet-ink)] text-justify">
                  {bloco.texto}
                </p>
                {bloco.tabela && (
                  <TabelaLaboratorio
                    cabecalho={bloco.tabela.cabecalho}
                    linhas={bloco.tabela.linhas.map((linha) => ({
                      chave: linha.join('|'),
                      celulas: linha,
                    }))}
                  />
                )}
                {bloco.ouvir && (
                  <div className="flex flex-wrap gap-2">
                    {bloco.ouvir.map((palavra) => (
                      <button
                        key={palavra.texto + palavra.transliteracao}
                        type="button"
                        aria-label={`Ouvir ${palavra.transliteracao}, ${palavra.significado}`}
                        onClick={() => falarPronuncia(palavra.texto, idiomaVoz)}
                        className="rounded-md border border-[var(--dalet-border)] px-3 py-2 text-sm cursor-pointer hover:border-[var(--dalet-olive-700)] text-left"
                      >
                        <span
                          lang={langTexto}
                          dir={rtl ? 'rtl' : undefined}
                          className="text-base font-semibold"
                        >
                          {palavra.texto}
                        </span>{' '}
                        🔊{' '}
                        <span className="text-xs text-[var(--dalet-ink-muted)]">
                          {palavra.transliteracao} · {palavra.significado}
                        </span>
                      </button>
                    ))}
                  </div>
                )}
                {bloco.selo && (
                  <p className="text-xs text-[var(--dalet-ink-subtle)]">
                    Selo: {ROTULO_SELO[bloco.selo]}
                  </p>
                )}
              </article>
            ))}
          </div>
        </section>
      ))}

      <section
        id={`laboratorio-${prefixo}-leitura`}
        className="scroll-mt-24 space-y-4"
        aria-labelledby={`${prefixo}-leitura-heading`}
      >
        <div className="pb-2 border-b border-[var(--dalet-border)]">
          <h3
            id={`${prefixo}-leitura-heading`}
            className="font-dalet-display text-2xl font-semibold text-[var(--dalet-olive-950)]"
          >
            {leituraTitulo}
          </h3>
          <p className="text-sm text-[var(--dalet-ink-muted)] max-w-3xl">
            {leituraChamada}
          </p>
        </div>
        {leitura.map((versiculo) => (
          <article
            key={versiculo.referencia}
            className="min-w-0 max-w-full rounded-lg bg-[var(--dalet-surface)] border border-[var(--dalet-border)] p-4 sm:p-5 space-y-3"
          >
            <h4 className="font-dalet-display text-lg font-semibold text-[var(--dalet-olive-950)]">
              {versiculo.referencia}
            </h4>
            <TabelaLaboratorio
              cabecalho={['Palavra', 'Leitura', 'Análise', 'Significado', 'Strong', 'Ouvir']}
              larguraMinima={640}
              cartoesNoCelular
              linhas={versiculo.palavras.map((palavra) => ({
                chave: palavra.texto + palavra.transliteracao,
                celulas: [
                  <span
                    lang={langTexto}
                    dir={rtl ? 'rtl' : undefined}
                    className="text-lg font-semibold"
                  >
                    {palavra.texto}
                  </span>,
                  palavra.transliteracao,
                  palavra.analise,
                  palavra.significado,
                  palavra.strong,
                  <button
                    type="button"
                    aria-label={`Ouvir ${palavra.transliteracao}`}
                    onClick={() => falarPronuncia(palavra.texto, idiomaVoz)}
                    className="rounded-md border border-[var(--dalet-border)] px-2 py-1 text-xs cursor-pointer hover:border-[var(--dalet-olive-700)]"
                  >
                    🔊
                  </button>,
                ],
              }))}
            />
          </article>
        ))}
      </section>

      <section
        id={`laboratorio-${prefixo}-exercicios`}
        className="scroll-mt-24 space-y-4"
        aria-labelledby={`${prefixo}-exercicios-heading`}
      >
        <div className="pb-2 border-b border-[var(--dalet-border)]">
          <h3
            id={`${prefixo}-exercicios-heading`}
            className="font-dalet-display text-2xl font-semibold text-[var(--dalet-olive-950)]"
          >
            Exercícios
          </h3>
          <p className="text-sm text-[var(--dalet-ink-muted)] max-w-3xl">
            Toque numa resposta para conferir na hora, com a explicação.
          </p>
        </div>
        <div className="space-y-4">
          {exercicios.map((exercicio, indice) => {
            const escolhida = respostas[indice];
            return (
              <article
                key={exercicio.pergunta}
                className="min-w-0 max-w-full rounded-lg bg-[var(--dalet-surface)] border border-[var(--dalet-border)] p-4 sm:p-5 space-y-3"
              >
                <p className="text-sm font-semibold text-[var(--dalet-ink)]">
                  {indice + 1}. {exercicio.pergunta}
                </p>
                <div className="flex flex-col gap-2">
                  {exercicio.opcoes.map((opcao, opcaoIndice) => {
                    const respondida = escolhida !== undefined;
                    const certa = opcaoIndice === exercicio.resposta;
                    return (
                      <button
                        key={opcao}
                        type="button"
                        onClick={() =>
                          setRespostas((atual) => ({
                            ...atual,
                            [indice]: opcaoIndice,
                          }))
                        }
                        className={`rounded-md border px-3 py-2 text-sm text-left cursor-pointer ${
                          respondida && certa
                            ? 'border-[var(--dalet-olive-700)] bg-[var(--dalet-ivory)] font-semibold'
                            : respondida && escolhida === opcaoIndice
                              ? 'border-red-400'
                              : 'border-[var(--dalet-border)] hover:border-[var(--dalet-olive-700)]'
                        }`}
                      >
                        {opcao}
                        {respondida && certa ? ' ✓' : ''}
                      </button>
                    );
                  })}
                </div>
                {escolhida !== undefined && (
                  <p className="text-sm leading-relaxed text-[var(--dalet-ink)] text-justify">
                    {escolhida === exercicio.resposta
                      ? 'Certo. '
                      : 'Não é essa. '}
                    {exercicio.explicacao}
                  </p>
                )}
              </article>
            );
          })}
        </div>
      </section>

      <section
        id={`laboratorio-${prefixo}-bibliografia`}
        className="scroll-mt-24 space-y-3"
        aria-labelledby={`${prefixo}-bibliografia-heading`}
      >
        <h3
          id={`${prefixo}-bibliografia-heading`}
          className="font-dalet-display text-2xl font-semibold text-[var(--dalet-olive-950)]"
        >
          Fontes e método
        </h3>
        <p className="text-sm text-[var(--dalet-ink-muted)] max-w-3xl">
          Texto editorial próprio a partir de fatos gramaticais
          estabelecidos e de obras em domínio público. Nenhum conteúdo
          copiado de obras protegidas. Fato e hipótese são distinguidos
          pelo selo em cada bloco.
        </p>
        <ul className="list-disc pl-5 space-y-1 text-sm text-[var(--dalet-ink)]">
          {bibliografia.map((fonte) => (
            <li key={fonte}>{fonte}</li>
          ))}
        </ul>
      </section>
    </div>
  );
}
