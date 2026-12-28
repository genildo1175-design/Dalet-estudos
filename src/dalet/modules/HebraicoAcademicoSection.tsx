import { useState } from 'react';
import { falarPronuncia } from '../components/pronuncia';
import {
  BIBLIOGRAFIA_HEBRAICO,
  EXERCICIOS_HEBRAICO,
  LEITURA_GENESIS_1,
  ROTULO_SELO,
  SECOES_HEBRAICO,
} from '../data/hebraicoAcademico';

/**
 * Enciclopédia de Idiomas — Lote 2: Hebraico Acadêmico.
 * Formação acadêmica dentro do Laboratório, sem duplicar os cartões
 * introdutórios nem o Strong/interlinear: liga para eles. Só Modo
 * Estudo (o módulo inteiro é). Nenhuma imagem neste lote.
 */
export function HebraicoAcademicoSection({
  onAbrirStrong,
}: {
  onAbrirStrong: () => void;
}) {
  const [respostas, setRespostas] = useState<Record<number, number>>({});

  return (
    <div className="min-w-0 max-w-full space-y-8 overflow-x-clip">
      <section className="space-y-3">
        <h3 className="font-dalet-display text-2xl font-semibold text-[var(--dalet-olive-950)]">
          Hebraico acadêmico: formação completa
        </h3>
        <p className="text-sm leading-relaxed text-[var(--dalet-ink)] text-justify max-w-3xl">
          Esta área é o curso acadêmico do hebraico bíblico: fonologia,
          morfologia nominal, sistema verbal inteiro, sintaxe, exercícios
          e leitura guiada. Os cartões de letras, vogais e raízes ficam na
          área Hebraico Bíblico deste Laboratório; o significado e as
          ocorrências de cada palavra ficam no{' '}
          <button
            type="button"
            onClick={onAbrirStrong}
            className="underline font-semibold cursor-pointer text-[var(--dalet-olive-900)]"
          >
            Dicionário Strong
          </button>{' '}
          e no interlinear do Leitor — aqui não se duplicam. Toque no
          alto-falante para ouvir as palavras na voz do aparelho; a voz
          hebraica varia por aparelho e sistema, e onde não há voz
          hebraica instalada o aparelho pode ler com outra voz.
        </p>
      </section>

      {SECOES_HEBRAICO.map((secao) => (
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
                  <div className="max-w-full overflow-x-auto overscroll-x-contain">
                    <table className="w-full text-left border-collapse text-sm [overflow-wrap:anywhere] sm:min-w-[560px]">
                      <thead>
                        <tr className="border-b border-[var(--dalet-border)] text-xs text-[var(--dalet-ink-muted)]">
                          {bloco.tabela.cabecalho.map((coluna) => (
                            <th key={coluna} className="p-2 font-semibold">
                              {coluna}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {bloco.tabela.linhas.map((linha) => (
                          <tr
                            key={linha.join('|')}
                            className="border-b border-[var(--dalet-border)] align-top"
                          >
                            {linha.map((celula, indice) => (
                              <td
                                key={indice}
                                className={
                                  indice === 0
                                    ? 'p-2 font-semibold break-words'
                                    : 'p-2'
                                }
                              >
                                {celula}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
                {bloco.ouvir && (
                  <div className="flex flex-wrap gap-2">
                    {bloco.ouvir.map((palavra) => (
                      <button
                        key={palavra.hebraico}
                        type="button"
                        aria-label={`Ouvir ${palavra.transliteracao}, ${palavra.significado}`}
                        onClick={() => falarPronuncia(palavra.hebraico, 'he-IL')}
                        className="rounded-md border border-[var(--dalet-border)] px-3 py-2 text-sm cursor-pointer hover:border-[var(--dalet-olive-700)] text-left"
                      >
                        <span dir="rtl" lang="he" className="text-base font-semibold">
                          {palavra.hebraico}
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
        id="laboratorio-hebac-leitura"
        className="scroll-mt-24 space-y-4"
        aria-labelledby="hebac-leitura-heading"
      >
        <div className="pb-2 border-b border-[var(--dalet-border)]">
          <h3
            id="hebac-leitura-heading"
            className="font-dalet-display text-2xl font-semibold text-[var(--dalet-olive-950)]"
          >
            Leitura guiada: Gênesis 1.1 e 1.3
          </h3>
          <p className="text-sm text-[var(--dalet-ink-muted)] max-w-3xl">
            Palavra por palavra, com análise morfológica e o número Strong
            para conferir significado e ocorrências no Dicionário Strong —
            sem duplicar o verbete aqui. Para o texto inteiro com
            interlinear, abra Gênesis 1 no Leitor.
          </p>
        </div>
        {LEITURA_GENESIS_1.map((versiculo) => (
          <article
            key={versiculo.referencia}
            className="min-w-0 max-w-full rounded-lg bg-[var(--dalet-surface)] border border-[var(--dalet-border)] p-4 sm:p-5 space-y-3"
          >
            <h4 className="font-dalet-display text-lg font-semibold text-[var(--dalet-olive-950)]">
              {versiculo.referencia}
            </h4>
            <div className="max-w-full overflow-x-auto overscroll-x-contain">
              <table className="w-full text-left border-collapse text-sm [overflow-wrap:anywhere] sm:min-w-[640px]">
                <thead>
                  <tr className="border-b border-[var(--dalet-border)] text-xs text-[var(--dalet-ink-muted)]">
                    <th className="p-2 font-semibold">Palavra</th>
                    <th className="p-2 font-semibold">Leitura</th>
                    <th className="p-2 font-semibold">Análise</th>
                    <th className="p-2 font-semibold">Significado</th>
                    <th className="p-2 font-semibold">Strong</th>
                    <th className="p-2 font-semibold">Ouvir</th>
                  </tr>
                </thead>
                <tbody>
                  {versiculo.palavras.map((palavra) => (
                    <tr
                      key={palavra.hebraico + palavra.transliteracao}
                      className="border-b border-[var(--dalet-border)] align-top"
                    >
                      <td className="p-2 break-words">
                        <span dir="rtl" lang="he" className="text-lg font-semibold">
                          {palavra.hebraico}
                        </span>
                      </td>
                      <td className="p-2">{palavra.transliteracao}</td>
                      <td className="p-2">{palavra.analise}</td>
                      <td className="p-2">{palavra.significado}</td>
                      <td className="p-2 break-words">{palavra.strong}</td>
                      <td className="p-2">
                        <button
                          type="button"
                          aria-label={`Ouvir ${palavra.transliteracao}`}
                          onClick={() =>
                            falarPronuncia(palavra.hebraico, 'he-IL')
                          }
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
          </article>
        ))}
      </section>

      <section
        id="laboratorio-hebac-exercicios"
        className="scroll-mt-24 space-y-4"
        aria-labelledby="hebac-exercicios-heading"
      >
        <div className="pb-2 border-b border-[var(--dalet-border)]">
          <h3
            id="hebac-exercicios-heading"
            className="font-dalet-display text-2xl font-semibold text-[var(--dalet-olive-950)]"
          >
            Exercícios
          </h3>
          <p className="text-sm text-[var(--dalet-ink-muted)] max-w-3xl">
            Toque numa resposta para conferir na hora, com a explicação.
          </p>
        </div>
        <div className="space-y-4">
          {EXERCICIOS_HEBRAICO.map((exercicio, indice) => {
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
        id="laboratorio-hebac-bibliografia"
        className="scroll-mt-24 space-y-3"
        aria-labelledby="hebac-bibliografia-heading"
      >
        <h3
          id="hebac-bibliografia-heading"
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
          {BIBLIOGRAFIA_HEBRAICO.map((fonte) => (
            <li key={fonte}>{fonte}</li>
          ))}
        </ul>
      </section>
    </div>
  );
}
