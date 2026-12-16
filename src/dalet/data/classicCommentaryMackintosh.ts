/**
 * C. H. Mackintosh (1820–1896) no bloco de comentaristas
 * (15 dez 2026, pedido de Genildo: "acrescente C H mackintosh no
 * bloco de comentaristas ligando ele assim como os outro ao texto
 * bíblico").
 *
 * FONTE ÚNICA: as seções abaixo são DERIVADAS dos mesmos arquivos
 * da prateleira "Notas de Mackintosh" da Biblioteca
 * (src/dalet/biblioteca/mackintosh/*.ts) — nenhum texto é copiado
 * para um segundo lugar. Quando um lote novo completar um capítulo
 * na prateleira (texto completo substituindo o resumo), a seção do
 * comentarista acompanha automaticamente, porque lê o mesmo arquivo.
 *
 * Cobertura honesta: só onde já há texto — Gênesis inteiro
 * (1–50), todo ele o texto integral traduzido por IA, não
 * revisado (fase 2 do texto completo, 15 dez 2026, completou
 * 4–11; lotes de 16 dez 2026 acrescentaram XII–XV, XVI–XX,
 * XXI–XXIII, XXIV–XXVI, o bloco XXVII–XXXV nas divisões
 * internas do autor e o fecho 36–50 em 36–38, 39–45 e 46–50).
 * Fora de Gênesis,
 * Mackintosh simplesmente não aparece no acordeão, como os outros
 * autores parciais. Original em domínio público: "Notes on the
 * Book of Genesis", primeira edição americana (Filadélfia, 1863),
 * texto via Project Gutenberg nº 37915. Nenhuma tradução
 * portuguesa moderna consultada.
 *
 * Mackintosh não comenta versículo a versículo: escreve um ensaio
 * por capítulo (ou grupo de capítulos). Cada parte editorial da
 * leitura vira uma seção, ancorada numa faixa de versículos
 * EDITORIAL (tabela abaixo) — a faixa indica onde aquela parte do
 * ensaio se apoia no texto, não uma divisão do autor. A abertura
 * e a conclusão editoriais da prateleira ficam fora das seções;
 * entra o corpo do ensaio, com o título editorial da parte e a
 * citação de abertura quando ela existe.
 *
 * Perspectiva: Mackintosh escreve da leitura dos Irmãos
 * (dispensacionalista). O selo do autor em classicCommentary.ts
 * declara isso, junto do estado de texto completo.
 *
 * ATENÇÃO: imports com extensão .ts explícita — este arquivo entra
 * no grafo do servidor (api/_lib/grounding.ts via
 * classicCommentary.ts), onde o Node ESM da Vercel não resolve
 * import sem extensão.
 */
import type { ClassicCommentarySection } from './classicCommentary.ts';
import type { NotaMackintoshTexto } from '../biblioteca/notasMackintosh.ts';
import genesis1 from '../biblioteca/mackintosh/mackintosh-genesis-1.ts';
import genesis2 from '../biblioteca/mackintosh/mackintosh-genesis-2.ts';
import genesis3 from '../biblioteca/mackintosh/mackintosh-genesis-3.ts';
import genesis45 from '../biblioteca/mackintosh/mackintosh-genesis-4-5.ts';
import genesis69 from '../biblioteca/mackintosh/mackintosh-genesis-6-9.ts';
import genesis10 from '../biblioteca/mackintosh/mackintosh-genesis-10.ts';
import genesis11 from '../biblioteca/mackintosh/mackintosh-genesis-11.ts';
import genesis12 from '../biblioteca/mackintosh/mackintosh-genesis-12.ts';
import genesis13 from '../biblioteca/mackintosh/mackintosh-genesis-13.ts';
import genesis14 from '../biblioteca/mackintosh/mackintosh-genesis-14.ts';
import genesis15 from '../biblioteca/mackintosh/mackintosh-genesis-15.ts';
import genesis16 from '../biblioteca/mackintosh/mackintosh-genesis-16.ts';
import genesis17 from '../biblioteca/mackintosh/mackintosh-genesis-17.ts';
import genesis18 from '../biblioteca/mackintosh/mackintosh-genesis-18.ts';
import genesis19 from '../biblioteca/mackintosh/mackintosh-genesis-19.ts';
import genesis20 from '../biblioteca/mackintosh/mackintosh-genesis-20.ts';
import genesis21 from '../biblioteca/mackintosh/mackintosh-genesis-21.ts';
import genesis22 from '../biblioteca/mackintosh/mackintosh-genesis-22.ts';
import genesis23 from '../biblioteca/mackintosh/mackintosh-genesis-23.ts';
import genesis24 from '../biblioteca/mackintosh/mackintosh-genesis-24.ts';
import genesis25 from '../biblioteca/mackintosh/mackintosh-genesis-25.ts';
import genesis26 from '../biblioteca/mackintosh/mackintosh-genesis-26.ts';
import genesis27 from '../biblioteca/mackintosh/mackintosh-genesis-27.ts';
import genesis28 from '../biblioteca/mackintosh/mackintosh-genesis-28.ts';
import genesis2931 from '../biblioteca/mackintosh/mackintosh-genesis-29-31.ts';
import genesis3234 from '../biblioteca/mackintosh/mackintosh-genesis-32-34.ts';
import genesis35 from '../biblioteca/mackintosh/mackintosh-genesis-35.ts';
import genesis3638 from '../biblioteca/mackintosh/mackintosh-genesis-36-38.ts';
import genesis3945 from '../biblioteca/mackintosh/mackintosh-genesis-39-45.ts';
import genesis4650 from '../biblioteca/mackintosh/mackintosh-genesis-46-50.ts';

/** Faixa editorial de uma parte: [capítulo, versículo inicial, versículo final]. */
type Faixa = readonly [chapter: number, verseStart: number, verseEnd: number];

interface LeituraMapeada {
  texto: NotaMackintoshTexto;
  /** Uma faixa por parte, na ordem das partes da leitura. */
  faixas: Faixa[];
}

const LEITURAS: LeituraMapeada[] = [
  {
    // Gênesis 1 — texto completo (8 partes). As duas últimas partes
    // do ensaio já olham para Gênesis 2 (Igreja, sono de Adão), como
    // no capítulo I do original; ficam ancoradas no fim de Gn 1.
    texto: genesis1,
    faixas: [
      [1, 1, 1], // Deus, sem preâmbulo
      [1, 2, 2], // Sem forma e vazia
      [1, 3, 3], // "Haja luz"
      [1, 4, 13], // Filhos do dia e filhos da noite
      [1, 14, 19], // Os luminares
      [1, 20, 25], // As ordens inferiores e o homem
      [1, 26, 28], // A Igreja, necessária a Cristo
      [1, 29, 31], // O sono de Adão, o Salmo 8
    ],
  },
  {
    // Gênesis 2 — texto completo (7 partes). O ensaio concentra-se
    // no sétimo dia e no rio; não desenvolve a formação da mulher.
    texto: genesis2,
    faixas: [
      [2, 1, 1], // O sétimo dia
      [2, 2, 2], // O único sábado de Deus
      [2, 3, 3], // Cristo passou o sétimo dia no túmulo
      [2, 4, 6], // Sétimo dia e primeiro dia
      [2, 7, 9], // O dia do Senhor
      [2, 10, 14], // O rio de Deus
      [2, 15, 25], // O rio do trono e Adão à prova
    ],
  },
  {
    // Gênesis 3 — texto completo (10 partes).
    texto: genesis3,
    faixas: [
      [3, 1, 1], // "É assim que Deus disse?"
      [3, 2, 3], // Da pergunta à contradição aberta
      [3, 4, 4], // Abalar a confiança no amor
      [3, 5, 5], // Graça e verdade
      [3, 6, 6], // As três concupiscências
      [3, 7, 8], // Consciência, nudez e folhas de figueira
      [3, 9, 13], // "Onde estás?"
      [3, 14, 20], // A semente da mulher
      [3, 21, 21], // Fé que suporta, e as túnicas de pele
      [3, 22, 24], // Fora do Paraíso, mais seguro
    ],
  },
  {
    // Gênesis 4–5 — texto completo (10 partes). Sobreposição nas
    // partes 2–5: ele volta várias vezes a Gn 4:3–5.
    texto: genesis45,
    faixas: [
      [4, 1, 2], // Dois irmãos, uma só natureza caída
      [4, 3, 4], // A diferença estava inteiramente nos sacrifícios
      [4, 3, 5], // Caim: o sacrifício sem sangue
      [4, 4, 4], // Abel: a morte de outro entre si e Deus
      [4, 4, 5], // Fé não é sentimento
      [4, 5, 8], // Ira, homicídio e o fruto da falsa adoração
      [4, 9, 26], // A cidade de Caim e "o caminho de Caim"
      [5, 1, 20], // Gênesis 5: "e morreu"
      [5, 21, 24], // Enoque: "andou com Deus"
      [5, 24, 32], // A cruz e a vinda: os dois extremos da Igreja
    ],
  },
  {
    // Gênesis 6–9 — texto completo (11 partes). As partes 6–7 são
    // aplicação escatológica sobre Gn 6–7; faixa é âncora editorial.
    texto: genesis69,
    faixas: [
      [6, 1, 5], // A mistura do santo com o profano
      [6, 7, 14], // "O fim de toda a carne" — e a fé de Noé
      [6, 13, 22], // A ruína do homem e o remédio de Deus: a cruz
      [7, 1, 16], // "O Senhor o fechou dentro": segurança e janela
      [7, 16, 24], // Os de fora: até Noé entrar na arca
      [6, 11, 13], // Civilização não é justiça: os escarnecedores
      [7, 24, 24], // "Agora é o dia da salvação"
      [8, 1, 12], // "Lembrou-se Deus de Noé": o corvo e a pomba
      [8, 15, 22], // "Sai da arca": o altar e a ordenança-ídolo
      [9, 1, 17], // A aliança e o arco na nuvem
      [9, 18, 27], // Noé caído, e a graça que cobre
    ],
  },
  {
    // Gênesis 10 — texto completo (4 partes). O ensaio trata de
    // Babilônia/Ninrode (vv. 8–10); a genealogia dos vv. 11–32 não
    // é comentada e fica sem seção (ausência honesta).
    texto: genesis10,
    faixas: [
      [10, 1, 7], // Babilônia, de Gênesis ao Apocalipse
      [10, 8, 10], // Sempre uma Babilônia contra a testemunha
      [10, 8, 10], // Voltando ao capítulo: Ninrode
      [10, 8, 10], // O fim da caçada de Babilônia
    ],
  },
  {
    // Gênesis 11 — texto completo (5 partes). Babel (vv. 1–9) é o
    // assunto; genealogia (vv. 10–32) e chamado de Abraão ele deixa
    // para a seção seguinte (Capítulo XII) — sem seção aqui.
    texto: genesis11,
    faixas: [
      [11, 1, 4], // Dois grandes fatos: Babel e o chamado
      [11, 3, 4], // Um nome para si, sem Deus
      [11, 5, 9], // O fim da primeira associação — e Pentecostes
      [11, 7, 9], // Línguas em juízo, em graça e em glória
      [11, 8, 9], // Cristo vivo, não só ortodoxia correta
    ],
  },
  {
    // Gênesis 12 — texto completo (9 partes). Retoma o restante
    // de Gênesis 11 (chamado) e cobre Gênesis 12.
    texto: genesis12,
    faixas: [
      [12, 1, 1], // Sete homens
      [12, 1, 5], // Chamado em Ur, demora em Harã
      [12, 1, 3], // Vocação celestial
      [12, 1, 3], // A cruz
      [12, 4, 6], // Deus espera
      [12, 7, 8], // Natureza nova e legalismo
      [12, 7, 8], // Evangelho da glória
      [12, 6, 9], // Altar e tenda
      [12, 10, 20], // Fome e Egito
    ],
  },
  {
    texto: genesis13,
    faixas: [
      [13, 1, 4], [13, 5, 6], [13, 5, 7], [13, 7, 9],
      [13, 10, 13], [13, 14, 17], [13, 18, 18],
    ],
  },
  {
    texto: genesis14,
    faixas: [
      [14, 1, 12], [14, 13, 16], [14, 13, 16],
      [14, 17, 20], [14, 19, 20], [14, 21, 24],
    ],
  },
  {
    texto: genesis15,
    faixas: [
      [15, 1, 1], [15, 2, 5], [15, 6, 6], [15, 6, 7],
      [15, 6, 7], [15, 8, 11], [15, 8, 11], [15, 12, 16],
      [15, 12, 16], [15, 12, 16], [15, 17, 21], [15, 17, 21],
    ],
  },
  {
    texto: genesis16,
    faixas: [
      [16, 1, 2], [16, 1, 2], [16, 2, 2], [16, 3, 4], [16, 5, 6],
      [16, 1, 6], [16, 1, 6], [16, 1, 6], [16, 1, 6], [16, 1, 6],
    ],
  },
  {
    texto: genesis17,
    faixas: [
      [17, 1, 1], [17, 1, 1], [17, 1, 3], [17, 2, 8], [17, 9, 14],
      [17, 9, 14], [17, 9, 14], [17, 9, 14], [17, 1, 1], [17, 1, 1],
    ],
  },
  {
    texto: genesis18,
    faixas: [
      [18, 1, 33], [18, 1, 8], [18, 9, 15], [18, 16, 22],
      [18, 22, 32], [18, 32, 33], [18, 16, 21], [18, 16, 21],
    ],
  },
  {
    texto: genesis19,
    faixas: [
      [19, 1, 1], [19, 1, 1], [19, 2, 3], [19, 29, 29], [19, 1, 1],
      [19, 4, 14], [19, 27, 28], [19, 15, 30], [19, 30, 38],
      [19, 24, 28], [19, 24, 28],
    ],
  },
  {
    texto: genesis20,
    faixas: [
      [20, 1, 2], [20, 1, 2], [20, 9, 10], [20, 11, 13],
      [20, 7, 7], [20, 3, 7], [20, 17, 18],
    ],
  },
  {
    texto: genesis21,
    faixas: [
      [21, 1, 1], [21, 2, 6], [21, 6, 9], [21, 9, 10], [21, 9, 10],
      [21, 9, 10], [21, 8, 10], [21, 10, 10], [21, 10, 10], [21, 10, 11],
    ],
  },
  {
    texto: genesis22,
    faixas: [
      [22, 1, 2], [22, 2, 2], [22, 2, 2], [22, 3, 3], [22, 2, 3],
      [22, 5, 5], [22, 6, 10], [22, 9, 12], [22, 12, 12], [22, 12, 12],
      [22, 12, 12], [22, 14, 19], [22, 16, 18], [22, 16, 18],
    ],
  },
  {
    texto: genesis23,
    faixas: [
      [23, 3, 16], [23, 1, 2], [23, 3, 20], [23, 3, 6],
      [23, 8, 16], [23, 6, 16],
    ],
  },
  {
    texto: genesis24,
    faixas: [
      [24, 1, 4], [24, 1, 4], [24, 2, 9], [24, 3, 4],
      [24, 3, 4], [24, 34, 36], [24, 34, 36], [24, 55, 58],
    ],
  },
  {
    texto: genesis25,
    faixas: [
      [25, 1, 18], [25, 1, 34], [25, 29, 34], [25, 29, 34],
    ],
  },
  {
    texto: genesis26,
    faixas: [
      [26, 1, 1], [26, 1, 11], [26, 12, 14], [26, 23, 25],
      [26, 26, 33],
    ],
  },
  {
    // Gênesis 27 — porção inicial do bloco XXVII–XXXV (10 partes,
    // a última é a nota do autor [17], ancorada onde estava o
    // marcador). A introdução retoma Gênesis 25:21–23; as faixas
    // ancoram em Gênesis 27, onde o ensaio se apoia.
    texto: genesis27,
    faixas: [
      [27, 1, 4], [27, 1, 4], [27, 1, 4], [27, 1, 4],
      [27, 5, 17], [27, 5, 29], [27, 5, 29], [27, 30, 46],
      [27, 30, 46], [27, 41, 46],
    ],
  },
  {
    // Gênesis 28 — "CHAPTER XXVIII." no bloco XXVII–XXXV (6 partes).
    texto: genesis28,
    faixas: [
      [28, 10, 11], [28, 10, 15], [28, 12, 13], [28, 13, 15],
      [28, 16, 17], [28, 20, 22],
    ],
  },
  {
    // Gênesis 29–31 — "CHAPTERS XXIX.–XXXI." (8 partes, as duas
    // últimas são a nota longa do autor [18] sobre eleição e
    // reprovação, ancoradas onde estava o marcador). Ele trata os
    // três capítulos juntos; as faixas das partes 5–6 são
    // distribuição editorial declarada para cobrir Gênesis 31,
    // sem fingir comentário versículo a versículo.
    texto: genesis2931,
    faixas: [
      [29, 1, 14], [29, 15, 30], [30, 25, 36], [30, 37, 43],
      [31, 1, 21], [31, 22, 55], [29, 15, 30], [29, 15, 30],
    ],
  },
  {
    // Gênesis 32–34 — "CHAPTER XXXII." cobrindo 32–34 (11 partes,
    // a última é a nota do autor [19], ancorada onde estava o
    // marcador).
    texto: genesis3234,
    faixas: [
      [32, 1, 8], [32, 9, 21], [32, 22, 26], [32, 25, 28],
      [32, 27, 29], [32, 24, 28], [33, 1, 4], [33, 17, 20],
      [34, 1, 30], [34, 30, 31], [32, 9, 21],
    ],
  },
  {
    // Gênesis 35 — "CHAPTER XXXV.", fecho do bloco (5 partes).
    texto: genesis35,
    faixas: [
      [35, 1, 1], [35, 1, 3], [35, 7, 7], [35, 1, 7],
      [35, 9, 18],
    ],
  },
  {
    // Gênesis 36–38 — três divisões do autor numa leitura só
    // (9 partes): XXXVI (1 parágrafo), abertura de XXXVII–L
    // tratando de Gênesis 37 e XXXVIII (1 parágrafo). Cada parte
    // ancorada só no capítulo que realmente trata; a citação de
    // Gênesis 49:22-26 fica na parte de Gênesis 37, sem repetir
    // introdução nos capítulos seguintes.
    texto: genesis3638,
    faixas: [
      [36, 1, 43], [37, 1, 36], [37, 3, 11], [37, 5, 24],
      [37, 18, 24], [37, 18, 20], [37, 24, 36], [37, 18, 20],
      [38, 1, 30],
    ],
  },
  {
    // Gênesis 39–45 — "CHAPTERS XXXIX.-XLV." (12 partes, a
    // última é a nota do autor [20], ancorada em Gênesis 41,
    // onde estava o marcador). Ele trata os sete capítulos
    // juntos e concentra em 41, 42, 44 e 45; 39 e 40 só de
    // passagem (partes 1–2 ancoradas neles) e Gênesis 43 sem
    // comentário próprio — nenhuma seção fingida para o 43.
    texto: genesis3945,
    faixas: [
      [40, 20, 23], [39, 1, 23], [41, 39, 44], [41, 39, 45],
      [41, 45, 45], [41, 45, 45], [41, 45, 52], [42, 21, 22],
      [44, 16, 16], [45, 1, 8], [45, 4, 8], [41, 45, 45],
    ],
  },
  {
    // Gênesis 46–50 — fecho sem título próprio (6 partes, as
    // quatro últimas são a nota longa do autor [21] sobre
    // Gênesis 48). O corpo resume os capítulos restantes sem
    // detalhe: parte 1 ancorada em 46, parte 2 (fecho) em 50;
    // Gênesis 47 e 49 sem comentário próprio, sem seção fingida.
    texto: genesis4650,
    faixas: [
      [46, 1, 34], [50, 1, 26], [48, 8, 20], [48, 13, 20],
      [48, 11, 11], [48, 1, 3],
    ],
  },
];

function secoesDaLeitura({ texto, faixas }: LeituraMapeada): ClassicCommentarySection[] {
  if (texto.partes.length !== faixas.length) {
    // Faixa editorial desatualizada em relação à leitura: melhor
    // não mostrar seção do que ancorar texto no versículo errado.
    // O script de conferência do lote pega a divergência.
    return [];
  }
  return texto.partes.map((parte, indice) => {
    const [chapter, verseStart, verseEnd] = faixas[indice];
    const blocos = [
      parte.titulo,
      ...(parte.citacao ? [parte.citacao] : []),
      ...parte.paragrafos,
    ];
    return {
      authorId: 'c-h-mackintosh',
      bookId: 'gen',
      chapter,
      verseStart,
      verseEnd,
      textPt: blocos.join('\n\n'),
    };
  });
}

export const MACKINTOSH_SECTIONS: ClassicCommentarySection[] =
  LEITURAS.flatMap(secoesDaLeitura);
