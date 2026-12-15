/**
 * Notas de C. H. Mackintosh sobre Gênesis (15 dez 2026).
 *
 * Metadados leves das leituras; o texto de cada capítulo mora em
 * arquivo próprio (./mackintosh/*.ts) e só baixa ao abrir.
 * Original em domínio público: C. H. Mackintosh (1820–1896),
 * "Notes on the Book of Genesis", primeira edição americana
 * (Filadélfia, 1863), texto via Project Gutenberg nº 37915.
 * Decisão de Genildo (15 dez 2026): texto COMPLETO, lote a lote,
 * substituindo os resumos. Gênesis 1–11 já são o texto integral
 * traduzido por IA, não revisado (textoCompleto: true em todas
 * as leituras atuais). Nenhuma tradução portuguesa moderna
 * consultada. Plano: completar Gênesis 12–50 e depois o
 * restante do Pentateuco, lote a lote.
 *
 * Cobertura atual: Gênesis 1–11, nas divisões do próprio
 * Mackintosh (capítulos 4–5 e 6–9 agrupados por ele). O restante
 * do livro (Gênesis 12–50) fica para lotes seguintes — nada aqui
 * finge o livro inteiro.
 *
 * Perspectiva: Mackintosh escreve a partir da leitura dos Irmãos
 * (dispensacionalista). O selo de perspectiva na tela é decisão de
 * Genildo, ainda aberta em 15 dez 2026; a perspectiva é declarada
 * na abertura e no fecho de cada leitura, sem esconder.
 */

export interface NotaMackintoshMeta {
  id: string;
  tituloPt: string;
  /** Divisão do original, ex.: "Chapter I" ou "Chapters VI–IX". */
  divisaoOriginal: string;
  referencia: string;
  tema: string;
  resumoPt: string;
  /** Palavras reais da leitura (abertura + partes + conclusão). */
  palavras: number;
  /** true = capítulo integral traduzido; false = ainda resumo. */
  textoCompleto: boolean;
  supportRefs: string[];
  fonteUrl: string;
}

export interface NotaMackintoshTexto {
  abertura: string;
  partes: Array<{
    titulo: string;
    paragrafos: string[];
    citacao?: string;
    referencias?: string[];
  }>;
  conclusao: string;
}

const FONTE_URL = 'https://www.gutenberg.org/ebooks/37915';

export const NOTAS_MACKINTOSH: NotaMackintoshMeta[] = [
  {
    id: 'mackintosh-genesis-1',
    tituloPt: 'Gênesis 1 — Deus, sem preâmbulo',
    divisaoOriginal: 'Chapter I',
    referencia: 'Gênesis 1',
    tema: 'Criação, luz e trevas',
    resumoPt:
      'Texto completo do capítulo 1. Mackintosh abre as Notas sem preâmbulo: Deus se revela criando, o Espírito paira sobre as águas, “Haja luz” separa filhos do dia e filhos da noite, e a criação caminha para o descanso de Deus.',
    palavras: 4600,
    textoCompleto: true,
    supportRefs: ['Gênesis 1:1', 'Gênesis 1:3', 'João 1:1', 'Hebreus 11:3'],
    fonteUrl: FONTE_URL,
  },
  {
    id: 'mackintosh-genesis-2',
    tituloPt: 'Gênesis 2 — O homem no jardim',
    divisaoOriginal: 'Chapter II',
    referencia: 'Gênesis 2',
    tema: 'Descanso, jardim e a mulher',
    resumoPt:
      'Texto completo do capítulo 2. Mackintosh concentra-se no sétimo dia: o descanso de Deus interrompido pelo pecado, o primeiro dia da ressurreição, o descanso que ainda resta e o rio que sai do Éden.',
    palavras: 4155,
    textoCompleto: true,
    supportRefs: ['Gênesis 2:7', 'Gênesis 2:17', 'Gênesis 2:24', 'Efésios 5:32'],
    fonteUrl: FONTE_URL,
  },
  {
    id: 'mackintosh-genesis-3',
    tituloPt: 'Gênesis 3 — A queda e a promessa',
    divisaoOriginal: 'Chapter III',
    referencia: 'Gênesis 3',
    tema: 'Tentação, queda e a semente da mulher',
    resumoPt:
      'Texto completo do capítulo 3. A serpente, a desobediência e a vergonha; Deus procura o homem, promete a semente da mulher que esmaga a cabeça da serpente e veste Adão e Eva antes de expulsá-los do jardim.',
    palavras: 6793,
    textoCompleto: true,
    supportRefs: ['Gênesis 3:15', 'Gênesis 3:21', 'Romanos 5:12', 'Hebreus 2:14'],
    fonteUrl: FONTE_URL,
  },
  {
    id: 'mackintosh-genesis-4-5',
    tituloPt: 'Gênesis 4–5 — Caim, Abel e Enoque',
    divisaoOriginal: 'Chapters IV–V',
    referencia: 'Gênesis 4–5',
    tema: 'Dois caminhos: religião sem sangue e fé',
    resumoPt:
      'Texto completo dos capítulos 4–5. Dois irmãos e dois modos de se aproximar de Deus: a religião sem sangue de Caim, a fé de Abel escondida atrás da oferta, e Enoque andando com Deus no meio do “e morreu” de Gênesis 5.',
    palavras: 7811,
    textoCompleto: true,
    supportRefs: ['Gênesis 4:4', 'Gênesis 4:26', 'Gênesis 5:24', 'Hebreus 11:4'],
    fonteUrl: FONTE_URL,
  },
  {
    id: 'mackintosh-genesis-6-9',
    tituloPt: 'Gênesis 6–9 — Noé e o dilúvio',
    divisaoOriginal: 'Chapters VI–IX',
    referencia: 'Gênesis 6–9',
    tema: 'Juízo, arca e aliança',
    resumoPt:
      'Texto completo dos capítulos 6–9. A corrupção da terra, Noé achando graça, a arca como lugar de segurança no juízo, o dilúvio, o altar depois das águas e a aliança do arco-íris — e a queda de Noé logo depois.',
    palavras: 7810,
    textoCompleto: true,
    supportRefs: ['Gênesis 6:8', 'Gênesis 7:16', 'Gênesis 8:20', 'Gênesis 9:13'],
    fonteUrl: FONTE_URL,
  },
  {
    id: 'mackintosh-genesis-10',
    tituloPt: 'Gênesis 10 — As nações da terra',
    divisaoOriginal: 'Chapter X',
    referencia: 'Gênesis 10',
    tema: 'Genealogias e os povos',
    resumoPt:
      'Texto completo do capítulo 10, curto no original e quase todo sobre Ninrode e Babilônia: a cidade no Antigo Testamento e o sistema no Apocalipse, sempre contra a testemunha de Deus.',
    palavras: 1009,
    textoCompleto: true,
    supportRefs: ['Gênesis 10:1', 'Gênesis 10:32', 'Atos 17:26'],
    fonteUrl: FONTE_URL,
  },
  {
    id: 'mackintosh-genesis-11',
    tituloPt: 'Gênesis 11 — Babel e o chamado',
    divisaoOriginal: 'Chapter XI',
    referencia: 'Gênesis 11',
    tema: 'Babel, dispersão e a linhagem de Sem',
    resumoPt:
      'Texto completo do capítulo 11 (Babel, vv. 1–9; a genealogia e o chamado de Abraão ele trata na seção seguinte). A torre como primeira associação humana contra Deus, a confusão das línguas e o contraste com Pentecostes: juízo, graça e glória.',
    palavras: 1677,
    textoCompleto: true,
    supportRefs: ['Gênesis 11:4', 'Gênesis 11:9', 'Gênesis 11:31', 'Atos 7:2'],
    fonteUrl: FONTE_URL,
  },
];

const CARREGADORES: Record<
  string,
  () => Promise<{ default: NotaMackintoshTexto }>
> = {
  'mackintosh-genesis-1': () => import('./mackintosh/mackintosh-genesis-1'),
  'mackintosh-genesis-2': () => import('./mackintosh/mackintosh-genesis-2'),
  'mackintosh-genesis-3': () => import('./mackintosh/mackintosh-genesis-3'),
  'mackintosh-genesis-4-5': () => import('./mackintosh/mackintosh-genesis-4-5'),
  'mackintosh-genesis-6-9': () => import('./mackintosh/mackintosh-genesis-6-9'),
  'mackintosh-genesis-10': () => import('./mackintosh/mackintosh-genesis-10'),
  'mackintosh-genesis-11': () => import('./mackintosh/mackintosh-genesis-11'),
};

export async function carregarTextoMackintosh(
  id: string,
): Promise<NotaMackintoshTexto | null> {
  const carregar = CARREGADORES[id];
  if (!carregar) return null;
  const modulo = await carregar();
  return modulo.default;
}
