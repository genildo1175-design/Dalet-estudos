/**
 * Perguntas frequentes com resposta direta (pedido de Genildo,
 * 29 dez 2026): "qual o menor versículo da Bíblia?" não respondia
 * na lupa — a pergunta era reconhecida, mas a resposta dependia do
 * botão/Enter do painel de IA, e na lupa do Leitor a frase inteira
 * virava busca de concordância. Aqui a resposta é curada, imediata
 * e sem IA, nas duas lupas e nos dois modos.
 *
 * Números medidos em 29 dez 2026 sobre a base ARC do Dalet
 * (referências canônicas dos 66 livros, sem duplicata): 31.104
 * versículos (AT 23.148; NT 7.956), 1.189 capítulos. Recordes por
 * palavras/caracteres do texto ARC; quando o critério muda o
 * resultado, a resposta declara o critério e a tradução.
 */
import { BIBLICAL_BOOKS, type BiblicalBook } from '../core/biblicalBooks';
import { normalizarBusca } from './buscaTexto';

export interface ReferenciaResposta {
  bookId: string;
  bookName: string;
  chapter: number;
  verse: number;
  /** Texto ARC curto ou nota da referência. */
  nota?: string;
}

export interface RespostaFrequente {
  id: string;
  pergunta: string;
  resposta: string;
  /** Detalhe honesto: critério, tradução, limite. */
  detalhe?: string;
  referencias: ReferenciaResposta[];
  /** Termo para as ocorrências abaixo na lupa do Leitor. */
  termoBusca: string;
  /** Livro cuja autoria vem de bookIntroductions (preenchido na tela). */
  livroAutoriaId?: string;
}

const ref = (
  bookId: string,
  chapter: number,
  verse: number,
  nota?: string,
): ReferenciaResposta => ({
  bookId,
  bookName: BIBLICAL_BOOKS.find((b) => b.id === bookId)?.name ?? bookId,
  chapter,
  verse,
  nota,
});

/** Versículos por livro medidos na base ARC do Dalet (29 dez 2026). */
export const VERSICULOS_POR_LIVRO: Record<string, number> = {
  gen: 1533, exo: 1213, lev: 859, num: 1288, deu: 959, jos: 658,
  jui: 619, rut: 85, '1sa': 811, '2sa': 695, '1re': 817, '2re': 719,
  '1cr': 942, '2cr': 822, esd: 280, nee: 406, est: 167, jo: 1070,
  sal: 2461, pro: 915, ecl: 222, can: 117, isa: 1292, jer: 1364,
  lam: 154, eze: 1273, dan: 357, ose: 197, joe: 73, amo: 146,
  oba: 21, jon: 48, miq: 105, nau: 47, hab: 56, sof: 53, age: 38,
  zac: 211, mal: 55, mat: 1069, mar: 678, luc: 1150, joa: 879,
  ato: 1007, rom: 433, '1co': 437, '2co': 257, gal: 149, efe: 155,
  fil: 104, col: 95, '1te': 89, '2te': 47, '1ti': 113, '2ti': 83,
  tit: 46, flm: 25, heb: 303, tia: 108, '1pe': 105, '2pe': 61,
  '1jo': 105, '2jo': 13, '3jo': 15, jud: 25, apo: 405,
};

export const TOTAL_VERSICULOS_ARC = 31104;
export const TOTAL_CAPITULOS = 1189;

function forma(consulta: string): string {
  return normalizarBusca(consulta)
    .replace(/[?!.,;:"'()“”]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/^(me (diz|diga|fala|conta)|sabe( me dizer)?|por favor)\s+/, '');
}

function livroPorNome(texto: string): BiblicalBook | null {
  const alvo = forma(texto)
    .replace(/^(o|a|os|as|do|da|de|livro de|livro do|livro da)\s+/, '')
    .trim();
  if (!alvo) return null;
  const aliases: Record<string, string> = {
    salmo: 'sal', canticos: 'can', 'cantico dos canticos': 'can',
    'cantares de salomao': 'can', 'atos dos apostolos': 'ato',
    revelacao: 'apo', 'lamentacoes de jeremias': 'lam',
  };
  const id = aliases[alvo];
  if (id) return BIBLICAL_BOOKS.find((b) => b.id === id) ?? null;
  return (
    BIBLICAL_BOOKS.find(
      (b) =>
        normalizarBusca(b.name) === alvo ||
        normalizarBusca(b.abbr) === alvo ||
        b.id === alvo,
    ) ?? null
  );
}

const ONDE_ESTA_ESCRITO: Array<{
  padrao: RegExp;
  resposta: string;
  referencias: ReferenciaResposta[];
  termo: string;
}> = [
  {
    padrao: /jesus chorou/,
    resposta: '“Jesus chorou” está em João 11:35, diante do túmulo de Lázaro.',
    referencias: [ref('joa', 11, 35, 'Jesus chorou.')],
    termo: 'Jesus chorou',
  },
  {
    padrao: /senhor e (o )?meu pastor/,
    resposta: '“O Senhor é o meu pastor” é o começo do Salmo 23.',
    referencias: [ref('sal', 23, 1, 'O Senhor é o meu pastor; nada me faltará.')],
    termo: 'meu pastor',
  },
  {
    padrao: /tudo posso|posso todas as coisas/,
    resposta: '“Posso todas as coisas naquele que me fortalece” está em Filipenses 4:13.',
    referencias: [ref('fil', 4, 13)],
    termo: 'posso todas as coisas',
  },
  {
    padrao: /choro pode durar|alegria vem pela manha/,
    resposta: '“O choro pode durar uma noite, mas a alegria vem pela manhã” está no Salmo 30:5.',
    referencias: [ref('sal', 30, 5)],
    termo: 'alegria vem pela manhã',
  },
  {
    padrao: /deus e amor/,
    resposta: '“Deus é amor” está em 1 João 4:8 (e de novo em 4:16).',
    referencias: [ref('1jo', 4, 8), ref('1jo', 4, 16)],
    termo: 'Deus é amor',
  },
  {
    padrao: /salario do pecado/,
    resposta: '“O salário do pecado é a morte” está em Romanos 6:23.',
    referencias: [ref('rom', 6, 23)],
    termo: 'salário do pecado',
  },
  {
    padrao: /fe vem pelo ouvir/,
    resposta: '“A fé vem pelo ouvir, e o ouvir pela palavra de Deus” está em Romanos 10:17.',
    referencias: [ref('rom', 10, 17)],
    termo: 'fé vem pelo ouvir',
  },
  {
    padrao: /buscai primeiro|busquem primeiro/,
    resposta: '“Buscai primeiro o reino de Deus” está em Mateus 6:33.',
    referencias: [ref('mat', 6, 33)],
    termo: 'buscai primeiro',
  },
  {
    padrao: /eis que estou convosco|estou convosco todos os dias/,
    resposta: '“Eis que estou convosco todos os dias, até a consumação dos séculos” está em Mateus 28:20.',
    referencias: [ref('mat', 28, 20)],
    termo: 'estou convosco',
  },
  {
    padrao: /no principio (criou deus|deus criou|era o verbo)/,
    resposta:
      'Há dois começos famosos: “No princípio criou Deus os céus e a terra” (Gênesis 1:1) e “No princípio era o Verbo” (João 1:1).',
    referencias: [ref('gen', 1, 1), ref('joa', 1, 1)],
    termo: 'no princípio',
  },
];

/**
 * Resposta direta curada para a consulta, ou null quando não é uma
 * das perguntas cobertas (aí nada muda: busca e painel de IA seguem).
 */
export function respostaPerguntaFrequente(
  consulta: string,
): RespostaFrequente | null {
  const f = forma(consulta);
  if (f.length < 4) return null;
  const tem = (...trechos: string[]) => trechos.some((t) => f.includes(t));

  // --- Onde está escrito… -------------------------------------------
  if (/^(onde (esta|fica|se encontra)|em que (livro|versiculo|passagem))/.test(f) || tem('onde esta escrito')) {
    const achado = ONDE_ESTA_ESCRITO.find((item) => item.padrao.test(f));
    if (achado) {
      return {
        id: 'onde-esta-escrito',
        pergunta: consulta.trim(),
        resposta: achado.resposta,
        detalhe: 'Texto na ARC. Toque na referência para ler no contexto.',
        referencias: achado.referencias,
        termoBusca: achado.termo,
      };
    }
  }

  // --- Recordes de versículo ----------------------------------------
  if (tem('menor versiculo', 'versiculo mais curto', 'versiculo menor')) {
    return {
      id: 'menor-versiculo',
      pergunta: 'Qual é o menor versículo da Bíblia?',
      resposta:
        'Na ARC, os versículos mais curtos têm 2 palavras: “Não matarás” (Êxodo 20:13 e Deuteronômio 5:17), “Não furtarás” (Êxodo 20:15 e Deuteronômio 5:19), “Não adulterarás” (Êxodo 20:14 e Deuteronômio 5:18) e “Jesus chorou” (João 11:35). Por caracteres, os menores são “Não matarás” (12 caracteres).',
      detalhe:
        'O recorde depende da tradução: em inglês, “Jesus wept” (João 11:35) é o mais curto; no grego são 3 palavras. Medido sobre os 31.104 versículos da base ARC do Dalet.',
      referencias: [
        ref('exo', 20, 13, 'Não matarás.'),
        ref('deu', 5, 17, 'Não matarás.'),
        ref('joa', 11, 35, 'Jesus chorou.'),
        ref('exo', 20, 15, 'Não furtarás.'),
      ],
      termoBusca: 'Jesus chorou',
    };
  }
  if (tem('maior versiculo', 'versiculo mais longo', 'versiculo maior')) {
    return {
      id: 'maior-versiculo',
      pergunta: 'Qual é o maior versículo da Bíblia?',
      resposta:
        'Na ARC, o maior versículo é Ester 8:9, com 90 palavras — o decreto do rei Assuero escrito aos judeus nas 127 províncias.',
      detalhe: 'Medido por palavras e caracteres sobre a base ARC do Dalet.',
      referencias: [ref('est', 8, 9)],
      termoBusca: 'secretários do rei',
    };
  }
  if (tem('versiculo do meio', 'meio da biblia', 'centro da biblia')) {
    return {
      id: 'versiculo-do-meio',
      pergunta: 'Qual é o versículo do meio da Bíblia?',
      resposta:
        'Não há um único versículo do meio: contando as 31.104 referências da base ARC do Dalet, o centro cai entre Salmo 102:27 e Salmo 102:28.',
      detalhe:
        'Listas populares citam Salmo 118:8, mas isso depende da contagem de cada tradução/edição. Aqui vale a contagem declarada da base do Dalet.',
      referencias: [ref('sal', 102, 27), ref('sal', 102, 28), ref('sal', 118, 8)],
      termoBusca: 'melhor confiar no Senhor',
    };
  }

  // --- Recordes de capítulo e livro ---------------------------------
  if (tem('maior capitulo', 'capitulo mais longo', 'capitulo maior')) {
    return {
      id: 'maior-capitulo',
      pergunta: 'Qual é o maior capítulo da Bíblia?',
      resposta: 'O maior capítulo é o Salmo 119, com 176 versículos — um salmo sobre a lei do Senhor, organizado pelas letras do alfabeto hebraico.',
      referencias: [ref('sal', 119, 1), ref('sal', 119, 176)],
      termoBusca: 'bem-aventurados os que trilham',
    };
  }
  if (tem('menor capitulo', 'capitulo mais curto', 'capitulo menor')) {
    return {
      id: 'menor-capitulo',
      pergunta: 'Qual é o menor capítulo da Bíblia?',
      resposta: 'O menor capítulo é o Salmo 117, com apenas 2 versículos — um chamado a todas as nações para louvar o Senhor.',
      referencias: [ref('sal', 117, 1), ref('sal', 117, 2)],
      termoBusca: 'louvai ao Senhor todas as nações',
    };
  }
  if (tem('maior livro', 'livro mais longo', 'livro maior', 'livro com mais capitulos', 'livro com mais versiculos')) {
    return {
      id: 'maior-livro',
      pergunta: 'Qual é o maior livro da Bíblia?',
      resposta:
        'O maior livro é Salmos: 150 capítulos e 2.461 versículos na base ARC do Dalet. Depois vêm Gênesis (1.533 versículos) e Jeremias (1.364).',
      referencias: [ref('sal', 1, 1), ref('sal', 150, 6)],
      termoBusca: 'Salmos',
    };
  }
  if (tem('menor livro', 'livro mais curto', 'livro menor')) {
    return {
      id: 'menor-livro',
      pergunta: 'Qual é o menor livro da Bíblia?',
      resposta:
        'Por versículos, o menor livro é 2 João, com 13 versículos em 1 capítulo. Cinco livros têm só 1 capítulo: Obadias, Filemom, 2 João, 3 João e Judas.',
      referencias: [ref('2jo', 1, 1), ref('oba', 1, 1), ref('jud', 1, 1)],
      termoBusca: '2 João',
    };
  }

  // --- Contagens ------------------------------------------------------
  const quantos = /^quant[oa]s?\s+(.+)$/.exec(f);
  if (quantos) {
    const resto = quantos[1];
    if (/^livros?\b/.test(resto)) {
      if (tem('novo testamento')) {
        return {
          id: 'livros-nt', pergunta: 'Quantos livros tem o Novo Testamento?',
          resposta: 'O Novo Testamento tem 27 livros, de Mateus a Apocalipse.',
          referencias: [ref('mat', 1, 1), ref('apo', 22, 21)], termoBusca: 'Mateus',
        };
      }
      if (tem('antigo testamento', 'velho testamento')) {
        return {
          id: 'livros-at', pergunta: 'Quantos livros tem o Antigo Testamento?',
          resposta: 'O Antigo Testamento tem 39 livros, de Gênesis a Malaquias.',
          referencias: [ref('gen', 1, 1), ref('mal', 4, 6)], termoBusca: 'Gênesis',
        };
      }
      return {
        id: 'livros-total', pergunta: 'Quantos livros tem a Bíblia?',
        resposta: 'A Bíblia tem 66 livros: 39 no Antigo Testamento e 27 no Novo Testamento.',
        referencias: [ref('gen', 1, 1), ref('apo', 22, 21)], termoBusca: 'Gênesis',
      };
    }
    if (/^capitulos?\b/.test(resto)) {
      const livro = livroPorNome(resto.replace(/^capitulos?\s+(tem\s+)?(o\s+|a\s+|do\s+|da\s+|de\s+)?/, ''));
      if (livro) {
        return {
          id: `capitulos-${livro.id}`,
          pergunta: `Quantos capítulos tem ${livro.name}?`,
          resposta: `${livro.name} tem ${livro.chapters} capítulo${livro.chapters === 1 ? '' : 's'}.`,
          referencias: [ref(livro.id, 1, 1)], termoBusca: livro.name,
        };
      }
      if (tem('biblia')) {
        return {
          id: 'capitulos-total', pergunta: 'Quantos capítulos tem a Bíblia?',
          resposta: 'A Bíblia tem 1.189 capítulos somando os 66 livros.',
          referencias: [ref('gen', 1, 1), ref('apo', 22, 21)], termoBusca: 'Gênesis',
        };
      }
    }
    if (/^versiculos?\b/.test(resto)) {
      const livro = livroPorNome(resto.replace(/^versiculos?\s+(tem\s+)?(o\s+|a\s+|do\s+|da\s+|de\s+)?/, ''));
      if (livro) {
        return {
          id: `versiculos-${livro.id}`,
          pergunta: `Quantos versículos tem ${livro.name}?`,
          resposta: `${livro.name} tem ${VERSICULOS_POR_LIVRO[livro.id].toLocaleString('pt-BR')} versículos na base ARC do Dalet, em ${livro.chapters} capítulo${livro.chapters === 1 ? '' : 's'}.`,
          referencias: [ref(livro.id, 1, 1)], termoBusca: livro.name,
        };
      }
      if (tem('novo testamento')) {
        return {
          id: 'versiculos-nt', pergunta: 'Quantos versículos tem o Novo Testamento?',
          resposta: 'O Novo Testamento tem 7.956 versículos na base ARC do Dalet.',
          referencias: [ref('mat', 1, 1), ref('apo', 22, 21)], termoBusca: 'Mateus',
        };
      }
      if (tem('antigo testamento', 'velho testamento')) {
        return {
          id: 'versiculos-at', pergunta: 'Quantos versículos tem o Antigo Testamento?',
          resposta: 'O Antigo Testamento tem 23.148 versículos na base ARC do Dalet.',
          referencias: [ref('gen', 1, 1), ref('mal', 4, 6)], termoBusca: 'Gênesis',
        };
      }
      if (tem('biblia')) {
        return {
          id: 'versiculos-total', pergunta: 'Quantos versículos tem a Bíblia?',
          resposta:
            'A Bíblia tem 31.104 versículos contando as referências canônicas da base ARC do Dalet (23.148 no Antigo Testamento e 7.956 no Novo).',
          detalhe: 'Outras edições contam um pouco diferente por divisão de versículos e títulos dos salmos.',
          referencias: [ref('gen', 1, 1), ref('apo', 22, 21)], termoBusca: 'Gênesis',
        };
      }
    }
    if (/^salmos?\b/.test(resto) || tem('quantos salmos')) {
      return {
        id: 'quantos-salmos', pergunta: 'Quantos salmos tem a Bíblia?',
        resposta: 'São 150 salmos, do Salmo 1 ao Salmo 150.',
        referencias: [ref('sal', 1, 1), ref('sal', 150, 6)], termoBusca: 'Salmos',
      };
    }
    if (tem('autores')) {
      return {
        id: 'quantos-autores', pergunta: 'Quantos autores escreveram a Bíblia?',
        resposta:
          'Não há número exato fechado: tradicionalmente fala-se em cerca de 40 autores humanos ao longo de mais de mil anos, mas vários livros são anônimos ou compilados, por isso o Dalet não crava um total.',
        detalhe: 'A própria Bíblia diz que homens falaram da parte de Deus (2 Pedro 1:21) e que toda a Escritura é inspirada por Deus (2 Timóteo 3:16).',
        referencias: [ref('2pe', 1, 21), ref('2ti', 3, 16)], termoBusca: 'inspirada por Deus',
      };
    }
  }
  if (tem('quantos salmos')) {
    return {
      id: 'quantos-salmos', pergunta: 'Quantos salmos tem a Bíblia?',
      resposta: 'São 150 salmos, do Salmo 1 ao Salmo 150.',
      referencias: [ref('sal', 1, 1), ref('sal', 150, 6)], termoBusca: 'Salmos',
    };
  }

  // --- Primeiro / último ----------------------------------------------
  if (tem('primeiro livro')) {
    const nt = tem('novo testamento');
    return {
      id: 'primeiro-livro',
      pergunta: nt ? 'Qual é o primeiro livro do Novo Testamento?' : 'Qual é o primeiro livro da Bíblia?',
      resposta: nt
        ? 'O primeiro livro do Novo Testamento é Mateus, que começa com a genealogia de Jesus Cristo.'
        : 'O primeiro livro da Bíblia é Gênesis, que começa com a criação: “No princípio criou Deus os céus e a terra”.',
      referencias: [nt ? ref('mat', 1, 1) : ref('gen', 1, 1)],
      termoBusca: nt ? 'genealogia de Jesus Cristo' : 'no princípio criou Deus',
    };
  }
  if (tem('ultimo livro')) {
    const at = tem('antigo testamento', 'velho testamento');
    return {
      id: 'ultimo-livro',
      pergunta: at ? 'Qual é o último livro do Antigo Testamento?' : 'Qual é o último livro da Bíblia?',
      resposta: at
        ? 'O último livro do Antigo Testamento é Malaquias.'
        : 'O último livro da Bíblia é Apocalipse, que termina com a graça do Senhor Jesus.',
      referencias: [at ? ref('mal', 4, 6) : ref('apo', 22, 21)],
      termoBusca: at ? 'Malaquias' : 'graça do Senhor Jesus',
    };
  }
  if (tem('primeiro versiculo')) {
    return {
      id: 'primeiro-versiculo', pergunta: 'Qual é o primeiro versículo da Bíblia?',
      resposta: 'O primeiro versículo é Gênesis 1:1: “No princípio criou Deus os céus e a terra”.',
      referencias: [ref('gen', 1, 1)], termoBusca: 'no princípio criou Deus',
    };
  }
  if (tem('ultimo versiculo')) {
    return {
      id: 'ultimo-versiculo', pergunta: 'Qual é o último versículo da Bíblia?',
      resposta: 'O último versículo é Apocalipse 22:21: “A graça do Senhor Jesus seja com todos”.',
      referencias: [ref('apo', 22, 21)], termoBusca: 'graça do Senhor Jesus',
    };
  }

  // --- Autoria ----------------------------------------------------------
  const autoria = /^(quem escreveu|quem e o autor|qual (e )?o autor)( d[oa]s?| de)?\s+(.+)$/.exec(f);
  if (autoria) {
    const alvo = autoria[4].replace(/\s+(na biblia|da biblia)$/, '');
    if (/^(a\s+)?biblia$/.test(alvo)) {
      return {
        id: 'autor-biblia', pergunta: 'Quem escreveu a Bíblia?',
        resposta:
          'A Bíblia foi escrita por muitos autores humanos — profetas, reis, pescadores, um médico, entre outros — ao longo de mais de mil anos. A fé cristã confessa que Deus inspirou esses escritos: “toda a Escritura é inspirada por Deus” (2 Timóteo 3:16).',
        detalhe: 'Pergunte “quem escreveu” + o nome de um livro para a autoria daquele livro, com a honestidade de cada caso.',
        referencias: [ref('2ti', 3, 16), ref('2pe', 1, 21)],
        termoBusca: 'inspirada por Deus',
      };
    }
    const livro = livroPorNome(alvo);
    if (livro) {
      return {
        id: `autor-${livro.id}`,
        pergunta: `Quem escreveu ${livro.name}?`,
        resposta: '', // preenchida na tela com bookIntroductions
        referencias: [ref(livro.id, 1, 1)],
        termoBusca: livro.name,
        livroAutoriaId: livro.id,
      };
    }
  }

  // --- Línguas originais -------------------------------------------------
  if (tem('lingua original', 'linguas originais', 'em que lingua', 'quais linguas', 'idioma original')) {
    return {
      id: 'linguas-originais', pergunta: 'Em que línguas a Bíblia foi escrita?',
      resposta:
        'O Antigo Testamento foi escrito principalmente em hebraico, com trechos em aramaico (por exemplo Daniel 2:4–7:28 e Esdras 4:8–6:18). O Novo Testamento foi escrito em grego.',
      referencias: [ref('dan', 2, 4), ref('esd', 4, 8), ref('joa', 1, 1)],
      termoBusca: 'aramaico',
    };
  }

  return null;
}
