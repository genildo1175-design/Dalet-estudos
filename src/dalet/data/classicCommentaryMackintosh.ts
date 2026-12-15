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
 * Cobertura honesta: só onde já há texto — Gênesis 1–11.
 * Gênesis 1–3 são o capítulo integral traduzido por IA, não
 * revisado; Gênesis 4–11 ainda são tradução/resumo rotulado, até
 * os próximos lotes do texto completo. Fora de Gênesis 1–11,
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
 * declara isso, junto do estado completo/resumo por capítulo.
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
    // Gênesis 4–5 — ainda tradução/resumo (8 partes).
    texto: genesis45,
    faixas: [
      [4, 1, 2], // Dois irmãos
      [4, 3, 3], // A diferença estava no sacrifício
      [4, 4, 5], // Caim: religião sem sangue
      [4, 6, 6], // Abel: fé que se esconde atrás da oferta
      [4, 7, 7], // Fé não é sentimento
      [4, 8, 26], // Ira, homicídio e a cidade de Caim
      [5, 1, 24], // Gênesis 5: "e morreu" — e Enoque
      [5, 25, 32], // Cruz e vinda: Abel e Enoque
    ],
  },
  {
    // Gênesis 6–9 — ainda tradução/resumo (8 partes).
    texto: genesis69,
    faixas: [
      [6, 1, 4], // A mistura do santo com o profano
      [6, 5, 12], // "O fim de toda a carne" e a arca
      [6, 13, 22], // Noé crê no que ainda não se vê
      [7, 1, 5], // Segurança dentro, porta fechada fora
      [7, 6, 24], // "Como foi nos dias de Noé"
      [8, 1, 22], // Corvo e pomba; sair e adorar
      [9, 1, 17], // A aliança e o arco na nuvem
      [9, 18, 29], // Noé caído, e a graça que cobre
    ],
  },
  {
    // Gênesis 10 — ainda tradução/resumo (3 partes). O ensaio trata
    // de Babilônia/Ninrode; a genealogia dos vv. 13–32 não é
    // comentada e fica sem seção (ausência honesta).
    texto: genesis10,
    faixas: [
      [10, 1, 5], // Babilônia: cidade e sistema
      [10, 6, 7], // Israel e Babilônia em balanças opostas
      [10, 8, 12], // Ninrode, o poderoso na terra
    ],
  },
  {
    // Gênesis 11 — ainda tradução/resumo (4 partes). Babel é o
    // assunto; a genealogia dos vv. 10–32 fica sem seção.
    texto: genesis11,
    faixas: [
      [11, 1, 3], // Fazer um nome para si
      [11, 4, 4], // A primeira associação humana
      [11, 5, 8], // Confusão em Babel, graça em Pentecostes
      [11, 9, 9], // Juízo, graça e glória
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
