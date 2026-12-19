/**
 * Classificação da evidência do DALET | OS TEMPOS DE DEUS
 * (regra editorial de Genildo, 19 dez 2026): toda conexão
 * entre textos bíblicos recebe um nível, visível no selo ao
 * lado da afirmação. Hipótese nunca aparece como fato, e
 * semelhança de símbolos não vira prova de cumprimento.
 */

export type NivelEvidencia = 1 | 2 | 3 | 4 | 5;

export interface DescricaoEvidencia {
  nivel: NivelEvidencia;
  titulo: string;
  descricao: string;
}

export const NIVEIS_EVIDENCIA: DescricaoEvidencia[] = [
  {
    nivel: 1,
    titulo: 'Declaração explícita',
    descricao: 'O próprio texto bíblico afirma a relação.',
  },
  {
    nivel: 2,
    titulo: 'Citação ou alusão identificável',
    descricao:
      'Um texto utiliza linguagem ou imagens de outro texto, de modo reconhecível.',
  },
  {
    nivel: 3,
    titulo: 'Correspondência tipológica',
    descricao:
      'Relação teológica fundamentada entre acontecimentos, instituições ou personagens.',
  },
  {
    nivel: 4,
    titulo: 'Interpretação acadêmica ou teológica',
    descricao:
      'Proposta explicativa defendida por determinada tradição ou pesquisador, declarada como tal.',
  },
  {
    nivel: 5,
    titulo: 'Hipótese investigativa',
    descricao:
      'Possibilidade ainda sem evidência suficiente para ser afirmada.',
  },
];

export function SeloEvidencia({ nivel }: { nivel: NivelEvidencia }) {
  const item = NIVEIS_EVIDENCIA[nivel - 1];
  return (
    <span
      title={`${item.titulo} — ${item.descricao}`}
      className="inline-flex items-center gap-1.5 rounded-full border border-[#C69B3A]/60 bg-[#FFF3D6] px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.08em] text-[#8A6D2F] dark:bg-[#2A2110] dark:text-[#DFB85C]"
    >
      <span aria-hidden="true" className="flex gap-[2px]">
        {NIVEIS_EVIDENCIA.map((passo) => (
          <span
            key={passo.nivel}
            className={`h-1.5 w-1.5 rounded-full ${
              passo.nivel <= nivel
                ? 'bg-[#A6843E] dark:bg-[#DFB85C]'
                : 'bg-[#D8D3C4] dark:bg-[#4A3F28]'
            }`}
          />
        ))}
      </span>
      Evidência {nivel} · {item.titulo}
    </span>
  );
}

/**
 * Legenda dos cinco níveis, para o leitor saber o que cada
 * selo quer dizer antes de encontrar as conexões nos artigos.
 */
export function LegendaEvidencia() {
  return (
    <section
      id="tempos-evidencia"
      aria-labelledby="tempos-evidencia-heading"
      className="scroll-mt-20 rounded-2xl border border-[#3A2E18] bg-[#14100A] p-5 sm:p-6"
    >
      <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#DFB85C]">
        Método da revista
      </p>
      <h3
        id="tempos-evidencia-heading"
        className="mt-1 font-serif text-[24px] font-semibold leading-tight text-[#F5EBD0] sm:text-[28px]"
      >
        Como esta revista classifica a evidência
      </h3>
      <p className="mt-2 max-w-3xl text-sm leading-relaxed text-[#C9B98F]">
        Cada conexão entre textos bíblicos recebe um nível, mostrado no selo
        ao lado da afirmação. Uma hipótese nunca é apresentada como fato, e
        semelhança de símbolos não é tratada como prova de cumprimento
        profético.
      </p>
      <ol className="mt-4 space-y-3">
        {NIVEIS_EVIDENCIA.map((item) => (
          <li
            key={item.nivel}
            className="flex flex-col gap-1.5 border-t border-white/10 pt-3 sm:flex-row sm:items-center sm:gap-4"
          >
            <SeloEvidencia nivel={item.nivel} />
            <p className="text-sm leading-relaxed text-[#E8DFC8]">
              {item.descricao}
            </p>
          </li>
        ))}
      </ol>
    </section>
  );
}
