/**
 * Artes das capas da Biblioteca, no padrão visual da aplicação
 * (escuro/dourado, 22 dez 2026, pedido de Genildo): as capas da
 * aba Ler usam as imagens geradas para o Dalet que já existem na
 * casa — autores de `autores-biblioteca/` (as mesmas dos cards de
 * autores aprovados), cenas de `genealogias/`, `linha-do-tempo/`,
 * `tempos-de-deus/` e da tela inicial — reaproveitadas só onde o
 * assunto bate de verdade com a coleção/categoria.
 *
 * Exceção declarada: Assírios e Mesopotâmia/Irã mantêm a arte
 * arqueológica em licença aberta (lamassu de Khorsabad e Porta de
 * Ishtar), cujo assunto é exato e não tem equivalente gerado na
 * casa; elas recebem o tratamento visual unificado da capa
 * (filtro quente, véu escuro/dourado e moldura) em BibliotecaCapa.
 *
 * Crédito honesto por origem: arte gerada nunca recebe crédito de
 * domínio público, e arte em licença aberta nunca é chamada de
 * gerada. O crédito é exibido na página da coleção, na página do
 * item e no cabeçalho da leitura (creditoCompleto).
 *
 * Este arquivo é só metadado (a prova scripts/check-biblioteca.ts
 * o importa direto); o endereço da imagem gerada é resolvido em
 * bibliotecaCapasImagens.ts, que importa os arquivos de
 * src/assets. Arte em licença aberta segue como miniatura
 * estática em public/biblioteca/capas/.
 */

export interface BibliotecaArte {
  id: string;
  /** Gerada para o Dalet ou obra em domínio público/licença aberta. */
  origem: 'gerada' | 'publica';
  /**
   * Caminho público da miniatura (só arte 'publica'). Arte gerada
   * fica vazia aqui e é resolvida por srcDaArte.
   */
  arquivo: string;
  tituloObra: string;
  artista: string;
  licenca: string;
  /** Crédito curto exibido no app, já com a licença/origem. */
  credito: string;
  /** Página da fonte onde a licença foi conferida (arte pública). */
  fonteUrl?: string;
  /**
   * Ponto focal horizontal (object-position x, 0–100) para o
   * corte 2:3 da capa não cortar rosto nem assunto: as artes
   * geradas são deitadas e o assunto nem sempre está no centro.
   */
  focoX: number;
  /**
   * Banner da coleção espelhado (scaleX(-1)): o assunto dessas
   * artes nasce à esquerda, onde o banner põe o texto; espelhar
   * só a apresentação do banner leva rosto/assunto para a direita
   * livre, sem tocar na capa 2:3.
   */
  espelharBanner?: boolean;
}

const LICENCA_GERADA = 'imagem gerada para o Dalet Estudos';

function gerada(
  id: string,
  tituloObra: string,
  focoX: number,
  complementoCredito = '',
  espelharBanner = false,
): BibliotecaArte {
  return {
    id,
    origem: 'gerada',
    arquivo: '',
    tituloObra,
    artista: 'Dalet Estudos',
    licenca: LICENCA_GERADA,
    credito: `${tituloObra} — ${LICENCA_GERADA}${complementoCredito}.`,
    focoX,
    espelharBanner: espelharBanner || undefined,
  };
}

/** Autor com rosto conferido contra retrato em domínio público. */
function autorGerado(
  id: string,
  tituloObra: string,
  focoX: number,
  espelharBanner = false,
) {
  return gerada(
    id,
    tituloObra,
    focoX,
    ' a partir de retrato em domínio público',
    espelharBanner,
  );
}

/** Nave e Easton: sem retrato livre conhecido, sem rosto inventado. */
function autorSemRetrato(id: string, tituloObra: string, focoX: number) {
  return gerada(
    id,
    tituloObra,
    focoX,
    '; sem retrato livre conhecido, cena de trabalho sem rosto definido',
  );
}

export const BIBLIOTECA_ARTES: Record<string, BibliotecaArte> = {
  // Coleções (banner da página da coleção).
  'classicos-da-fe': gerada('classicos-da-fe', 'O Sermão do Monte', 12, '', true),
  personagens: gerada(
    'personagens',
    'Abraão e Sara junto às tendas',
    16,
    '',
    true,
  ),
  'povos-e-mundos': gerada(
    'povos-e-mundos',
    'A Torre de Babel e a dispersão dos povos',
    38,
    '',
    true,
  ),
  'conheca-cada-livro': gerada(
    'conheca-cada-livro',
    'A Bíblia aberta à luz da lamparina',
    30,
    '',
    true,
  ),

  // Autores conhecidos: a mesma arte gerada dos cards de autores.
  'autor-john-wesley': autorGerado(
    'autor-john-wesley',
    'John Wesley com a Bíblia na mão',
    20,
  ),
  'autor-charles-spurgeon': autorGerado(
    'autor-charles-spurgeon',
    'Charles H. Spurgeon pregando no Metropolitan Tabernacle',
    18,
    true,
  ),
  'autor-d-l-moody': autorGerado(
    'autor-d-l-moody',
    'D. L. Moody diante do órgão do auditório',
    20,
  ),
  'autor-charles-finney': autorGerado(
    'autor-charles-finney',
    'Charles G. Finney na igreja de Oberlin',
    29,
  ),
  'autor-r-a-torrey': autorGerado(
    'autor-r-a-torrey',
    'R. A. Torrey na sala de aula do instituto bíblico',
    29,
  ),
  'autor-andrew-murray': autorGerado(
    'autor-andrew-murray',
    'Andrew Murray em seu gabinete',
    33,
  ),
  'autor-c-h-mackintosh': autorGerado(
    'autor-c-h-mackintosh',
    'C. H. Mackintosh escrevendo as Notas sobre o Pentateuco',
    19,
    true,
  ),
  'autor-jonathan-edwards': autorGerado(
    'autor-jonathan-edwards',
    'Jonathan Edwards com o livro, diante do púlpito',
    50,
  ),
  'autor-orville-nave': autorSemRetrato(
    'autor-orville-nave',
    'Orville J. Nave organizando o estudo temático da Bíblia',
    24,
  ),
  'autor-m-g-easton': autorSemRetrato(
    'autor-m-g-easton',
    'M. G. Easton trabalhando no dicionário bíblico',
    24,
  ),

  // Personagens, por categoria.
  'personagens-patriarcas': gerada(
    'personagens-patriarcas',
    'Abraão e os patriarcas',
    22,
  ),
  'personagens-profetas': gerada(
    'personagens-profetas',
    'O profeta pregando diante de Jerusalém',
    0,
  ),
  'personagens-reis': gerada(
    'personagens-reis',
    'O trono dos reis de Israel e Judá',
    86,
  ),
  'personagens-sacerdotes': gerada(
    'personagens-sacerdotes',
    'Sacerdotes e levitas no retorno a Jerusalém',
    62,
  ),
  'personagens-juizes': gerada(
    'personagens-juizes',
    'O juiz com a tocha sobre o vale',
    18,
  ),
  'personagens-apostolos': gerada(
    'personagens-apostolos',
    'Os apóstolos no Pentecostes',
    50,
  ),
  'personagens-discipulos': gerada(
    'personagens-discipulos',
    'Os discípulos seguindo Jesus na Galileia',
    38,
  ),
  'personagens-mulheres': gerada(
    'personagens-mulheres',
    'Mulheres da genealogia de Jesus',
    50,
  ),
  'personagens-governantes-estrangeiros': gerada(
    'personagens-governantes-estrangeiros',
    'Ester diante do rei da Pérsia',
    34,
  ),
  'personagens-historicos': gerada(
    'personagens-historicos',
    'O escriba registrando as famílias',
    22,
  ),

  // Povos e mundos, por macrorregião. Mesopotâmia/Irã e Assírios
  // mantêm a arte arqueológica em licença aberta (assunto exato),
  // com o tratamento unificado da capa.
  'povos-mesopotamia': {
    id: 'povos-mesopotamia',
    origem: 'publica',
    arquivo: '/biblioteca/capas/povos-mesopotamia.jpg',
    tituloObra: 'Porta de Ishtar (Babilônia), detalhe',
    artista: 'José Luiz (fotografia); Porta de Ishtar, Babilônia',
    licenca: 'CC BY-SA 4.0',
    credito:
      'Porta de Ishtar (Babilônia), detalhe — José Luiz (fotografia); Porta de Ishtar, Babilônia (Porta c. 575 a.C.; foto 2017). CC BY-SA 4.0, via Wikimedia Commons.',
    fonteUrl:
      'https://commons.wikimedia.org/wiki/File%3ADetail_-_Ishtar_Gate_-_Pergamonmuseum_-_Berlin_-_Germany_2017.jpg',
    focoX: 50,
  },
  'povos-assirios': {
    id: 'povos-assirios',
    origem: 'publica',
    arquivo: '/biblioteca/capas/povos-assirios.jpg',
    tituloObra: 'Lamassu de Khorsabad (Dur-Sharrukin)',
    artista: 'Luidger (fotografia); palácio de Sargão II',
    licenca: 'CC BY-SA 3.0',
    credito:
      'Lamassu do palácio de Sargão II em Khorsabad (Dur-Sharrukin), hoje no Louvre — foto de Luidger (2005), recortada e reduzida para a capa. CC BY-SA 3.0, via Wikimedia Commons.',
    fonteUrl:
      'https://commons.wikimedia.org/wiki/File:Human-headed_winged_bull_Khorsabad_facing_-_Louvre_01a.jpg',
    focoX: 50,
  },
  'povos-egito-nilo': gerada(
    'povos-egito-nilo',
    'O trabalho no Egito, com as pirâmides e o Nilo',
    68,
  ),
  'povos-levante-canaa': gerada(
    'povos-levante-canaa',
    'A conquista da terra de Canaã',
    50,
  ),
  'povos-imperios': gerada(
    'povos-imperios',
    'Paulo escrevendo em Roma',
    30,
  ),

  // Conheça cada livro, por grupo de livros.
  'livros-pentateuco': gerada(
    'livros-pentateuco',
    'A travessia do Mar Vermelho',
    50,
  ),
  'livros-historicos': gerada(
    'livros-historicos',
    'A queda das muralhas de Jericó',
    58,
  ),
  'livros-poeticos': gerada(
    'livros-poeticos',
    'O jovem Davi com a lira diante de Belém',
    42,
  ),
  'livros-profetas': gerada(
    'livros-profetas',
    'Ezequiel no vale dos ossos secos',
    0,
  ),
  'livros-evangelhos-atos': gerada(
    'livros-evangelhos-atos',
    'O batismo de Jesus no rio Jordão',
    56,
  ),
  'livros-cartas-apocalipse': gerada(
    'livros-cartas-apocalipse',
    'A Nova Jerusalém e a árvore da vida',
    50,
  ),
};

/** Chave do catálogo → id da arte. */
export const ARTE_POR_CHAVE: Record<string, string> = {
  'autor:Andrew Murray': 'autor-andrew-murray',
  'autor:Charles G. Finney': 'autor-charles-finney',
  'autor:Charles H. Spurgeon': 'autor-charles-spurgeon',
  'autor:D. L. Moody': 'autor-d-l-moody',
  'autor:John Wesley': 'autor-john-wesley',
  'autor:M. G. Easton': 'autor-m-g-easton',
  'autor:Orville J. Nave': 'autor-orville-nave',
  'autor:R. A. Torrey': 'autor-r-a-torrey',
  'autor:C. H. Mackintosh': 'autor-c-h-mackintosh',
  'autor:Jonathan Edwards': 'autor-jonathan-edwards',
  'colecao:classicos': 'classicos-da-fe',
  'colecao:livros': 'conheca-cada-livro',
  'colecao:personagens': 'personagens',
  'colecao:povos': 'povos-e-mundos',
  // Banner de autor conhecido: a arte gerada do próprio autor.
  'colecao:sermoes': 'autor-charles-spurgeon',
  'colecao:mackintosh': 'autor-c-h-mackintosh',
  'livros:cartas-apocalipse': 'livros-cartas-apocalipse',
  'livros:evangelhos-atos': 'livros-evangelhos-atos',
  'livros:historicos': 'livros-historicos',
  'livros:pentateuco': 'livros-pentateuco',
  'livros:poeticos': 'livros-poeticos',
  'livros:profetas': 'livros-profetas',
  'personagens:apostolos': 'personagens-apostolos',
  'personagens:discipulos': 'personagens-discipulos',
  'personagens:governantes_estrangeiros':
    'personagens-governantes-estrangeiros',
  'personagens:juizes': 'personagens-juizes',
  'personagens:mulheres': 'personagens-mulheres',
  'personagens:patriarcas': 'personagens-patriarcas',
  'personagens:personagens_historicos': 'personagens-historicos',
  'personagens:profetas': 'personagens-profetas',
  'personagens:reis': 'personagens-reis',
  'personagens:sacerdotes': 'personagens-sacerdotes',
  'povos:egito_norte_africa': 'povos-egito-nilo',
  'povos:levante_anatolia': 'povos-levante-canaa',
  'povos:mediterraneo_greco_romano': 'povos-imperios',
  'povos:mesopotamia_iran': 'povos-mesopotamia',
  // Assírios têm arte própria: a Porta de Ishtar é babilônica
  // (Nabucodonosor II) e fica com Babilônios; o lamassu é do
  // palácio de Sargão II em Khorsabad (Dur-Sharrukin).
  'povos:assirios': 'povos-assirios',
};

export function arteDaChave(chave: string): BibliotecaArte | null {
  const id = ARTE_POR_CHAVE[chave];
  if (id && BIBLIOTECA_ARTES[id]) return BIBLIOTECA_ARTES[id];
  return null;
}

/**
 * Crédito pronto para exibir, com a licença/origem uma vez só: o
 * `credito` registrado já a traz ("... CC BY-SA 4.0, via Wikimedia
 * Commons." ou "... imagem gerada para o Dalet Estudos..."),
 * então quem exibe não deve acrescentar `licenca` de novo. Se um
 * crédito futuro não a trouxer, ela entra aqui, sem apagar
 * crédito devido.
 */
export function creditoCompleto(arte: BibliotecaArte): string {
  return arte.credito.includes(arte.licenca)
    ? arte.credito
    : `${arte.credito} (${arte.licenca})`;
}

/**
 * Tratamento visual unificado escuro/dourado da capa: arte em
 * licença aberta (foto de museu, paleta fria/clara) recebe filtro
 * quente mais forte para entrar no padrão; arte gerada, que já
 * nasce escura/dourada, só um realce leve. O véu e a moldura
 * dourada ficam em BibliotecaCapa/BibliotecaColecaoView.
 */
export function filtroCapa(arte: BibliotecaArte): string {
  return arte.origem === 'publica'
    ? 'sepia(0.38) saturate(0.82) contrast(1.06) brightness(0.9)'
    : 'saturate(1.04) contrast(1.03) brightness(0.98)';
}
