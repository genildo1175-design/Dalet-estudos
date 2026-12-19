/**
 * DALET | GENEALOGIAS — números cronológicos estruturados por
 * tradição textual (lotes 2–3, 19 dez 2026). Fonte única dos
 * números de Gênesis 5 e 11 para a tabela, a calculadora e o
 * laboratório das tradições: Massorético, Samaritano e
 * Septuaginta em conjuntos separados, nunca misturados nem
 * somados entre tradições. Sem tocar no core.
 */

export type Tradicao = 'massoretico' | 'samaritano' | 'septuaginta';

export const TRADICOES: Array<{ id: Tradicao; nome: string; nota: string }> = [
  {
    id: 'massoretico',
    nome: 'Texto Massorético',
    nota: 'O texto hebraico preservado pelos massoretas, base das traduções em português do aplicativo.',
  },
  {
    id: 'samaritano',
    nome: 'Pentateuco Samaritano',
    nota: 'A Torá preservada pela comunidade samaritana; em Gênesis 5 encurta Jarede, Matusalém e Lameque.',
  },
  {
    id: 'septuaginta',
    nome: 'Septuaginta',
    nota: 'A antiga tradução grega; em Gênesis 5 soma cem anos à idade de gerar de vários patriarcas.',
  },
];

export interface IdadesTradicao {
  /** Idade ao gerar o descendente mencionado. */
  gerar: number;
  /** Anos de vida depois de gerar o descendente mencionado. */
  depois: number;
  /** Total de anos de vida. */
  total: number;
}

export interface PatriarcaCronologia {
  nome: string;
  descendente: string;
  versiculo: number;
  idades: Partial<Record<Tradicao, IdadesTradicao>>;
  observacao?: string;
}

/** Gênesis 5, número por número, tradição por tradição. */
export const PATRIARCAS_GN5: PatriarcaCronologia[] = [
  {
    nome: 'Adão', descendente: 'Sete', versiculo: 3,
    idades: {
      massoretico: { gerar: 130, depois: 800, total: 930 },
      samaritano: { gerar: 130, depois: 800, total: 930 },
      septuaginta: { gerar: 230, depois: 700, total: 930 },
    },
    observacao: 'Teve outros filhos e filhas, sem nome na lista (Gn 5:4).',
  },
  {
    nome: 'Sete', descendente: 'Enos', versiculo: 6,
    idades: {
      massoretico: { gerar: 105, depois: 807, total: 912 },
      samaritano: { gerar: 105, depois: 807, total: 912 },
      septuaginta: { gerar: 205, depois: 707, total: 912 },
    },
  },
  {
    nome: 'Enos', descendente: 'Cainã', versiculo: 9,
    idades: {
      massoretico: { gerar: 90, depois: 815, total: 905 },
      samaritano: { gerar: 90, depois: 815, total: 905 },
      septuaginta: { gerar: 190, depois: 715, total: 905 },
    },
  },
  {
    nome: 'Cainã', descendente: 'Maalalel', versiculo: 12,
    idades: {
      massoretico: { gerar: 70, depois: 840, total: 910 },
      samaritano: { gerar: 70, depois: 840, total: 910 },
      septuaginta: { gerar: 170, depois: 740, total: 910 },
    },
  },
  {
    nome: 'Maalalel', descendente: 'Jarede', versiculo: 15,
    idades: {
      massoretico: { gerar: 65, depois: 830, total: 895 },
      samaritano: { gerar: 65, depois: 830, total: 895 },
      septuaginta: { gerar: 165, depois: 730, total: 895 },
    },
  },
  {
    nome: 'Jarede', descendente: 'Enoque', versiculo: 18,
    idades: {
      massoretico: { gerar: 162, depois: 800, total: 962 },
      samaritano: { gerar: 62, depois: 785, total: 847 },
      septuaginta: { gerar: 162, depois: 800, total: 962 },
    },
  },
  {
    nome: 'Enoque', descendente: 'Matusalém', versiculo: 21,
    idades: {
      massoretico: { gerar: 65, depois: 300, total: 365 },
      samaritano: { gerar: 65, depois: 300, total: 365 },
      septuaginta: { gerar: 165, depois: 200, total: 365 },
    },
    observacao: 'Não morre na fórmula da lista: “Deus para si o tomou” (Gn 5:24).',
  },
  {
    nome: 'Matusalém', descendente: 'Lameque', versiculo: 25,
    idades: {
      massoretico: { gerar: 187, depois: 782, total: 969 },
      samaritano: { gerar: 67, depois: 653, total: 720 },
      septuaginta: { gerar: 167, depois: 802, total: 969 },
    },
    observacao: 'Na Septuaginta há manuscritos com 187 anos ao gerar Lameque.',
  },
  {
    nome: 'Lameque', descendente: 'Noé', versiculo: 28,
    idades: {
      massoretico: { gerar: 182, depois: 595, total: 777 },
      samaritano: { gerar: 53, depois: 600, total: 653 },
      septuaginta: { gerar: 188, depois: 565, total: 753 },
    },
    observacao: 'Ao nascer Noé, Lameque fala de consolo em meio ao trabalho e à terra amaldiçoada (Gn 5:29).',
  },
  {
    nome: 'Noé', descendente: 'Sem, Cam e Jafé', versiculo: 32,
    idades: {
      massoretico: { gerar: 500, depois: 350, total: 950 },
      samaritano: { gerar: 500, depois: 350, total: 950 },
      septuaginta: { gerar: 500, depois: 350, total: 950 },
    },
    observacao: 'Os três filhos são nomeados juntos aos 500 anos (Gn 5:32); o Dilúvio vem aos 600 (Gn 7:6).',
  },
];

export interface LinhaCronologia {
  patriarca: PatriarcaCronologia;
  posicao: number;
  nascimento: number;
  fim: number;
  gerar: number;
}

export function montarCronologiaGn5(tradicao: Tradicao): {
  linhas: LinhaCronologia[];
  nascimentoNoe: number;
  anoDiluvio: number;
} {
  const linhas: LinhaCronologia[] = [];
  let acumulado = 0;
  PATRIARCAS_GN5.forEach((patriarca, indice) => {
    const idades = patriarca.idades[tradicao]!;
    linhas.push({
      patriarca,
      posicao: indice + 1,
      nascimento: acumulado,
      fim: acumulado + idades.total,
      gerar: idades.gerar,
    });
    if (indice < PATRIARCAS_GN5.length - 1) acumulado += idades.gerar;
  });
  const nascimentoNoe = linhas[linhas.length - 1].nascimento;
  return { linhas, nascimentoNoe, anoDiluvio: nascimentoNoe + 600 };
}


/** Gênesis 11, número por número, tradição por tradição.
 * Cainã II consta só na Septuaginta; nas outras tradições a
 * linha fica sem números, declarada na tela. Variantes de
 * manuscritos da Septuaginta são declaradas na observação. */
export const PATRIARCAS_GN11: PatriarcaCronologia[] = [
  {
    nome: 'Sem', descendente: 'Arfaxade', versiculo: 10,
    idades: {
      massoretico: { gerar: 100, depois: 500, total: 600 },
      samaritano: { gerar: 100, depois: 500, total: 600 },
      septuaginta: { gerar: 100, depois: 500, total: 600 },
    },
    observacao: 'Arfaxade nasce dois anos depois do Dilúvio (Gn 11:10); os três filhos de Noé são nomeados juntos aos 500 anos dele (Gn 5:32), sem dizer que nasceram no mesmo ano.',
  },
  {
    nome: 'Arfaxade', descendente: 'Salá', versiculo: 12,
    idades: {
      massoretico: { gerar: 35, depois: 403, total: 438 },
      samaritano: { gerar: 135, depois: 303, total: 438 },
      septuaginta: { gerar: 135, depois: 430, total: 565 },
    },
    observacao: 'Na Septuaginta, Arfaxade gera Cainã II e há manuscritos com 400 anos depois, total 535.',
  },
  {
    nome: 'Cainã II', descendente: 'Salá', versiculo: 12,
    idades: {
      septuaginta: { gerar: 130, depois: 330, total: 460 },
    },
    observacao: 'Consta na Septuaginta e em Lucas 3:36; não consta no Texto Massorético nem no Pentateuco Samaritano.',
  },
  {
    nome: 'Salá', descendente: 'Éber', versiculo: 14,
    idades: {
      massoretico: { gerar: 30, depois: 403, total: 433 },
      samaritano: { gerar: 130, depois: 303, total: 433 },
      septuaginta: { gerar: 130, depois: 330, total: 460 },
    },
  },
  {
    nome: 'Éber', descendente: 'Pelegue', versiculo: 16,
    idades: {
      massoretico: { gerar: 34, depois: 430, total: 464 },
      samaritano: { gerar: 134, depois: 270, total: 404 },
      septuaginta: { gerar: 134, depois: 370, total: 504 },
    },
    observacao: 'Na Septuaginta há manuscritos com 270 anos depois, total 404.',
  },
  {
    nome: 'Pelegue', descendente: 'Reú', versiculo: 18,
    idades: {
      massoretico: { gerar: 30, depois: 209, total: 239 },
      samaritano: { gerar: 130, depois: 109, total: 239 },
      septuaginta: { gerar: 130, depois: 209, total: 339 },
    },
    observacao: '“Nos seus dias se repartiu a terra” (Gn 10:25).',
  },
  {
    nome: 'Reú', descendente: 'Serugue', versiculo: 20,
    idades: {
      massoretico: { gerar: 32, depois: 207, total: 239 },
      samaritano: { gerar: 132, depois: 107, total: 239 },
      septuaginta: { gerar: 132, depois: 207, total: 339 },
    },
  },
  {
    nome: 'Serugue', descendente: 'Naor', versiculo: 22,
    idades: {
      massoretico: { gerar: 30, depois: 200, total: 230 },
      samaritano: { gerar: 130, depois: 100, total: 230 },
      septuaginta: { gerar: 130, depois: 200, total: 330 },
    },
  },
  {
    nome: 'Naor', descendente: 'Terá', versiculo: 24,
    idades: {
      massoretico: { gerar: 29, depois: 119, total: 148 },
      samaritano: { gerar: 79, depois: 69, total: 148 },
      septuaginta: { gerar: 79, depois: 129, total: 208 },
    },
    observacao: 'Na Septuaginta há manuscritos com 179 anos ao gerar Terá, 125 depois e total 304.',
  },
  {
    nome: 'Terá', descendente: 'Abrão, Naor e Harã', versiculo: 26,
    idades: {
      massoretico: { gerar: 70, depois: 135, total: 205 },
      samaritano: { gerar: 70, depois: 75, total: 145 },
      septuaginta: { gerar: 70, depois: 135, total: 205 },
    },
    observacao: 'Os três filhos são nomeados juntos aos 70 anos (Gn 11:26), sem dizer que Abrão nasceu nesse ano; o total de Terá é dado em Gn 11:32.',
  },
];

export interface CronologiaCompleta {
  anoDiluvio: number;
  /** Nascimento de Arfaxade: dois anos depois do Dilúvio. */
  nascimentoArfaxade: number;
  /** Nascimento de cada patriarca de Gn 11 na contagem desde Adão. */
  nascimentosGn11: Map<string, number>;
  /** Nascimento de Abrão somando Terá aos 70 anos nomeados. */
  nascimentoAbraaoTera70: number;
  /** Do Dilúvio ao nascimento de Abrão, no mesmo modelo. */
  diluvioAteAbraaoTera70: number;
}

/** Soma Gn 5 + Gn 11 dentro de uma só tradição, sem misturar. */
export function montarCronologiaCompleta(
  tradicao: Tradicao,
): CronologiaCompleta {
  const { anoDiluvio } = montarCronologiaGn5(tradicao);
  const nascimentoArfaxade = anoDiluvio + 2;
  const nascimentosGn11 = new Map<string, number>();
  // Sem nasce 98 anos antes do Dilúvio: tem 100 quando Arfaxade
  // nasce, dois anos depois das águas (Gn 11:10).
  nascimentosGn11.set('Sem', anoDiluvio - 98);
  let acumulado = nascimentoArfaxade;
  for (const patriarca of PATRIARCAS_GN11.slice(1)) {
    const idades = patriarca.idades[tradicao];
    if (!idades) continue;
    nascimentosGn11.set(patriarca.nome, acumulado);
    acumulado += idades.gerar;
  }
  return {
    anoDiluvio,
    nascimentoArfaxade,
    nascimentosGn11,
    nascimentoAbraaoTera70: acumulado,
    diluvioAteAbraaoTera70: acumulado - anoDiluvio,
  };
}
