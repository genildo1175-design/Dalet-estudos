/**
 * Artes das capas da Biblioteca, no padrão visual da aplicação
 * (escuro/dourado, 22 dez 2026, pedido de Genildo): as capas da
 * aba Ler usam as imagens geradas para o Dalet que já existem na
 * casa — autores de `autores-biblioteca/` (as mesmas dos cards de
 * autores aprovados), cenas de `genealogias/`, `linha-do-tempo/`,
 * `tempos-de-deus/` e da tela inicial — reaproveitadas só onde o
 * assunto bate de verdade com a coleção/categoria.
 *
 * Povos do Mundo: desde 25 dez 2026 cada povo tem arte própria
 * gerada (pasta povos/), a mesma na Biblioteca e na tela dos
 * Povos; as artes por macrorregião e as miniaturas arqueológicas
 * antigas saíram de uso e aguardam a lista de limpeza aprovada.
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
  'sermao-coroa-de-espinhos': gerada(
    'sermao-coroa-de-espinhos',
    'A coroa de espinhos sobre pano escuro, à luz dourada',
    50,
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

  // Personagens: uma arte diferente para cada um dos 43
  // (24 dez 2026, amostra aprovada por Genildo). Antes o cartão
  // usava a arte da categoria e repetia a mesma imagem em
  // vários personagens. Cenas relacionadas sem retrato próprio
  // seguem declaradas pelo título da obra no crédito.
  'personagem-abraao': gerada('personagem-abraao', 'Abraão e os patriarcas', 50),
  'personagem-jaco': gerada('personagem-jaco', 'Jacó / Israel', 50),
  'personagem-jose-egito': gerada('personagem-jose-egito', 'José no Egito', 50),
  'personagem-moises': gerada('personagem-moises', 'Travessia do Mar Vermelho', 50),
  'personagem-elias': gerada('personagem-elias', 'Elias diante de Acabe', 50),
  'personagem-isaias': gerada('personagem-isaias', 'Profeta diante de Jerusalém', 50),
  'personagem-jeremias': gerada('personagem-jeremias', 'Jeremias', 50),
  'personagem-daniel': gerada('personagem-daniel', 'Daniel na Babilônia', 50),
  'personagem-saul': gerada('personagem-saul', 'Saul rei', 50),
  'personagem-davi': gerada('personagem-davi', 'Samuel unge Davi', 50),
  'personagem-salomao': gerada('personagem-salomao', 'Salomão e o templo', 50),
  'personagem-ezequias': gerada('personagem-ezequias', 'Ezequias e Senaqueribe', 50),
  'personagem-josias': gerada('personagem-josias', 'Josias e o livro da Lei', 50),
  'personagem-arao': gerada('personagem-arao', 'Consagração de Arão', 50),
  'personagem-esdras': gerada('personagem-esdras', 'Esdras lê a Lei', 50),
  'personagem-caifas': gerada('personagem-caifas', 'Jesus no templo', 50),
  'personagem-zacarias-sacerdote': gerada('personagem-zacarias-sacerdote', 'Altar do incenso', 50),
  'personagem-debora': gerada('personagem-debora', 'Débora juíza', 50),
  'personagem-gideao': gerada('personagem-gideao', 'Juiz com tocha sobre o vale', 50),
  'personagem-sansao': gerada('personagem-sansao', 'Sansão', 50),
  'personagem-samuel': gerada('personagem-samuel', 'Eli e Samuel', 50),
  'personagem-pedro': gerada('personagem-pedro', 'Pentecostes', 50),
  'personagem-joao-apostolo': gerada('personagem-joao-apostolo', 'Discípulos com Jesus', 50),
  'personagem-tiago-zebedeu': gerada('personagem-tiago-zebedeu', 'Concílio de Jerusalém', 50),
  'personagem-paulo': gerada('personagem-paulo', 'Paulo em Roma', 50),
  'personagem-estevao': gerada('personagem-estevao', 'Estêvão e Saulo', 50),
  'personagem-barnabe': gerada('personagem-barnabe', 'Igreja em Atos', 50),
  'personagem-timoteo': gerada('personagem-timoteo', 'Pergaminhos / cartas', 50),
  'personagem-sara': gerada('personagem-sara', 'Promessa da descendência', 50),
  'personagem-rute': gerada('personagem-rute', 'Rute com as espigas, entre as mulheres da genealogia', 50),
  'personagem-ester': gerada('personagem-ester', 'Ester diante do rei', 50),
  'personagem-maria-nazare': gerada('personagem-maria-nazare', 'José e Maria em Belém', 50),
  'personagem-maria-madalena': gerada('personagem-maria-madalena', 'Amanhecer da ressurreição', 50),
  'personagem-priscila': gerada('personagem-priscila', 'Comunidade / igreja em casa', 50),
  'personagem-farao-exodo': gerada('personagem-farao-exodo', 'Opressão no Egito', 50),
  'personagem-nabucodonosor': gerada('personagem-nabucodonosor', 'Deportação para a Babilônia', 50),
  'personagem-ciro': gerada('personagem-ciro', 'Retorno a Jerusalém', 50),
  'personagem-pilatos': gerada('personagem-pilatos', 'Última semana', 50),
  'personagem-herodes-antipas': gerada('personagem-herodes-antipas', 'Templo de Herodes', 50),
  'personagem-neemias': gerada('personagem-neemias', 'Muros de Jerusalém', 50),
  'personagem-joao-batista': gerada('personagem-joao-batista', 'Batismo no Jordão', 50),
  'personagem-gamaliel': gerada('personagem-gamaliel', 'Sinagoga / mestres', 50),
  'personagem-herodes-grande': gerada('personagem-herodes-grande', 'Complexo de Herodes', 50),

  // Povos e mundos: uma arte própria por povo (25 dez 2026,
  // caminho A aprovado por Genildo) — a mesma na Biblioteca e
  // na tela dos Povos, sem repetição entre povos.
  'povo-egipcios': gerada('povo-egipcios', 'Escribas e ceifeiros no Nilo', 62),
  'povo-assirios': gerada('povo-assirios', 'O rei e o lamassu de Nínive', 58),
  'povo-babilonios': gerada('povo-babilonios', 'A Via Processional e a Porta de Ishtar', 72),
  'povo-persas': gerada('povo-persas', 'A escadaria de Persépolis', 48),
  'povo-gregos': gerada('povo-gregos', 'A ágora de Atenas', 55),
  'povo-romanos': gerada('povo-romanos', 'O centurião em Cesareia Marítima', 72),
  'povo-cananeus': gerada('povo-cananeus', 'A cidade cananeia murada', 55),
  'povo-filisteus': gerada('povo-filisteus', 'Os guerreiros de Gaza', 58),
  'povo-amorreus': gerada('povo-amorreus', 'A caravana junto ao Eufrates', 78),
  'povo-hititas': gerada('povo-hititas', 'O Portão dos Leões de Hatusa', 55),
  'povo-moabitas': gerada('povo-moabitas', 'O planalto de Moabe sobre o mar Morto', 62),
  'povo-amonitas': gerada('povo-amonitas', 'Rabá-Amom sobre o Jaboque', 82),
  'povo-edomitas': gerada('povo-edomitas', 'O desfiladeiro vermelho de Seir', 40),
  'povo-midianitas': gerada('povo-midianitas', 'O acampamento junto ao poço', 58),
  'povo-fenicios': gerada('povo-fenicios', 'O porto de Tiro e a púrpura', 45),
  // Livros da Bíblia, leva 1 (Gênesis a 1 Reis): uma arte
  // própria por livro (25 dez 2026), sem repetição entre livros.
  'livro-gen': gerada('livro-gen', 'A criação: luz sobre as águas', 50),
  'livro-exo': gerada('livro-exo', 'A travessia do Mar Vermelho', 50),
  'livro-lev': gerada('livro-lev', 'O altar do tabernáculo', 55),
  'livro-num': gerada('livro-num', 'O acampamento das tribos no deserto', 50),
  'livro-deu': gerada('livro-deu', 'Moisés no monte Nebo', 50),
  'livro-jos': gerada('livro-jos', 'As muralhas de Jericó caindo', 55),
  'livro-jui': gerada('livro-jui', 'Gideão com tocha e trombeta', 50),
  'livro-rut': gerada('livro-rut', 'Rute respigando no campo de Boaz', 50),
  'livro-1sa': gerada('livro-1sa', 'Samuel ungindo Davi em Belém', 50),
  'livro-2sa': gerada('livro-2sa', 'A arca subindo a Jerusalém', 50),
  'livro-1re': gerada('livro-1re', 'A inauguração do templo de Salomão', 50),
  'livro-2re': gerada('livro-2re', 'Elias arrebatado no redemoinho', 50),
  'livro-1cr': gerada('livro-1cr', 'Patriarcas e tribos em torno do rolo das genealogias', 50),
  'livro-2cr': gerada('livro-2cr', 'Josias lendo o livro da Lei achado no templo', 50),
  'livro-esd': gerada('livro-esd', 'Esdras lendo a Lei diante do povo', 50),
  'livro-nee': gerada('livro-nee', 'Os muros de Jerusalém reconstruídos', 50),
  'livro-est': gerada('livro-est', 'Ester diante do rei Assuero', 50),
  'livro-jo': gerada('livro-jo', 'Jó sob o céu de tempestade', 50),
  'livro-sal': gerada('livro-sal', 'Davi pastor com a lira junto às águas tranquilas', 50),
  'livro-pro': gerada('livro-pro', 'A Sabedoria à porta da cidade', 50),
  'livro-ecl': gerada('livro-ecl', 'Ampulheta e lamparina: vaidade das vaidades', 50),
  'livro-can': gerada('livro-can', 'O jardim fechado dos amados', 50),
  'livro-isa': gerada('livro-isa', 'Isaías no templo, serafim com brasa viva', 50),
  'livro-jer': gerada('livro-jer', 'Jeremias com vaso de barro diante de Jerusalém', 50),
  'livro-lam': gerada('livro-lam', 'Jerusalém em ruínas ao amanhecer', 50),
  'livro-eze': gerada('livro-eze', 'O vale dos ossos secos ganhando vida', 50),
  'livro-dan': gerada('livro-dan', 'Daniel na cova dos leões', 50),
  'livro-ose': gerada('livro-ose', 'Oséias e Gômer no vale de Acor', 50),
  'livro-joe': gerada('livro-joe', 'Gafanhotos e chuva restaurando a terra', 50),
  'livro-amo': gerada('livro-amo', 'Amós pastor com fio de prumo junto ao muro', 50),
  'livro-oba': gerada('livro-oba', 'Montanhas de Edom e águia sobre o ninho alto', 50),
  'livro-jon': gerada('livro-jon', 'Jonas lançado ao mar, grande peixe emergindo', 50),
  'livro-miq': gerada('livro-miq', 'Miquéias diante de Belém Efrata', 50),
  'livro-nau': gerada('livro-nau', 'Queda de Nínive, muralhas e rio transbordando', 50),
  'livro-hab': gerada('livro-hab', 'Habacuque na torre de vigia esperando a resposta', 50),
  'livro-sof': gerada('livro-sof', 'Jerusalém sob céu escuro e o resto humilde', 50),
  'livro-age': gerada('livro-age', 'Reconstrução do templo ao amanhecer', 50),
  'livro-zac': gerada('livro-zac', 'Zacarias e o candelabro de ouro entre duas oliveiras', 50),
  'livro-mal': gerada('livro-mal', 'Sol da justiça nascendo sobre o templo', 50),
  'livro-mat': gerada('livro-mat', 'Sermão do Monte junto ao mar da Galileia', 50),
  'livro-mar': gerada('livro-mar', 'Jesus acalmando a tempestade no barco', 50),
  'livro-luc': gerada('livro-luc', 'O filho pródigo e o pai correndo ao encontro', 50),
  'livro-joa': gerada('livro-joa', 'Jesus e a mulher samaritana junto ao poço de Jacó', 50),
  'livro-ato': gerada('livro-ato', 'Pentecostes: línguas de fogo sobre os discípulos', 50),
  'livro-rom': gerada('livro-rom', 'Paulo escrevendo em Roma, estrada e marcos do império', 50),
  'livro-1co': gerada('livro-1co', 'Paulo ensinando a igreja em Corinto, porto ao fundo', 50),
  'livro-2co': gerada('livro-2co', 'Vaso de barro com luz transbordando pelas rachaduras', 50),
  'livro-gal': gerada('livro-gal', 'Grilhões quebrados diante da cruz, liberdade', 50),
  'livro-efe': gerada('livro-efe', 'A armadura de Deus sobre mesa de pedra', 50),
  'livro-fil': gerada('livro-fil', 'Paulo e Silas cantando na prisão de Filipos', 50),
  'livro-col': gerada('livro-col', 'Cristo sobre todas as coisas, céu aberto sobre Colossos', 50),
  'livro-1te': gerada('livro-1te', 'Igreja de Tessalônica olhando a aurora sobre o mar', 50),
  'livro-2te': gerada('livro-2te', 'Vigília com lamparinas acesas esperando o Senhor', 50),
  'livro-1ti': gerada('livro-1ti', 'Timóteo recebendo o rolo das mãos de Paulo', 50),
  'livro-2ti': gerada('livro-2ti', 'Paulo idoso na prisão romana, pergaminhos e capa', 50),
  'livro-tit': gerada('livro-tit', 'Tito em Creta organizando a igreja, montanhas e mar', 50),
  'livro-flm': gerada('livro-flm', 'Onésimo voltando a Filemom com a carta na mão', 50),
  'livro-heb': gerada('livro-heb', 'Sumo sacerdote e véu rasgado, luz do Santo dos Santos', 50),
  'livro-tia': gerada('livro-tia', 'Tiago ensinando a comunidade em Jerusalém', 50),
  'livro-1pe': gerada('livro-1pe', 'Pedro escrevendo aos dispersos, fornalha de provação', 50),
  'livro-2pe': gerada('livro-2pe', 'Estrela da manhã nascendo sobre montanhas escuras', 50),
  'livro-1jo': gerada('livro-1jo', 'Luz e trevas: lamparina acesa em casa de pedra', 50),
  'livro-2jo': gerada('livro-2jo', 'Senhora eleita e filhos andando na verdade', 50),
  'livro-3jo': gerada('livro-3jo', 'Gaio recebendo irmãos viajantes à porta de casa', 50),
  'livro-jud': gerada('livro-jud', 'Arcanjo Miguel contendendo, nuvem sem água', 50),
  'livro-apo': gerada('livro-apo', 'Nova Jerusalém descendo, rio e árvore da vida', 50),
  // Conheça cada livro, por grupo de livros (artes de categoria
  // mantidas para outros usos; os 66 livros têm arte própria).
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
  'sermoes:spurgeon-coroa-de-espinhos': 'sermao-coroa-de-espinhos',
  'colecao:mackintosh': 'autor-c-h-mackintosh',
  'livros:gen': 'livro-gen',
  'livros:exo': 'livro-exo',
  'livros:lev': 'livro-lev',
  'livros:num': 'livro-num',
  'livros:deu': 'livro-deu',
  'livros:jos': 'livro-jos',
  'livros:jui': 'livro-jui',
  'livros:rut': 'livro-rut',
  'livros:1sa': 'livro-1sa',
  'livros:2sa': 'livro-2sa',
  'livros:1re': 'livro-1re',
  'livros:2re': 'livro-2re',
  'livros:1cr': 'livro-1cr',
  'livros:2cr': 'livro-2cr',
  'livros:esd': 'livro-esd',
  'livros:nee': 'livro-nee',
  'livros:est': 'livro-est',
  'livros:jo': 'livro-jo',
  'livros:sal': 'livro-sal',
  'livros:pro': 'livro-pro',
  'livros:ecl': 'livro-ecl',
  'livros:can': 'livro-can',
  'livros:isa': 'livro-isa',
  'livros:jer': 'livro-jer',
  'livros:lam': 'livro-lam',
  'livros:eze': 'livro-eze',
  'livros:dan': 'livro-dan',
  'livros:ose': 'livro-ose',
  'livros:joe': 'livro-joe',
  'livros:amo': 'livro-amo',
  'livros:oba': 'livro-oba',
  'livros:jon': 'livro-jon',
  'livros:miq': 'livro-miq',
  'livros:nau': 'livro-nau',
  'livros:hab': 'livro-hab',
  'livros:sof': 'livro-sof',
  'livros:age': 'livro-age',
  'livros:zac': 'livro-zac',
  'livros:mal': 'livro-mal',
  'livros:mat': 'livro-mat',
  'livros:mar': 'livro-mar',
  'livros:luc': 'livro-luc',
  'livros:joa': 'livro-joa',
  'livros:ato': 'livro-ato',
  'livros:rom': 'livro-rom',
  'livros:1co': 'livro-1co',
  'livros:2co': 'livro-2co',
  'livros:gal': 'livro-gal',
  'livros:efe': 'livro-efe',
  'livros:fil': 'livro-fil',
  'livros:col': 'livro-col',
  'livros:1te': 'livro-1te',
  'livros:2te': 'livro-2te',
  'livros:1ti': 'livro-1ti',
  'livros:2ti': 'livro-2ti',
  'livros:tit': 'livro-tit',
  'livros:flm': 'livro-flm',
  'livros:heb': 'livro-heb',
  'livros:tia': 'livro-tia',
  'livros:1pe': 'livro-1pe',
  'livros:2pe': 'livro-2pe',
  'livros:1jo': 'livro-1jo',
  'livros:2jo': 'livro-2jo',
  'livros:3jo': 'livro-3jo',
  'livros:jud': 'livro-jud',
  'livros:apo': 'livro-apo',
  'livros:cartas-apocalipse': 'livros-cartas-apocalipse',
  'livros:evangelhos-atos': 'livros-evangelhos-atos',
  'livros:historicos': 'livros-historicos',
  'livros:pentateuco': 'livros-pentateuco',
  'livros:poeticos': 'livros-poeticos',
  'livros:profetas': 'livros-profetas',
  'personagens:abraao': 'personagem-abraao',
  'personagens:jaco': 'personagem-jaco',
  'personagens:jose-egito': 'personagem-jose-egito',
  'personagens:moises': 'personagem-moises',
  'personagens:elias': 'personagem-elias',
  'personagens:isaias': 'personagem-isaias',
  'personagens:jeremias': 'personagem-jeremias',
  'personagens:daniel': 'personagem-daniel',
  'personagens:saul': 'personagem-saul',
  'personagens:davi': 'personagem-davi',
  'personagens:salomao': 'personagem-salomao',
  'personagens:ezequias': 'personagem-ezequias',
  'personagens:josias': 'personagem-josias',
  'personagens:arao': 'personagem-arao',
  'personagens:esdras': 'personagem-esdras',
  'personagens:caifas': 'personagem-caifas',
  'personagens:zacarias-sacerdote': 'personagem-zacarias-sacerdote',
  'personagens:debora': 'personagem-debora',
  'personagens:gideao': 'personagem-gideao',
  'personagens:sansao': 'personagem-sansao',
  'personagens:samuel': 'personagem-samuel',
  'personagens:pedro': 'personagem-pedro',
  'personagens:joao-apostolo': 'personagem-joao-apostolo',
  'personagens:tiago-zebedeu': 'personagem-tiago-zebedeu',
  'personagens:paulo': 'personagem-paulo',
  'personagens:estevao': 'personagem-estevao',
  'personagens:barnabe': 'personagem-barnabe',
  'personagens:timoteo': 'personagem-timoteo',
  'personagens:sara': 'personagem-sara',
  'personagens:rute': 'personagem-rute',
  'personagens:ester': 'personagem-ester',
  'personagens:maria-nazare': 'personagem-maria-nazare',
  'personagens:maria-madalena': 'personagem-maria-madalena',
  'personagens:priscila': 'personagem-priscila',
  'personagens:farao-exodo': 'personagem-farao-exodo',
  'personagens:nabucodonosor': 'personagem-nabucodonosor',
  'personagens:ciro': 'personagem-ciro',
  'personagens:pilatos': 'personagem-pilatos',
  'personagens:herodes-antipas': 'personagem-herodes-antipas',
  'personagens:neemias': 'personagem-neemias',
  'personagens:joao-batista': 'personagem-joao-batista',
  'personagens:gamaliel': 'personagem-gamaliel',
  'personagens:herodes-grande': 'personagem-herodes-grande',
  'povos:egipcios': 'povo-egipcios',
  'povos:assirios': 'povo-assirios',
  'povos:babilonios': 'povo-babilonios',
  'povos:persas': 'povo-persas',
  'povos:gregos': 'povo-gregos',
  'povos:romanos': 'povo-romanos',
  'povos:cananeus': 'povo-cananeus',
  'povos:filisteus': 'povo-filisteus',
  'povos:amorreus': 'povo-amorreus',
  'povos:hititas': 'povo-hititas',
  'povos:moabitas': 'povo-moabitas',
  'povos:amonitas': 'povo-amonitas',
  'povos:edomitas': 'povo-edomitas',
  'povos:midianitas': 'povo-midianitas',
  'povos:fenicios': 'povo-fenicios',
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
